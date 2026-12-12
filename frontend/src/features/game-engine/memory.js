export function pairMemoryCards(mapping, first, second) {
  const a = String(first), b = String(second);
  if (!a || !b || a === b) return { ...(mapping || {}) };
  const next = { ...(mapping || {}) };
  for (const id of [a, b]) {
    const previous = next[id];
    delete next[id];
    if (previous && next[previous] === id) delete next[previous];
  }
  next[a] = b;
  next[b] = a;
  return next;
}
