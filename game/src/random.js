// A tiny seeded random generator (mulberry32) plus a shuffle, so the game and
// its screenshot scenes play the same way from the same seed. The live game
// seeds from the clock; ?shot= scenes seed from the URL, so a screenshot is
// the same frame every time it is taken.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A shuffled copy of `items`, drawn from `rng`. */
export function shuffle(items, rng) {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}

/** `count` distinct entries picked from `items`, in shuffled order. */
export function pickSome(items, count, rng) {
  return shuffle(items, rng).slice(0, count);
}
