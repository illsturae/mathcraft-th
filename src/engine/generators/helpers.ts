import type {
  Difficulty,
  NumericAnswerSpec,
  QuestionOption,
  QuestionOptionId,
  TopicId,
} from '../../types';
import { formatOmrSixDigit } from '../answerGrader';
import { normalizeSeed, type SeededRng } from '../prng';

export interface McqOptionCandidate {
  content: string;
  key?: string;
  distractorNoteTh?: string;
}

export interface PolyTerm {
  coeff: number;
  varLatex: string;
}

const OPTION_IDS: readonly QuestionOptionId[] = ['1', '2', '3', '4', '5'] as const;

/** Deterministic FNV-1a 32-bit hash mixing `(topicId, difficulty, normalizedSeed)` into independent PRNG streams. */
export function deriveSeed(topicId: TopicId, difficulty: Difficulty, seed: number): number {
  const normalized = normalizeSeed(seed);
  const input = `${topicId}|${difficulty}|${normalized}`;
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash >>> 0;
}

/** Greatest common divisor of two integers (always non-negative). */
export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.trunc(a));
  let y = Math.abs(Math.trunc(b));
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x;
}

/** Reduces integer fraction `num / den` to canonical lowest terms with positive denominator. */
export function simplifyFraction(num: number, den: number): { num: number; den: number } {
  if (den === 0) {
    throw new RangeError('Denominator cannot be zero');
  }
  const sign = (num < 0 ? -1 : 1) * (den < 0 ? -1 : 1);
  const absN = Math.abs(Math.trunc(num));
  const absD = Math.abs(Math.trunc(den));
  if (absN === 0) {
    return { num: 0, den: 1 };
  }
  const g = gcd(absN, absD);
  return { num: sign * (absN / g), den: absD / g };
}

/** Formats reduced rational `num / den` as clean KaTeX (`-\frac{3}{4}`, `5`, `0`). */
export function formatFractionLatex(num: number, den: number): string {
  const { num: n, den: d } = simplifyFraction(num, den);
  if (d === 1) {
    return String(n === 0 ? 0 : n);
  }
  if (n < 0) {
    return `-\\frac{${Math.abs(n)}}{${d}}`;
  }
  return `\\frac{${n}}{${d}}`;
}

/** Clamps `-0` to `0` and trims floating-point tail noise for clean display. */
export function formatCleanNumber(value: number): string {
  const clean = Math.abs(value) < 1e-12 ? 0 : value;
  const fixed = Number(clean.toFixed(6));
  return Object.is(fixed, -0) ? '0' : String(fixed);
}

/** Formats a signed constant added to an expression (`+ 3`, `- 5`, or `""` for `0`). */
export function formatTrailingConst(c: number): string {
  if (c === 0) return '';
  return c > 0 ? ` + ${c}` : ` - ${Math.abs(c)}`;
}

/**
 * Formats polynomial terms cleanly without `1x`, `-1x`, `+ -3`, or `+ 0x`.
 * Example: `[{ coeff: 1, varLatex: 'x^2' }, { coeff: -4, varLatex: 'x' }, { coeff: 3, varLatex: '' }]` -> `'x^2 - 4x + 3'`.
 */
export function formatPolyTerms(terms: readonly PolyTerm[]): string {
  const parts: string[] = [];

  for (const { coeff, varLatex } of terms) {
    if (coeff === 0) continue;
    const absCoeff = Math.abs(coeff);
    const isNeg = coeff < 0;

    let body: string;
    if (varLatex === '') {
      body = formatCleanNumber(absCoeff);
    } else if (absCoeff === 1) {
      body = varLatex;
    } else {
      body = `${formatCleanNumber(absCoeff)}${varLatex}`;
    }

    if (parts.length === 0) {
      parts.push(isNeg ? `-${body}` : body);
    } else {
      parts.push(isNeg ? `- ${body}` : `+ ${body}`);
    }
  }

  return parts.length === 0 ? '0' : parts.join(' ');
}

