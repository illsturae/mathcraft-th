import katex from 'katex';
import { describe, expect, it } from 'vitest';
import { tokenizeRichMath } from '../../../src/components/math/RichMathText';
import {
  PROCEDURAL_DIFFICULTIES,
  PROCEDURAL_TOPIC_IDS,
  createSeededRng,
  formatOmrSixDigit,
  generateProceduralQuestion,
  gradeMcqAnswer,
  gradeNumericAnswer,
  normalizeSeed,
} from '../../../src/engine';
import type { Difficulty, TopicId } from '../../../src/types';

function assertStrictRichMath(text: string, context: string): void {
  expect(text, `${context}: should not contain uninterpolated \${`).not.toContain('${');
  const tokens = tokenizeRichMath(text);
  for (const tok of tokens) {
    if (tok.type === 'inline' || tok.type === 'display') {
      expect(
        tok.value,
        `${context}: KaTeX math must not contain Thai chars: "${tok.value}"`,
      ).not.toMatch(/[\u0E00-\u0E7F]/);
      expect(
        () =>
          katex.renderToString(tok.value, {
            displayMode: tok.type === 'display',
            throwOnError: true,
            strict: 'error',
            trust: false,
          }),
        `${context}: invalid KaTeX "${tok.value}"`,
      ).not.toThrow();
    }
  }
}

function assertStrictLatex(latex: string, context: string): void {
  expect(latex, `${context}: should not contain uninterpolated \${`).not.toContain('${');
  expect(latex, `${context}: raw LaTeX must not contain Thai chars`).not.toMatch(/[\u0E00-\u0E7F]/);
  expect(
    () =>
      katex.renderToString(latex, {
        displayMode: true,
        throwOnError: true,
        strict: 'error',
        trust: false,
      }),
    `${context}: invalid LaTeX "${latex}"`,
  ).not.toThrow();
}

describe('Mulberry32 seeded PRNG (F05)', () => {
  it('normalizes edge-case seeds deterministically without NaN or degeneration', () => {
    expect(normalizeSeed(0)).toBe(0);
    expect(normalizeSeed(-0)).toBe(0);
    expect(normalizeSeed(Number.NaN)).toBe(0);
    expect(normalizeSeed(Number.POSITIVE_INFINITY)).toBe(0);
    expect(normalizeSeed(3.9)).toBe(3);
    expect(normalizeSeed(-1)).toBe(4294967295);
    expect(normalizeSeed(-42)).toBe(4294967254);

    // Seed 0 must produce full non-degenerate [0, 1) sequence (not stuck at 0)
    const r0a = createSeededRng(0);
    const r0b = createSeededRng(-0);
    const valsA = Array.from({ length: 1000 }, () => r0a.next());
    const valsB = Array.from({ length: 1000 }, () => r0b.next());
    expect(valsA).toEqual(valsB);
    expect(new Set(valsA).size).toBeGreaterThan(990);
    for (const v of valsA) {
      expect(Number.isFinite(v)).toBe(true);
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }

    // Distinct seeds diverge immediately
    const rPos = createSeededRng(42);
    const rNeg = createSeededRng(-42);
    expect(rPos.next()).not.toBe(rNeg.next());
  });

  it('enforces int(), pick(), and non-mutating shuffle() invariants', () => {
    const rng = createSeededRng(12345);
    expect(rng.int(5, 5)).toBe(5);
    expect(Object.is(rng.int(-0, -0), 0)).toBe(true);
    expect(() => rng.int(10, 5)).toThrow(RangeError);
    expect(() => rng.int(1.2, 1.8)).toThrow(RangeError);
    expect(() => rng.int(Number.NaN, 5)).toThrow(RangeError);
    expect(() => rng.pick([])).toThrow(RangeError);

    const seen = new Set<string>();
    const items = Object.freeze(['a', 'b', 'c', 'd']);
    for (let i = 0; i < 60; i += 1) {
      seen.add(rng.pick(items));
    }
    expect(seen.size).toBe(4);

    const shuffled = rng.shuffle(items);
    expect(shuffled).not.toBe(items);
    expect([...shuffled].sort()).toEqual(['a', 'b', 'c', 'd']);
    expect(items).toEqual(['a', 'b', 'c', 'd']);
    expect(rng.shuffle([])).toEqual([]);
    expect(rng.shuffle(['only'])).toEqual(['only']);
  });
});

