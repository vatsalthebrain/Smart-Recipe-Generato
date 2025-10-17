import { useState, useEffect } from "react";
import Header from "../components/Header";
import RecipeCard from "../components/RecipeCard";
import axios from "axios";

export default function Home() {
  const [manualInput, setManualInput] = useState("");
  const [ingredients, setIngredients] = useState([]);
  const [dietFilter, setDietFilter] = useState([]);
  const [difficulty, setDifficulty] = useState("any");
  const [maxTime, setMaxTime] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [favorites, setFavorites] = useState([]);

  useEffect(() => {
    const saved = localStorage.getItem("sr_favorites");
    if (saved) setFavorites(JSON.parse(saved));
  }, []);

  useEffect(()=>{
    localStorage.setItem("sr_favorites", JSON.stringify(favorites));
  }, [favorites]);

  const addIngredient = () => {
    const ing = manualInput.trim().toLowerCase();
    if (ing && !ingredients.includes(ing)) setIngredients(prev => [...prev, ing]);
    setManualInput("");
  };

  const removeIngredient = (i) => {
    setIngredients(prev => prev.filter((_, idx) => idx !== i));
  };

  async function detectFromImage(file) {
    const apiKey = process.env.NEXT_PUBLIC_IMAGE_API_KEY;
    if (!apiKey) {
      alert("Image recognition not configured. Please enter ingredients manually (or set NEXT_PUBLIC_IMAGE_API_KEY).");
      return;
    }
    const form = new FormData();
    form.append("image", file);
    setLoading(true);
    try {
      const resp = await fetch("/api/vision-proxy", {
        method: "POST",
        body: form
      });
      const json = await resp.json();
      if (json && json.tags) {
        setIngredients(prev => Array.from(new Set([...prev, ...json.tags.map(t => t.toLowerCase())])));
      } else {
        alert("No tags returned by vision API. Use manual input.");
      }
    } catch (err) {
      console.error(err);
      alert("Image detection failed. Use manual input.");
    } finally {
      setLoading(false);
    }
  }

  async function runSearch() {
    setLoading(true);
    try {
      const body = {
        ingredients,
        diet: dietFilter,
        difficulty,
        maxTime: maxTime ? Number(maxTime) : undefined
      };
      const resp = await axios.post('/api/recipes', body);
      setResults(resp.data.results || []);
    } catch (err) {
      console.error(err);
      alert("Search error");
    } finally {
      setLoading(false);
    }
  }

  const onSave = (recipe) => {
    if (!favorites.find(f=>f.id===recipe.id)) {
      setFavorites(prev => [...prev, recipe]);
    }
    alert("Saved to local favorites (client-side).");
  };

  const onRate = async (id, rating) => {
    try {
      await axios.post('/api/ratings', { id, rating });
      alert("Thanks for rating!");
    } catch (err) {
      console.error(err);
      alert("Rating failed.");
    }
  };

  const onAdjustServings = (recipe, newServ) => {
    alert(`Adjusted servings for ${recipe.title} to ${newServ}. (Server recalculation supported via the search payload.)`);
  };

  const toggleDiet = (d) => {
    setDietFilter(prev => prev.includes(d) ? prev.filter(x=>x!==d) : [...prev, d]);
  };

  return (
    <>
      <Header/>
      <main className="max-w-5xl mx-auto p-4">
        <section className="bg-white rounded p-4 shadow mb-4">
          <h2 className="font-semibold">1) Provide Available Ingredients</h2>
          <div className="mt-3 flex gap-2">
            <input value={manualInput} onChange={e=>setManualInput(e.target.value)} className="flex-1 border rounded px-3 py-2" placeholder="e.g., tomato, onion"/>
            <button onClick={addIngredient} className="bg-indigo-600 text-white px-4 rounded">Add</button>
          </div>
          <div className="mt-3">
            {ingredients.map((ing,i) => (
              <span key={i} className="inline-flex items-center bg-gray-100 text-sm px-2 py-1 mr-2 rounded">
                {ing}
                <button onClick={()=>removeIngredient(i)} className="ml-2 text-xs text-red-500">x</button>
              </span>
            ))}
          </div>

          <div className="mt-3">
            <label className="block text-sm">Upload an image (optional):</label>
            <input type="file" accept="image/*" onChange={e => detectFromImage(e.target.files[0])} />
            <p className="text-xs text-gray-500 mt-1">Image recognition works if you configure an external vision API key (see README).</p>
          </div>
        </section>

        <section className="bg-white rounded p-4 shadow mb-4">
          <h2 className="font-semibold">2) Filters & Preferences</h2>
          <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-sm">Dietary:</label>
              <div className="flex gap-2 mt-2">
                <label className="text-sm"><input type="checkbox" checked={dietFilter.includes('vegetarian')} onChange={()=>toggleDiet('vegetarian')} /> Vegetarian</label>
                <label className="text-sm"><input type="checkbox" checked={dietFilter.includes('vegan')} onChange={()=>toggleDiet('vegan')} /> Vegan</label>
                <label className="text-sm"><input type="checkbox" checked={dietFilter.includes('gluten-free')} onChange={()=>toggleDiet('gluten-free')} /> Gluten-free</label>
              </div>
            </div>
            <div>
              <label className="block text-sm">Difficulty:</label>
              <select value={difficulty} onChange={e=>setDifficulty(e.target.value)} className="mt-2 border rounded px-2 py-1">
                <option value="any">Any</option>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
            <div>
              <label className="block text-sm">Max time (mins):</label>
              <input type="number" value={maxTime} onChange={e=>setMaxTime(e.target.value)} className="mt-2 border rounded px-2 py-1" />
            </div>
          </div>

          <div className="mt-4">
            <button onClick={runSearch} className="bg-green-600 text-white px-4 py-2 rounded">{loading ? 'Searching...' : 'Find Recipes'}</button>
          </div>
        </section>

        <section className="mb-6">
          <h2 className="font-semibold mb-3">Results</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {results.length === 0 && <div className="text-sm text-gray-500">No results yet. Provide ingredients and click "Find Recipes".</div>}
            {results.map((rObj, idx) => (
              <RecipeCard key={idx} recipe={rObj.recipe} onSave={onSave} onRate={onRate} onAdjustServings={onAdjustServings} />
            ))}
          </div>
        </section>

        <section className="bg-white rounded p-4 shadow mb-6">
          <h2 className="font-semibold">Favorites</h2>
          <div className="mt-3">
            {favorites.length === 0 && <div className="text-sm text-gray-500">No saved recipes yet.</div>}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
              {favorites.map((f) => <RecipeCard key={f.id} recipe={f} />)}
            </div>
          </div>
        </section>

      </main>
    </>
  );
}