/** Formats shifted coordinate `x - center` cleanly (`x`, `(x - 3)`, `(x + 2)`). */
export function formatLinearShift(varName: 'x' | 'y', center: number): string {
  if (center === 0) return varName;
  if (center > 0) return `(${varName} - ${center})`;
  return `(${varName} + ${Math.abs(center)})`;
}

/** Formats squared shifted coordinate `(x - center)^2` cleanly (`x^2`, `(x - 3)^2`, `(x + 2)^2`). */
export function formatSquaredShift(varName: 'x' | 'y', center: number): string {
  if (center === 0) return `${varName}^2`;
  return `${formatLinearShift(varName, center)}^2`;
}

/** Builds a validated `omr_numeric` `NumericAnswerSpec` guaranteed to pass `gradeNumericAnswer`. */
export function buildOmrNumericSpec(expectedValue: number): NumericAnswerSpec {
  const clean = Math.abs(expectedValue) < 1e-12 ? 0 : Number(expectedValue.toFixed(2));
  const omr = formatOmrSixDigit(clean);
  if (omr === null) {
    throw new RangeError(`Expected OMR answer out of range [0, 9999.99]: ${expectedValue}`);
  }
  const cleanStr = formatCleanNumber(clean);
  return {
    gradingMode: 'omr_numeric',
    expectedValue: clean,
    canonicalLatex: cleanStr,
    canonicalDisplayTh: `${cleanStr} (OMR: ${omr})`,
    tolerance: 0.005,
    nonNegativeOnly: true,
    omrPreview: true,
  };
}

function normalizeChoiceKey(candidate: McqOptionCandidate): string {
  return (candidate.key ?? candidate.content).replace(/\s+/g, '');
}

/**
 * Deterministically builds 5 strictly unique shuffled MCQ choices (`'1'..'5'`).
 * Uses `fallbackFactory` if natural distractors collide so there are ALWAYS 5 distinct options.
 */
export function buildUniqueMcqOptions(
  rng: SeededRng,
  correctItem: McqOptionCandidate,
  candidateDistractors: readonly McqOptionCandidate[],
  fallbackFactory: (attemptIndex: number) => McqOptionCandidate,
): { options: QuestionOption[]; correctOptionId: QuestionOptionId } {
  const seen = new Set<string>();
  const correctKey = normalizeChoiceKey(correctItem);
  seen.add(correctKey);

  interface TaggedChoice {
    content: string;
    isCorrect: boolean;
    distractorNoteTh?: string;
  }

  const chosen: TaggedChoice[] = [{ content: correctItem.content, isCorrect: true }];

  for (const dist of candidateDistractors) {
    if (chosen.length >= 5) break;
    const key = normalizeChoiceKey(dist);
    if (seen.has(key)) continue;
    seen.add(key);
    const entry: TaggedChoice = { content: dist.content, isCorrect: false };
    if (dist.distractorNoteTh !== undefined) {
      entry.distractorNoteTh = dist.distractorNoteTh;
    }
    chosen.push(entry);
  }

  let fallbackAttempt = 0;
  while (chosen.length < 5 && fallbackAttempt < 64) {
    const fb = fallbackFactory(fallbackAttempt);
    fallbackAttempt += 1;
    const key = normalizeChoiceKey(fb);
    if (seen.has(key)) continue;
    seen.add(key);
    const entry: TaggedChoice = { content: fb.content, isCorrect: false };
    if (fb.distractorNoteTh !== undefined) {
      entry.distractorNoteTh = fb.distractorNoteTh;
    }
    chosen.push(entry);
  }

  const shuffled = rng.shuffle(chosen);
  let correctOptionId: QuestionOptionId = '1';

  const options: QuestionOption[] = shuffled.map((item, idx) => {
    const id = OPTION_IDS[idx]!;
    if (item.isCorrect) {
      correctOptionId = id;
    }
    const opt: QuestionOption = { id, content: item.content };
    if (item.distractorNoteTh !== undefined) {
      opt.distractorNoteTh = item.distractorNoteTh;
    }
    return opt;
  });

  return { options, correctOptionId };
}