describe('Procedural Question Generators — All 6 Topics × 3 Difficulties × 25 Seeds (450 Questions)', () => {
  const EXPECTED_TRACK: Record<TopicId, 'both' | 'math1'> = {
    sets: 'both',
    'functions-quadratic': 'both',
    statistics: 'both',
    trig: 'math1',
    conics: 'math1',
    calculus: 'math1',
  };

  const EXPECTED_LAB: Record<TopicId, string> = {
    sets: 'lab-sets',
    'functions-quadratic': 'lab-quadratic',
    trig: 'lab-trig',
    conics: 'lab-conics',
    statistics: 'lab-stats',
    calculus: 'lab-calculus',
  };

  it('throws RangeError for unknown runtime topicId or difficulty', () => {
    expect(() =>
      generateProceduralQuestion('unknown' as TopicId, 'easy', 1),
    ).toThrow(RangeError);
    expect(() =>
      generateProceduralQuestion('sets', 'impossible' as Difficulty, 1),
    ).toThrow(RangeError);
  });

  for (const topicId of PROCEDURAL_TOPIC_IDS) {
    for (const difficulty of PROCEDURAL_DIFFICULTIES) {
      it(`generates 25 deterministic, KaTeX-valid, grader-verified questions for ${topicId} (${difficulty})`, () => {
        const distinctStems = new Set<string>();

        for (let seed = 1; seed <= 25; seed += 1) {
          const q = generateProceduralQuestion(topicId, difficulty, seed);
          const qRepeat = generateProceduralQuestion(topicId, difficulty, seed);

          // 1. Strict determinism
          expect(q).toEqual(qRepeat);

          // 2. Contract & metadata checks
          expect(q.isProcedural).toBe(true);
          expect(q.seed).toBe(seed);
          expect(q.id).toBe(`proc-${topicId}-${difficulty}-${seed}`);
          expect(q.generatorId.length).toBeGreaterThan(0);
          expect(q.topicId).toBe(topicId);
          expect(q.difficulty).toBe(difficulty);
          expect(q.examTrack).toBe(EXPECTED_TRACK[topicId]);
          expect(q.relatedLabId).toBe(EXPECTED_LAB[topicId]);
          expect(q.hintsTh.length).toBeGreaterThanOrEqual(2);
          expect(q.stemTh.length).toBeGreaterThan(10);
          expect(q.workedSolutionSummaryTh.length).toBeGreaterThan(10);

          const markSum = q.markScheme.reduce((sum, step) => sum + step.marks, 0);
          expect(markSum).toBe(q.points);

          distinctStems.add(q.stemTh);

          // 3. Strict KaTeX & clean plain-text (zero literal Markdown backticks) verification
          const ctx = `${topicId}/${difficulty}/seed=${seed}`;
          const assertNoBackticks = (text: string, field: string): void => {
            expect(text, `${ctx}.${field}: must not contain literal Markdown backticks`).not.toContain('`');
          };
          assertStrictRichMath(q.stemTh, `${ctx}.stemTh`);
          assertNoBackticks(q.stemTh, 'stemTh');
          assertStrictRichMath(q.workedSolutionSummaryTh, `${ctx}.workedSolutionSummaryTh`);
          assertNoBackticks(q.workedSolutionSummaryTh, 'workedSolutionSummaryTh');
          if (q.examinerTipTh) {
            assertStrictRichMath(q.examinerTipTh, `${ctx}.examinerTipTh`);
            assertNoBackticks(q.examinerTipTh, 'examinerTipTh');
          }
          q.hintsTh.forEach((h, i) => {
            assertStrictRichMath(h, `${ctx}.hintsTh[${i}]`);
            assertNoBackticks(h, `hintsTh[${i}]`);
          });
          q.markScheme.forEach((m, i) => {
            assertStrictRichMath(m.criterionTh, `${ctx}.markScheme[${i}].criterionTh`);
            assertNoBackticks(m.criterionTh, `markScheme[${i}].criterionTh`);
            if (m.mathLatex) {
              assertStrictLatex(m.mathLatex, `${ctx}.markScheme[${i}].mathLatex`);
            }
          });

          // 4. Question type & live grader round-trip verification
          if (q.type === 'mcq5') {
            expect(q.points).toBe(3);
            expect(q.options).toBeDefined();
            expect(q.options).toHaveLength(5);
            expect(q.options!.map((o) => o.id)).toEqual(['1', '2', '3', '4', '5']);

            const uniqueContents = new Set(q.options!.map((o) => o.content.replace(/\s+/g, '')));
            expect(uniqueContents.size).toBe(5);

            for (const opt of q.options!) {
              assertStrictRichMath(opt.content, `${ctx}.opt[${opt.id}]`);
              if (opt.distractorNoteTh) {
                assertStrictRichMath(opt.distractorNoteTh, `${ctx}.opt[${opt.id}].note`);
              }
            }

            const rightGrade = gradeMcqAnswer(q.correctOptionId!, q);
            expect(rightGrade.status).toBe('correct');
            expect(rightGrade.isCorrect).toBe(true);

            for (const opt of q.options!) {
              if (opt.id !== q.correctOptionId) {
                const wrongGrade = gradeMcqAnswer(opt.id, q);
                expect(wrongGrade.status).toBe('wrong');
                expect(wrongGrade.isCorrect).toBe(false);
              }
            }
          } else {
            expect(q.points).toBe(5);
            expect(q.numericSpec).toBeDefined();
            const spec = q.numericSpec!;
            assertStrictLatex(spec.canonicalLatex, `${ctx}.canonicalLatex`);

            if (spec.gradingMode === 'omr_numeric') {
              expect(spec.nonNegativeOnly).toBe(true);
              expect(spec.omrPreview).toBe(true);
              expect(spec.expectedValue).toBeGreaterThanOrEqual(0);
              expect(spec.expectedValue).toBeLessThanOrEqual(9999.99);
              expect(
                Math.abs(spec.expectedValue * 100 - Math.round(spec.expectedValue * 100)),
              ).toBeLessThan(1e-9);

              const omrStr = formatOmrSixDigit(spec.expectedValue);
              expect(omrStr).not.toBeNull();
              expect(gradeNumericAnswer(String(spec.expectedValue), spec).status).toBe('correct');
              expect(gradeNumericAnswer(omrStr!, spec).status).toBe('correct');
            } else if (spec.gradingMode === 'exact_rational') {
              const fracToken = spec.canonicalDisplayTh.split(' ')[0]!;
              expect(gradeNumericAnswer(fracToken, spec).status).toBe('correct');
              expect(gradeNumericAnswer(String(spec.expectedValue), spec).status).toBe('correct');
              if (spec.requireReducedFraction && fracToken.includes('/')) {
                const [nStr, dStr] = fracToken.split('/');
                const unreduced = `${Number(nStr) * 2}/${Number(dStr) * 2}`;
                expect(gradeNumericAnswer(unreduced, spec).errorCode).toBe('NOT_SIMPLIFIED');
              }
            } else if (spec.gradingMode === 'exact_radical_pi') {
              expect(gradeNumericAnswer(spec.canonicalDisplayTh, spec).status).toBe('correct');
              // Decimal approximation MUST be rejected with APPROXIMATION_NOT_EXACT
              const approxRes = gradeNumericAnswer(spec.expectedValue.toFixed(3), spec);
              expect(approxRes.status).toBe('error');
              expect(approxRes.errorCode).toBe('APPROXIMATION_NOT_EXACT');
            }
          }
        }

        // 5. Genuine parametric variety across 25 seeds
        expect(distinctStems.size).toBeGreaterThanOrEqual(5);
      });
    }
  }
});
