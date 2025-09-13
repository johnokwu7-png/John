
import React, { useState, useCallback, useEffect } from 'react';
import { Recipe, RecipeOptions as RecipeOptionsType, SearchMode } from './types';
import { generateRecipes } from './services/geminiService';
import IngredientInput from './components/IngredientInput';
import RecipeOptions from './components/RecipeOptions';
import RecipeCard from './components/RecipeCard';
import Spinner from './components/Spinner';
import ChefHatIcon from './components/icons/ChefHatIcon';
import BookmarkIcon from './components/icons/BookmarkIcon';

const App: React.FC = () => {
  const [ingredients, setIngredients] = useState<string[]>(['Tomatoes', 'Onion', 'Garlic']);
  const [recipeNameQuery, setRecipeNameQuery] = useState<string>('');
  const [searchMode, setSearchMode] = useState<SearchMode>('ingredients');
  const [options, setOptions] = useState<RecipeOptionsType>({
    diet: 'none',
    mealType: 'dinner',
    cuisine: 'any',
  });
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isLoadingMore, setIsLoadingMore] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<'finder' | 'saved'>('finder');
  const [savedRecipes, setSavedRecipes] = useState<Recipe[]>([]);

  const LOCAL_STORAGE_KEY = 'jorton-saved-recipes';

  useEffect(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        setSavedRecipes(JSON.parse(saved));
      }
    } catch (err) {
      console.error("Failed to load saved recipes:", err);
      setSavedRecipes([]);
    }
  }, []);

  const handleSaveRecipe = (recipeToSave: Recipe) => {
    if (!savedRecipes.some(r => r.recipeName === recipeToSave.recipeName)) {
      const newSavedRecipes = [...savedRecipes, recipeToSave];
      setSavedRecipes(newSavedRecipes);
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(newSavedRecipes));
    }
  };

  const handleRemoveRecipe = (recipeNameToRemove: string) => {
    const newSavedRecipes = savedRecipes.filter(r => r.recipeName !== recipeNameToRemove);
    setSavedRecipes(newSavedRecipes);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(newSavedRecipes));
  };


  const handleGenerateRecipes = useCallback(async () => {
    if (searchMode === 'ingredients' && ingredients.length === 0) {
      setError('Please add at least one ingredient.');
      return;
    }
     if (searchMode === 'name' && !recipeNameQuery.trim()) {
      setError('Please enter a recipe name to search for.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setRecipes([]);

    try {
      const generated = await generateRecipes(searchMode, { ingredients, recipeNameQuery }, options);
      setRecipes(generated);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [ingredients, options, searchMode, recipeNameQuery]);

  const handleLoadMore = useCallback(async () => {
    setIsLoadingMore(true);
    setError(null);
    try {
      const existingRecipeNames = recipes.map(r => r.recipeName);
      const generated = await generateRecipes(searchMode, { ingredients, recipeNameQuery }, options, existingRecipeNames);
      setRecipes(prev => [...prev, ...generated]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
      console.error(err);
    } finally {
      setIsLoadingMore(false);
    }
  }, [recipes, searchMode, ingredients, recipeNameQuery, options]);


  return (
    <div className="min-h-screen bg-brand-bg font-sans text-brand-text">
      <header className="bg-brand-primary text-white shadow-md p-4 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center space-x-3">
          <ChefHatIcon className="w-8 h-8"/>
          <h1 className="text-3xl font-bold font-serif tracking-tight" style={{fontFamily: "'Playfair Display', serif"}}>Jorton Recipe Generator</h1>
        </div>
        <nav className="flex p-1 bg-green-600 rounded-lg" role="group">
            <button
                onClick={() => setView('finder')}
                className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${view === 'finder' ? 'bg-white text-brand-primary shadow' : 'text-white hover:bg-green-700'}`}
                aria-current={view === 'finder' ? 'page' : undefined}
            >
                Recipe Finder
            </button>
            <button
                onClick={() => setView('saved')}
                className={`px-4 py-2 text-sm font-medium rounded-md transition-colors relative ${view === 'saved' ? 'bg-white text-brand-primary shadow' : 'text-white hover:bg-green-700'}`}
                aria-current={view === 'saved' ? 'page' : undefined}
            >
                My Recipes
                {savedRecipes.length > 0 && (
                    <span className="absolute -top-2 -right-2 bg-brand-secondary text-brand-text text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                        {savedRecipes.length}
                    </span>
                )}
            </button>
        </nav>
      </header>

      <main className="container mx-auto p-4 md:p-8">
        {view === 'finder' && (
          <>
            <div className="max-w-4xl mx-auto bg-brand-surface p-6 rounded-2xl shadow-lg animate-fade-in">
              <h2 className="text-2xl font-semibold mb-4 text-center">What's in your kitchen?</h2>
              <p className="text-center text-gray-600 mb-6">Enter your ingredients or search for a recipe by name and let our AI chef whip up something delicious for you!</p>

              <div className="flex justify-center mb-6">
                <div className="flex p-1 bg-gray-200 rounded-lg" role="group">
                    <button
                        onClick={() => setSearchMode('ingredients')}
                        className={`px-6 py-2 text-sm font-medium rounded-md transition-colors ${searchMode === 'ingredients' ? 'bg-brand-primary text-white shadow' : 'text-gray-600 hover:bg-gray-300'}`}
                        aria-pressed={searchMode === 'ingredients'}
                        role="button"
                    >
                        By Ingredients
                    </button>
                    <button
                        onClick={() => setSearchMode('name')}
                        className={`px-6 py-2 text-sm font-medium rounded-md transition-colors ${searchMode === 'name' ? 'bg-brand-primary text-white shadow' : 'text-gray-600 hover:bg-gray-300'}`}
                        aria-pressed={searchMode === 'name'}
                        role="button"
                    >
                        By Recipe Name
                    </button>
                </div>
              </div>


              <div className="space-y-6">
                {searchMode === 'ingredients' ? (
                  <IngredientInput ingredients={ingredients} setIngredients={setIngredients} />
                ) : (
                  <div>
                    <label htmlFor="recipe-name-input" className="block text-sm font-medium text-gray-700 mb-1">
                      Recipe Name
                    </label>
                    <input
                      id="recipe-name-input"
                      type="text"
                      value={recipeNameQuery}
                      onChange={(e) => setRecipeNameQuery(e.target.value)}
                      placeholder="e.g., 'Spaghetti Carbonara'"
                      className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-brand-primary transition-all"
                    />
                  </div>
                )}
                <RecipeOptions options={options} setOptions={setOptions} />
                
                <button
                  onClick={handleGenerateRecipes}
                  disabled={isLoading || isLoadingMore}
                  className="w-full bg-brand-primary hover:bg-green-600 text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 ease-in-out flex items-center justify-center disabled:bg-gray-400 disabled:cursor-not-allowed transform hover:scale-105 shadow-md"
                >
                  {isLoading ? (
                    <>
                      <Spinner />
                      Generating Recipes & Images...
                    </>
                  ) : 'Generate Recipes'}
                </button>
              </div>
            </div>

            <div className="mt-10">
              {error && <p className="text-center text-red-500 bg-red-100 p-4 rounded-lg">{error}</p>}
              
              {recipes.length > 0 && (
                <section aria-labelledby="recipes-heading">
                  <h2 
                    id="recipes-heading" 
                    className="text-3xl font-bold text-center mb-8 animate-fade-in" 
                    style={{fontFamily: "'Playfair Display', serif"}}
                  >
                    Your Culinary Creations
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {recipes.map((recipe, index) => (
                      <RecipeCard 
                        key={`${recipe.recipeName}-${index}`} 
                        recipe={recipe} 
                        index={index} 
                        onSave={handleSaveRecipe}
                        onRemove={handleRemoveRecipe}
                        isSaved={savedRecipes.some(r => r.recipeName === recipe.recipeName)}
                      />
                    ))}
                  </div>
                </section>
              )}

              {!isLoading && recipes.length > 0 && (
                <div className="text-center mt-10">
                  <button
                    onClick={handleLoadMore}
                    disabled={isLoadingMore}
                    className="bg-brand-secondary hover:bg-amber-500 text-brand-text font-bold py-3 px-6 rounded-lg transition-all duration-300 ease-in-out flex items-center justify-center disabled:bg-gray-400 disabled:cursor-not-allowed transform hover:scale-105 shadow-md"
                  >
                    {isLoadingMore ? (
                      <>
                        <Spinner />
                        Loading More...
                      </>
                    ) : 'Load More Recipes'}
                  </button>
                </div>
              )}

              {!isLoading && recipes.length === 0 && !error && (
                 <div className="text-center text-gray-500 mt-16 animate-fade-in">
                    <ChefHatIcon className="w-24 h-24 mx-auto text-gray-300"/>
                    <p className="mt-4 text-xl">Your culinary creations will appear here.</p>
                    <p>Ready to get cooking?</p>
                </div>
              )}
            </div>
          </>
        )}

        {view === 'saved' && (
          <div className="max-w-7xl mx-auto animate-fade-in">
            <section aria-labelledby="saved-recipes-heading">
                <h2 
                    id="saved-recipes-heading" 
                    className="text-3xl font-bold text-center mb-8 mt-4" 
                    style={{fontFamily: "'Playfair Display', serif"}}
                >
                    My Saved Recipes
                </h2>
                {savedRecipes.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {savedRecipes.map((recipe, index) => (
                            <RecipeCard 
                                key={recipe.recipeName}
                                recipe={recipe} 
                                index={index}
                                onRemove={handleRemoveRecipe}
                                isSaved={true}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="text-center text-gray-500 mt-16">
                        <BookmarkIcon className="w-24 h-24 mx-auto text-gray-300"/>
                        <p className="mt-4 text-xl">You haven't saved any recipes yet.</p>
                        <p>Use the 'Save Recipe' button on the finder page to build your collection!</p>
                    </div>
                )}
            </section>
          </div>
        )}
      </main>

      <footer className="text-center p-4 mt-8 text-gray-500 text-sm">
        <p>Powered by Google Gemini. Bon Appétit!</p>
      </footer>
    </div>
  );
};

export default App;
