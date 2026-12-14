import type { ExamTrackFilter, LabId, TopicId } from './curriculum';

/** SaveMyExams-aligned Thai difficulty tiers ('ง่าย' / 'ปานกลาง' / 'ยาก'). */
export type Difficulty = 'easy' | 'medium' | 'hard';

/** Authentic TCAS A-Level Part 1 (5-choice MCQ) and Part 2 (Numeric fill-in). */
export type QuestionType = 'mcq5' | 'numeric_fill';

/** Four grading strategies supported by M2's safe zero-eval math grader. */
export type GradingMode =
  | 'omr_numeric'
  | 'exact_rational'
  | 'exact_radical_pi'
  | 'numeric_tolerance';

/** Valid TCAS A-Level 5-choice MCQ option identifiers. */
export type QuestionOptionId = '1' | '2' | '3' | '4' | '5';

/** Thai compound statement labels ('พิจารณาข้อความ ก. ข. ค.'). */
export type StatementLabel = 'ก.' | 'ข.' | 'ค.';

/** Practice bank status filter values (F18). */
export type QuestionStatusFilter = 'all' | 'unattempted' | 'wrong' | 'bookmarked';

/** Structured specification for grading a `numeric_fill` question or ConceptCheck. */
export interface NumericAnswerSpec {
  gradingMode: GradingMode;
  /** High-precision floating-point reference answer. */
  expectedValue: number;
  /** Canonical answer in LaTeX (e.g. '\\frac{\\sqrt{3}}{2}' or '0000.75'). */
  canonicalLatex: string;
  /** Human-readable Thai display string (e.g. '3/4 หรือ 0.75 (OMR: 0000.75)'). */
  canonicalDisplayTh: string;
  /** Override default mode tolerance (defaults: omr_numeric 0.005, exact_* 1e-9, tolerance 0.01). */
  tolerance?: number;
  /** When true (A-Level OMR items), rejects negative inputs with `NEGATIVE_NOT_ALLOWED`. */
  nonNegativeOnly?: boolean;
  /** When true, renders the interactive 6-column `0000.00` OMR bubble preview/grid. */
  omrPreview?: boolean;
  /** Default false — Anti-Calculator AST validator rejects unsolved arithmetic like `40-27`. */
  allowUnsimplifiedArithmetic?: boolean;
  /** Optional hint/check for reduced fractions in `exact_rational` mode. */
  requireReducedFraction?: boolean;
  /** Optional check requiring rationalized denominator in `exact_radical_pi` mode. */
  requireRationalized?: boolean;
  /** Optional upper bound for OMR range validation (defaults to 9999.99 in `omr_numeric`). */
  maxOmrValue?: number;
}

/** Single point-earning criterion in a SaveMyExams-style Thai Mark Scheme. */
export interface MarkSchemeStep {
  marks: number;
  /** Primary Thai mark-scheme criterion (e.g. 'ตั้งสมการหาค่าวิกฤต $f\'(x) = 0$'). */
  criterionTh: string;
  /** Optional display LaTeX derivation for this criterion. */
  mathLatex?: string;
  /** Optional supplemental Thai prose note expanding on `criterionTh`. */
  explanationTh?: string;
}

/** Single statement in a Thai 3-statement compound MCQ ('พิจารณาข้อความ ก. ข. ค.'). */
export interface QuestionStatement {
  label: StatementLabel;
  /** Statement text supporting inline `$...$` KaTeX. */
  content: string;
}

/** Single choice in a 5-choice TCAS A-Level MCQ. */
export interface QuestionOption {
  id: QuestionOptionId;
  /** Option text supporting inline `$...$` KaTeX. */
  content: string;
  /** Optional distractor explanation ("ทำไมตัวเลือกนี้จึงผิด") shown after grading. */
  distractorNoteTh?: string;
}

