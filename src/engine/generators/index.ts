import type { Difficulty, ProceduralQuestion, TopicId } from '../../types';
import { generateCalculusQuestion } from './calculus';
import { generateConicsQuestion } from './conics';
import { generateQuadraticQuestion } from './functionsQuadratic';
import { generateSetsQuestion } from './sets';
import { generateStatisticsQuestion } from './statistics';
import { generateTrigQuestion } from './trig';

/** All 6 flagship curriculum topics supported by procedural drill generators. */
export const PROCEDURAL_TOPIC_IDS: readonly TopicId[] = [
  'sets',
  'functions-quadratic',
  'trig',
  'conics',
  'statistics',
  'calculus',
] as const;

/** All 3 SaveMyExams-aligned difficulty tiers supported by procedural drill generators. */
export const PROCEDURAL_DIFFICULTIES: readonly Difficulty[] = [
  'easy',
  'medium',
  'hard',
] as const;

const VALID_DIFFICULTIES = new Set<string>(PROCEDURAL_DIFFICULTIES);

/**
 * Deterministically generates a mathematically verified, IPST 2560 aligned procedural
 * practice question for any flagship `(topicId, difficulty, seed)` combination.
 */
export function generateProceduralQuestion(
  topicId: TopicId,
  difficulty: Difficulty,
  seed: number,
): ProceduralQuestion {
  if (!VALID_DIFFICULTIES.has(difficulty)) {
    throw new RangeError(`Unsupported procedural difficulty: "${String(difficulty)}"`);
  }

  switch (topicId) {
    case 'sets':
      return generateSetsQuestion(difficulty, seed);
    case 'functions-quadratic':
      return generateQuadraticQuestion(difficulty, seed);
    case 'trig':
      return generateTrigQuestion(difficulty, seed);
    case 'conics':
      return generateConicsQuestion(difficulty, seed);
    case 'statistics':
      return generateStatisticsQuestion(difficulty, seed);
    case 'calculus':
      return generateCalculusQuestion(difficulty, seed);
    default: {
      const exhaustiveCheck: never = topicId;
      throw new RangeError(`Unsupported procedural topicId: "${String(exhaustiveCheck)}"`);
    }
  }
}

export {
  generateSetsQuestion,
  generateQuadraticQuestion,
  generateTrigQuestion,
  generateConicsQuestion,
  generateStatisticsQuestion,
  generateCalculusQuestion,
};
