# Smart Recipe Generator

Live demo: (Add your Vercel URL after deployment)  
Repo: (Add GitHub link)

## What this project does
Smart Recipe Generator suggests recipes based on available ingredients (typed or from an image), supports dietary preferences and filters, provides substitution suggestions, allows saving favorites and rating, and shows basic nutrition info.

## Quick start
1. `git clone <repo>`
2. `npm install`
3. `npm run dev`
4. Open `http://localhost:3000`

## Deploy
- Connect repository to Vercel and deploy (Vercel detects Next.js automatically).  
- If you integrate an external vision API, add `NEXT_PUBLIC_IMAGE_API_KEY` (or configure a server proxy) in Vercel Environment Variables.

## 200-word approach summary
This project is a pragmatic, modular Next.js application that balances practicality and assessment requirements. The front-end uses React with Tailwind for a clean, responsive UI that adapts to mobile screens. Ingredient recognition is pluggable: the UI supports image upload and can call any external vision API (Clarifai/Hugging Face/Google Vision) through a small proxy or direct client call, controlled by an environment variable. The recipe database is a JSON file (20+ sample recipes) for portability; production would move this to a persistent DB. Recipe matching uses a simple but effective algorithm: tokenized ingredient overlap score combined with filter constraints (diet, difficulty, max time). Missing ingredients are listed and cross-referenced against a small substitution map to suggest alternatives. Ratings and saved recipes use localStorage for a frictionless demo experience, with simple API endpoints provided as placeholders that can be swapped for persistent stores (MongoDB, Firebase). The design emphasizes clean code, clear error handling, loading states, and easy extensibility—so each component (vision, matching, storage) can be upgraded independently before the deadline.

## Notes & next steps
- To enable image recognition: integrate a vision provider and implement `/api/vision-proxy` or set `NEXT_PUBLIC_IMAGE_API_KEY`.
- For persistence: replace `ratings.js` in `/api` with a MongoDB Atlas integration (store ratings & user favorites).
