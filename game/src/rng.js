// Deterministic seedable PRNG (Mulberry32) and URL parameter helpers.
(function (LE) {
  'use strict';

  const DEFAULT_SEED = 1218;

  function createRng(seed) {
    let t = (Number(seed) >>> 0) || DEFAULT_SEED;
    return function nextFloat() {
      t = (t + 0x6d2b79f5) >>> 0;
      let r = Math.imul(t ^ (t >>> 15), 1 | t);
      r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  }

  function shuffleWithRng(items, rng) {
    const arr = items.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function parseLaunchParams(search) {
    const rawSearch = typeof search === 'string' ? search : window.location.search;
    const params = new URLSearchParams(rawSearch || '');
    const rawSeed = params.get('seed');
    let seed = DEFAULT_SEED;
    let hasExplicitSeed = false;
    if (rawSeed !== null && rawSeed.trim() !== '') {
      const parsed = Number.parseInt(rawSeed, 10);
      if (Number.isFinite(parsed)) {
        seed = parsed;
        hasExplicitSeed = true;
      }
    }
    const rawShot = (params.get('shot') || '').trim().toLowerCase();
    const validShots = new Set(['cover', 'title', 'table', 'end', 'loss']);
    const shot = validShots.has(rawShot) ? rawShot : null;
    return { seed, hasExplicitSeed, shot };
  }

  LE.DEFAULT_SEED = DEFAULT_SEED;
  LE.createRng = createRng;
  LE.shuffleWithRng = shuffleWithRng;
  LE.parseLaunchParams = parseLaunchParams;
})((globalThis.LastEdition = globalThis.LastEdition || {}));
