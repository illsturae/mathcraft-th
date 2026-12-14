/** Deterministic pseudo-random number generator interface backed by Mulberry32. */
export interface SeededRng {
  /** Uniform floating-point value strictly in `[0, 1)`. */
  next(): number;
  /** Uniform integer in `[min, max]` inclusive. Throws `RangeError` if bounds are non-finite or `min > max`. */
  int(min: number, max: number): number;
  /** Deterministically picks one element from a non-empty readonly array. Throws `RangeError` if empty. */
  pick<T>(arr: readonly T[]): T;
  /** Returns a non-mutating Fisher-Yates shuffled shallow copy of `arr`. */
  shuffle<T>(arr: readonly T[]): T[];
}

/**
 * Coerces any JavaScript number (`0`, `-0`, negative, float, `NaN`, `±Infinity`) into a valid
 * unsigned 32-bit integer seed in `[0, 4294967295]`.
 */
export function normalizeSeed(seed: number): number {
  return seed >>> 0;
}

/**
 * Creates a deterministic Mulberry32 seeded PRNG.
 * Identical seeds always generate bit-for-bit identical sequences across environments.
 */
export function createSeededRng(seed: number): SeededRng {
  let state = normalizeSeed(seed);

  const next = (): number => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  const int = (min: number, max: number): number => {
    if (!Number.isFinite(min) || !Number.isFinite(max)) {
      throw new RangeError(`SeededRng.int requires finite bounds, received (${min}, ${max})`);
    }
    const lo = Math.ceil(min);
    const hi = Math.floor(max);
    if (lo > hi) {
      throw new RangeError(
        `SeededRng.int requires min <= max with at least one integer, received (${min}, ${max})`,
      );
    }
    const span = hi - lo + 1;
    const value = lo + Math.floor(next() * span);
    return value === 0 ? 0 : value;
  };

  const pick = <T,>(arr: readonly T[]): T => {
    if (arr.length === 0) {
      throw new RangeError('SeededRng.pick cannot pick from an empty array');
    }
    return arr[Math.floor(next() * arr.length)]!;
  };

  const shuffle = <T,>(arr: readonly T[]): T[] => {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(next() * (i + 1));
      const tmp = copy[i]!;
      copy[i] = copy[j]!;
      copy[j] = tmp;
    }
    return copy;
  };

  return { next, int, pick, shuffle };
}
