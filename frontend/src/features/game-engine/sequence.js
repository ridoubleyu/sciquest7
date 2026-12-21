/**
 * Return item IDs in a playable order for Sequence Mission.
 * The order is shuffled on the client so the configured answer order is
 * never handed to the player as the initial answer.
 */
export function shuffleSequenceIds(items, random = Math.random) {
  const ids = Array.isArray(items)
    ? items.map((item) => String(item?.id ?? item))
    : [];

  if (ids.length < 2) return ids;

  const shuffled = [...ids];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const sample = Number(random());
    const safeSample = Number.isFinite(sample)
      ? Math.max(0, Math.min(0.999999999, sample))
      : 0;
    const target = Math.floor(safeSample * (index + 1));
    [shuffled[index], shuffled[target]] = [shuffled[target], shuffled[index]];
  }

  // A shuffled result may coincidentally match the source order. Avoid
  // revealing the configured sequence when at least two items are present.
  if (shuffled.every((id, index) => id === ids[index])) {
    shuffled.push(shuffled.shift());
  }

  return shuffled;
}
