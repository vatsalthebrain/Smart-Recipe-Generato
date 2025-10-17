import React from "react";

export default function RecipeCard({ recipe, onSave, onRate, onAdjustServings }) {
  const handleSave = () => onSave && onSave(recipe);
  return (
    <div className="bg-white rounded-lg shadow p-4">
      <div className="flex justify-between items-start">
        <div>
          <h3 className="text-lg font-medium">{recipe.title}</h3>
          <p className="text-sm text-gray-600">{recipe.cuisine} • {recipe.difficulty} • {recipe.time_mins} mins</p>
        </div>
        <div className="text-right">
          <div className="text-sm text-gray-700">{recipe.calories} kcal</div>
          <div className="text-xs text-gray-500">{recipe.protein_g} g protein</div>
        </div>
      </div>

      <div className="mt-3">
        <strong>Ingredients:</strong>
        <ul className="list-disc ml-5 text-sm">
          {recipe.ingredients.map((ing, i) => <li key={i}>{ing}</li>)}
        </ul>
      </div>

      <div className="mt-3">
        <strong>Steps:</strong>
        <ol className="list-decimal ml-5 text-sm">
          {recipe.steps.map((s, i) => <li key={i}>{s}</li>)}
        </ol>
      </div>

      <div className="mt-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button onClick={handleSave} className="px-3 py-1 bg-indigo-600 text-white rounded">Save</button>
          <label className="text-sm">Servings:
            <input type="number" defaultValue={recipe.servings} onChange={(e)=> onAdjustServings && onAdjustServings(recipe, +e.target.value)} className="ml-2 w-16 border rounded px-2 py-1 text-sm"/>
          </label>
        </div>

        <div>
          <label className="text-sm mr-2">Rate:</label>
          <select onChange={(e) => onRate && onRate(recipe.id, +e.target.value)} defaultValue="">
            <option value="">—</option>
            <option value="1">1</option>
            <option value="2">2</option>
            <option value="3">3</option>
            <option value="4">4</option>
            <option value="5">5</option>
          </select>
        </div>
      </div>
    </div>
  );
}
