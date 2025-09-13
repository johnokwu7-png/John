
import React from 'react';
import { Recipe } from '../types';
import BookmarkIcon from './icons/BookmarkIcon';
import TrashIcon from './icons/TrashIcon';

interface RecipeCardProps {
  recipe: Recipe;
  index: number;
  onSave?: (recipe: Recipe) => void;
  onRemove?: (recipeName: string) => void;
  isSaved?: boolean;
}

const RecipeCard: React.FC<RecipeCardProps> = ({ recipe, index, onSave, onRemove, isSaved }) => {
  return (
    <div className="bg-brand-surface rounded-2xl shadow-lg overflow-hidden transform hover:-translate-y-2 transition-transform duration-300 animate-slide-up flex flex-col" style={{ animationDelay: `${index * 100}ms` }}>
      {recipe.imageUrl && (
        <img 
          src={recipe.imageUrl} 
          alt={`A delicious plate of ${recipe.recipeName}`} 
          className="w-full h-48 object-cover" 
          aria-label={`Image of ${recipe.recipeName}`}
        />
      )}
      <div className="p-6 flex-grow flex flex-col">
        <h3 className="text-2xl font-bold text-brand-primary mb-2" style={{fontFamily: "'Playfair Display', serif"}}>{recipe.recipeName}</h3>
        <p className="text-gray-600 mb-4 italic flex-shrink-0">{recipe.description}</p>
        
        <div className="mt-auto grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
          <div>
            <h4 className="font-semibold text-lg border-b-2 border-brand-secondary pb-1 mb-2">Ingredients</h4>
            <ul className="list-disc list-inside text-gray-700 space-y-1 text-sm">
              {recipe.ingredients.map((ingredient, i) => (
                <li key={i}>{ingredient}</li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-lg border-b-2 border-brand-secondary pb-1 mb-2">Instructions</h4>
            <ol className="list-decimal list-inside text-gray-700 space-y-2 text-sm">
              {recipe.instructions.map((instruction, i) => (
                <li key={i}>{instruction}</li>
              ))}
            </ol>
          </div>
        </div>
      </div>
      {(onSave || onRemove) && (
        <div className="p-4 bg-gray-50 border-t border-gray-200 mt-auto">
          {isSaved ? (
            <button
              onClick={() => onRemove?.(recipe.recipeName)}
              className="w-full bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded-lg transition-colors duration-300 flex items-center justify-center"
              aria-label={`Remove ${recipe.recipeName} from saved recipes`}
            >
              <TrashIcon className="w-5 h-5 mr-2" />
              <span>Remove Recipe</span>
            </button>
          ) : (
            <button
              onClick={() => onSave?.(recipe)}
              className="w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-lg transition-colors duration-300 flex items-center justify-center"
              aria-label={`Save ${recipe.recipeName}`}
            >
              <BookmarkIcon className="w-5 h-5 mr-2" />
              <span>Save Recipe</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default RecipeCard;