/** Curated or generated mathematics practice/exam question. */
export interface Question {
  /** Globally unique stable ID (e.g. 'q-sets-001', 'proc-calc-medium-42'). */
  id: string;
  topicId: TopicId;
  subtopicId: string;
  examTrack: ExamTrackFilter;
  difficulty: Difficulty;
  type: QuestionType;
  /** Points per TCAS A-Level blueprint (3 for MCQ, 5 for Numeric fill-in). */
  points: number;
  /** Question stem supporting `$...$` and `$$...$$` KaTeX. */
  stemTh: string;
  /** Optional Thai ก./ข./ค. proposition list rendered in a tinted editorial box. */
  statementsTh?: QuestionStatement[];
  /** Required when `type === 'mcq5'` (5 options `'1'`..`'5'`). */
  options?: QuestionOption[];
  /** Required when `type === 'mcq5'`. */
  correctOptionId?: QuestionOptionId;
  /** Required when `type === 'numeric_fill'`. */
  numericSpec?: NumericAnswerSpec;
  /** Ordered progressive Hint Ladder (1–3 Thai hints, supporting KaTeX). */
  hintsTh: string[];
  /** Point-by-point Thai mark scheme steps summing to `points`. */
  markScheme: MarkSchemeStep[];
  /** Concise Thai worked-solution summary & final reasoning. */
  workedSolutionSummaryTh: string;
  /** Optional TCAS Examiner Tip / non-calculator shortcut note. */
  examinerTipTh?: string;
  relatedLabId?: LabId;
  /** True for parametrically generated procedural drill questions (M2/M5). */
  isProcedural?: boolean;
  /** Seed used to generate this question when `isProcedural === true`. */
  seed?: number;
}

/** Narrowed interface returned by M2's deterministic procedural question generators. */
export interface ProceduralQuestion extends Question {
  isProcedural: true;
  seed: number;
  /** Stable generator template ID (e.g. 'gen-quadratic-vertex'). */
  generatorId: string;
}

/** Exhaustive typed error codes emitted by normalizer, parser, and grader (M2). */
export type GradeErrorCode =
  | 'EMPTY_INPUT'
  | 'TOO_LONG'
  | 'INVALID_SYNTAX'
  | 'DIV_BY_ZERO'
  | 'DOMAIN_ERROR'
  | 'OVERFLOW'
  | 'NOT_SIMPLIFIED'
  | 'APPROXIMATION_NOT_EXACT'
  | 'NEGATIVE_NOT_ALLOWED'
  | 'OUT_OF_OMR_RANGE';

/** Outcome verdict of grading a student's answer (`error` does NOT penalize attempts). */
export type GradeStatus = 'correct' | 'wrong' | 'error';

/** Unified result returned by `gradeNumericAnswer` and `gradeMcqAnswer`. */
export interface GradeResult {
  status: GradeStatus;
  isCorrect: boolean;
  normalizedInput: string;
  numericValue?: number;
  /** Formatted 6-column TCAS OMR string (e.g. '0000.75') when applicable. */
  omrFormatted?: string;
  errorCode?: GradeErrorCode;
  /** Clear Thai explanation/verdict displayed in `practice-feedback-banner`. */
  feedbackTh: string;
  /** Parsed LaTeX preview echoing how the student's expression was interpreted. */
  previewLatex?: string;
}

/** Result returned by `normalizeMathInput(raw)` in `src/engine/mathNormalizer.ts`. */
export interface NormalizeResult {
  normalized: string;
  errorCode?: GradeErrorCode;
  messageTh?: string;
}

/** Options accepted by `parseAndEvaluateMath(raw, opts)` in `src/engine/mathParser.ts`. */
export interface ParseMathOptions {
  /** Default false — rejects pure rational binary ops (`40-27`, `3*4`). */
  allowUnsimplifiedArithmetic?: boolean;
}

/** Discriminated union returned by `parseAndEvaluateMath`. */
export type ParseMathResult =
  | {
      ok: true;
      value: number;
      latex: string;
      hasIrrational: boolean;
    }
  | {
      ok: false;
      errorCode: GradeErrorCode;
      messageTh: string;
    };
