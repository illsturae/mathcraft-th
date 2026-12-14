// F04: Math Input Normalizer, Safe Recursive-Descent Parser & Answer Grader
export { MAX_MATH_INPUT_LENGTH, normalizeMathInput } from './mathNormalizer';
export {
  MAX_PARSE_DEPTH,
  astToLatex,
  parseAndEvaluateMath,
  parseAndEvaluateMathDetailed,
  type DetailedParseMathResult,
  type MathAstNode,
  type RationalFractionInfo,
} from './mathParser';
export {
  formatOmrSixDigit,
  gradeMcqAnswer,
  gradeNumericAnswer,
} from './answerGrader';

// F05: Deterministic Seeded PRNG & Procedural Practice Generators
export { createSeededRng, normalizeSeed, type SeededRng } from './prng';
export {
  PROCEDURAL_DIFFICULTIES,
  PROCEDURAL_TOPIC_IDS,
  generateCalculusQuestion,
  generateConicsQuestion,
  generateProceduralQuestion,
  generateQuadraticQuestion,
  generateSetsQuestion,
  generateStatisticsQuestion,
  generateTrigQuestion,
} from './generators';

// F06: Traffic-Light Mastery Calculator & Bilingual Curriculum Search Engine
export {
  CONFIDENCE_SCORE_PCT,
  MASTERY_STATUS_LABELS_TH,
  MIN_ATTEMPTS_FOR_RATING,
  computeAllTopicsMastery,
  computeOverallReadiness,
  computeTopicMastery,
  getWeakTopicIds,
  recommendHighRoiTopics,
  type OverallReadinessSummary,
  type RecommendationActionKind,
  type RecommendedTopicAction,
} from './masteryCalc';
export {
  BILINGUAL_SYNONYM_GROUPS,
  expandSearchTerms,
  searchCurriculum,
  type ExpandedSearchTerms,
} from './searchEngine';
