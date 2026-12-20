// Cosine similarity over smoothed TF-IDF title vectors within a category.
function terms(title) {
  return (
    title
      .toLowerCase()
      .match(/[\p{L}\p{N}]+/gu)
      ?.filter(
        (x) =>
          x.length > 1 &&
          !["with", "and", "for", "new", "good", "set"].includes(x),
      ) || []
  );
}
export function estimate(title, category, condition, listings) {
  const docs = listings
    .filter((i) => i.category === category && i.status === "available")
    .map((i) => ({ ...i, tokens: terms(i.title) }));
  const frequencies = new Map();
  for (const doc of docs)
    for (const term of new Set(doc.tokens))
      frequencies.set(term, (frequencies.get(term) || 0) + 1);
  function vector(tokens) {
    const v = new Map();
    for (const t of tokens)
      v.set(
        t,
        (v.get(t) || 0) +
          1 +
          Math.log((docs.length + 1) / ((frequencies.get(t) || 0) + 1)),
      );
    const norm = Math.hypot(...v.values());
    for (const [t, n] of v) v.set(t, n / norm);
    return v;
  }
  const q = vector(terms(title));
  const matches = docs
    .map((i) => {
      let score = 0;
      for (const [t, n] of vector(i.tokens)) score += n * (q.get(t) || 0);
      return { ...i, score: score * (condition === i.condition ? 1 : 0.85) };
    })
    .filter((i) => i.score >= 0.38)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);
  if (!matches.length) return null;
  const prices = matches.map((i) => i.price).sort((a, b) => a - b);
  const mid = Math.floor(prices.length / 2);
  return {
    price: Math.round((prices[mid] + prices[prices.length - 1 - mid]) / 2),
    matches,
  };
}
