// random.js — deterministic seeded RNG (mulberry32). Pure, no globals.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pick(rng, array) {
  if (!array || array.length === 0) return undefined;
  return array[Math.floor(rng() * array.length)];
}

export function randInt(rng, min, max) {
  // inclusive min, exclusive max
  return min + Math.floor(rng() * (max - min));
}
