let ratingsStore = {};

export default function handler(req, res) {
  if (req.method === 'POST') {
    const { id, rating } = req.body;
    if (!id || !rating) return res.status(400).json({ error: 'missing id or rating' });
    if (!ratingsStore[id]) ratingsStore[id] = [];
    ratingsStore[id].push(rating);
    const avg = Math.round((ratingsStore[id].reduce((a,b)=>a+b,0)/ratingsStore[id].length)*10)/10;
    res.status(200).json({ id, avg, count: ratingsStore[id].length });
  } else {
    res.status(405).json({ error: 'POST only' });
  }
}
