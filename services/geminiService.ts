
import { GoogleGenAI, Type } from "@google/genai";
import { Recipe, RecipeOptions, SearchMode } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const schema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      recipeName: {
        type: Type.STRING,
        description: "The name of the recipe."
      },
      description: {
        type: Type.STRING,
        description: "A short, enticing description of the dish."
      },
      ingredients: {
        type: Type.ARRAY,
        items: {
          type: Type.STRING
        },
        description: "A list of all ingredients required for the recipe, including amounts."
      },
      instructions: {
        type: Type.ARRAY,
        items: {
          type: Type.STRING
        },
        description: "Step-by-step instructions on how to prepare the dish."
      },
    },
    required: ["recipeName", "description", "ingredients", "instructions"],
  },
};


const constructUserPrompt = (
  searchMode: SearchMode,
  data: { ingredients: string[]; recipeNameQuery: string },
  options: RecipeOptions,
  existingRecipeNames: string[]
): string => {
  let promptParts: string[];
  const recipeCount = 3;

  if (searchMode === 'name') {
    promptParts = [
      `Please generate ${recipeCount} recipes for a dish called "${data.recipeNameQuery}".`,
    ];
  } else {
     promptParts = [
      `I have the following ingredients: ${data.ingredients.join(', ')}.`,
      `Please generate ${recipeCount} recipes for me.`
    ];
  }

  if (options.mealType) {
    promptParts.push(`They should be for ${options.mealType}.`);
  }
  if (options.diet !== 'none') {
    promptParts.push(`They must be ${options.diet}.`);
  }
  if (options.cuisine !== 'any') {
    promptParts.push(`I would prefer a ${options.cuisine} cuisine style.`);
  }
  
  if (existingRecipeNames.length > 0) {
    promptParts.push(`Please provide new recipes and avoid suggesting ones you've already mentioned, such as: ${existingRecipeNames.join(', ')}.`);
  }

  return promptParts.join(' ');
};

export const generateRecipes = async (
  searchMode: SearchMode,
  data: { ingredients: string[]; recipeNameQuery: string; },
  options: RecipeOptions,
  existingRecipeNames: string[] = []
): Promise<Recipe[]> => {
  try {
    const userPrompt = constructUserPrompt(searchMode, data, options, existingRecipeNames);
    const systemInstruction = "You are a creative and helpful chef. Your task is to generate 3 unique and delicious recipes based on a user's request. For each recipe, provide a unique name, a short enticing description, a list of all required ingredients (with measurements), and clear step-by-step instructions. You must respond with a JSON array of recipe objects that strictly adheres to the provided schema.";

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: schema,
      },
    });

    const responseText = response.text.trim();
    if (!responseText) {
        throw new Error("Received an empty response from the API.");
    }
    
    // The response might be wrapped in ```json ... ``` which needs to be cleaned up.
    const sanitizedResponseText = responseText.replace(/^```json\s*|```\s*$/g, '');

    const parsedRecipes: Omit<Recipe, 'imageUrl'>[] = JSON.parse(sanitizedResponseText);
    
    if (!parsedRecipes || parsedRecipes.length === 0) {
      return [];
    }

    // Generate an image for each recipe
    const recipesWithImages = await Promise.all(
      parsedRecipes.map(async (recipe) => {
        try {
          const imagePrompt = `A delicious, professionally photographed plate of ${recipe.recipeName}. ${recipe.description}. Realistic, vibrant, appetizing food photography.`;
          
          const imageResponse = await ai.models.generateImages({
            model: 'imagen-4.0-generate-001',
            prompt: imagePrompt,
            config: {
              numberOfImages: 1,
              outputMimeType: 'image/jpeg',
              aspectRatio: '4:3',
            },
          });

          const base64ImageBytes = imageResponse.generatedImages[0]?.image?.imageBytes;
          if (!base64ImageBytes) {
              console.warn(`Image generation failed for ${recipe.recipeName}, using placeholder.`);
              return { ...recipe, imageUrl: '' }; // Fallback to empty string
          }

          const imageUrl = `data:image/jpeg;base64,${base64ImageBytes}`;
          
          return { ...recipe, imageUrl };

        } catch (imageError) {
          console.error(`Failed to generate image for recipe: ${recipe.recipeName}`, imageError);
          // Return recipe with an empty string for the image URL on failure
          return { ...recipe, imageUrl: '' };
        }
      })
    );

    return recipesWithImages;

  } catch (error) {
    console.error("Error generating recipes:", error);
    if (error instanceof SyntaxError) {
        // This can happen if the response is not valid JSON
        throw new Error("The AI chef gave a response I couldn't understand. Please try again.");
    }
    throw new Error("Failed to generate recipes. The AI chef might be busy. Please try again.");
  }
};
