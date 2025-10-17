import fs from 'fs';
import path from 'path';

const substitutions = {
  "milk": ["almond milk", "soy milk"],
  "butter": ["oil", "ghee"],
  "chicken": ["tofu"],
  "egg": ["flaxseed meal + water"],
  "cheese": ["tofu"]
};

function scoreRecipe(recipeIngredients, available) {
  const setAvail = new Set(available.map(i => i.toLowerCase()));
  let match = 0;
  recipeIngredients.forEach(ri => {
    if (setAvail.has(ri.toLowerCase())) match++;
  });
  return match;
}

export default function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'POST only' });
    return;
  }
  try {
    const { ingredients = [], diet = [], difficulty, maxTime, servings } = req.body;

    const filePath = path.join(process.cwd(), 'data', 'recipes.json');
    const raw = fs.readFileSync(filePath, 'utf8');
    const recipes = JSON.parse(raw);

    const scored = recipes.map(r => {
      const s = scoreRecipe(r.ingredients, ingredients);
      return { recipe: r, score: s };
    });

    let filtered = scored.filter(item => {
      const r = item.recipe;
      if (diet && diet.length) {
        for (const d of diet) {
          if (!r.diet || !r.diet.includes(d)) return false;
        }
      }
      if (difficulty && difficulty !== 'any' && r.difficulty !== difficulty) return false;
      if (maxTime && r.time_mins > maxTime) return false;
      return true;
    });

    filtered.sort((a,b) => b.score - a.score || a.recipe.time_mins - b.recipe.time_mins);

    const results = filtered.slice(0, 10).map(({ recipe, score }) => {
      const missing = recipe.ingredients.filter(ri => !ingredients.map(i=>i.toLowerCase()).includes(ri.toLowerCase()));
      const subs = missing.map(m => ({ ingredient: m, substitute: substitutions[m.toLowerCase()] || [] }));
      let adjusted = { ...recipe };
      if (servings && servings !== recipe.servings) {
        const factor = servings / recipe.servings;
        adjusted = {
          ...recipe,
          calories: Math.round(recipe.calories * factor),
          protein_g: Math.round(recipe.protein_g * factor),
          servings
        };
      }
      return { recipe: adjusted, matchScore: score, missing, substitutions: subs };
    });

    res.status(200).json({ results });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'server error' });
  }
}
