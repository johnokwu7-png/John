
import React, { useState } from 'react';
import CloseIcon from './icons/CloseIcon';

interface IngredientInputProps {
  ingredients: string[];
  setIngredients: React.Dispatch<React.SetStateAction<string[]>>;
}

const IngredientInput: React.FC<IngredientInputProps> = ({ ingredients, setIngredients }) => {
  const [inputValue, setInputValue] = useState<string>('');

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      addIngredient();
    }
  };

  const addIngredient = () => {
    const trimmedInput = inputValue.trim();
    if (trimmedInput && !ingredients.includes(trimmedInput)) {
      setIngredients([...ingredients, trimmedInput]);
    }
    setInputValue('');
  };

  const removeIngredient = (ingredientToRemove: string) => {
    setIngredients(ingredients.filter(ingredient => ingredient !== ingredientToRemove));
  };

  return (
    <div>
      <label htmlFor="ingredient-input" className="block text-sm font-medium text-gray-700 mb-1">
        Your Ingredients
      </label>
      <div className="flex flex-wrap items-center gap-2 p-2 border border-gray-300 rounded-lg focus-within:ring-2 focus-within:ring-brand-primary focus-within:border-brand-primary transition-all">
        {ingredients.map((ingredient) => (
          <div key={ingredient} className="flex items-center gap-1 bg-brand-primary text-white text-sm font-medium px-3 py-1 rounded-full">
            <span>{ingredient}</span>
            <button onClick={() => removeIngredient(ingredient)} className="text-white hover:bg-green-600 rounded-full p-0.5">
              <CloseIcon className="w-4 h-4" />
            </button>
          </div>
        ))}
        <input
          id="ingredient-input"
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Add an ingredient..."
          className="flex-grow bg-transparent border-none focus:ring-0 outline-none p-1"
        />
      </div>
       <p className="text-xs text-gray-500 mt-2">Press Enter or comma to add an ingredient.</p>
    </div>
  );
};

export default IngredientInput;
