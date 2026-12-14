import type { Question, TopicId } from '../../types';
import { ALL_QUESTIONS, matchesExamTrack } from '../../data/curriculum';

export interface MockPresetDefinition {
  id: 'math1-full' | 'math2-core' | 'mini-mock' | 'custom';
  titleTh: string;
  subtitleTh: string;
  descriptionTh: string;
  mcqCount: number;
  numericCount: number;
  durationSec: number;
  maxScore: number;
}

export const MOCK_PRESETS: readonly MockPresetDefinition[] = [
  {
    id: 'math1-full',
    titleTh: 'A-Level คณิต 1 เต็มรูปแบบ (รหัส 61)',
    subtitleTh: '30 ข้อ · 90 นาที · 100 คะแนน',
    descriptionTh:
      'โครงสร้างเสมือนข้อสอบจริง MyTCAS: ปรนัย 5 ตัวเลือก 25 ข้อ (×3 คะแนน) + ระบายตัวเลข OMR 5 ข้อ (×5 คะแนน) ครบทุกสาระ',
    mcqCount: 25,
    numericCount: 5,
    durationSec: 90 * 60,
    maxScore: 100,
  },
  {
    id: 'math2-core',
    titleTh: 'A-Level คณิต 2 ชุดแกนหลัก (รหัส 62)',
    subtitleTh: '15 ข้อ · 45 นาที · 55 คะแนน',
    descriptionTh:
      'คัดเฉพาะ 3 บทหลักในหลักสูตรคณิตศาสตร์ประยุกต์ 2 (เซต ฟังก์ชันกำลังสอง และสถิติ) ครบทั้งปรนัย 5 ตัวเลือกและระบายตัวเลข OMR',
    mcqCount: 10,
    numericCount: 5,
    durationSec: 45 * 60,
    maxScore: 55,
  },
  {
    id: 'mini-mock',
    titleTh: 'Mini-Mock สอบย่อยจับเวลา',
    subtitleTh: '10 ข้อ · 30 นาที · 34 คะแนน',
    descriptionTh:
      'ชุดจำลองสอบกระชับสำหรับฝึกบริหารเวลา: ปรนัย 8 ข้อ (×3 คะแนน) + ระบายตัวเลข OMR 2 ข้อ (×5 คะแนน)',
    mcqCount: 8,
    numericCount: 2,
    durationSec: 30 * 60,
    maxScore: 34,
  },
  {
    id: 'custom',
    titleTh: 'จำลองสอบกำหนดเอง (Custom Mock)',
    subtitleTh: 'กำหนดจำนวนข้อและเวลาเอง',
    descriptionTh: 'เลือกจำนวนข้อและเวลาสอบที่ต้องการ เพื่อฝึกสปีดเทสต์หรือซ้อมสอบก่อนวันจริง',
    mcqCount: 8,
    numericCount: 2,
    durationSec: 25 * 60,
    maxScore: 34,
  },
] as const;

function pickBalancedByTopic(pool: readonly Question[], count: number): Question[] {
  const topics = Array.from(new Set(pool.map((q) => q.topicId)));
  const buckets = new Map<TopicId, Question[]>();
  for (const tid of topics) {
    buckets.set(
      tid,
      pool.filter((q) => q.topicId === tid),
    );
  }

  const chosen: Question[] = [];
  let round = 0;
  while (chosen.length < count) {
    let added = false;
    for (const tid of topics) {
      const list = buckets.get(tid) ?? [];
      if (round < list.length && chosen.length < count) {
        chosen.push(list[round]);
        added = true;
      }
    }
    if (!added) break;
    round += 1;
  }
  return chosen;
}

/** Assembles zero-duplicate question IDs matching a Mock Exam preset blueprint. */
export function assembleMockQuestions(
  presetId: MockPresetDefinition['id'],
  customCount = 10,
): Question[] {
  if (presetId === 'math2-core') {
    const math2Pool = ALL_QUESTIONS.filter((q) => matchesExamTrack(q.examTrack, 'a-level-math2'));
    const mcqs = pickBalancedByTopic(
      math2Pool.filter((q) => q.type === 'mcq5'),
      10,
    );
    const nums = pickBalancedByTopic(
      math2Pool.filter((q) => q.type === 'numeric_fill'),
      5,
    );
    return [...mcqs, ...nums];
  }

  if (presetId === 'math1-full') {
    const mcqs = pickBalancedByTopic(
      ALL_QUESTIONS.filter((q) => q.type === 'mcq5'),
      25,
    );
    const nums = pickBalancedByTopic(
      ALL_QUESTIONS.filter((q) => q.type === 'numeric_fill'),
      5,
    );
    return [...mcqs, ...nums];
  }

  if (presetId === 'mini-mock') {
    const mcqs = pickBalancedByTopic(
      ALL_QUESTIONS.filter((q) => q.type === 'mcq5'),
      8,
    );
    const nums = pickBalancedByTopic(
      ALL_QUESTIONS.filter((q) => q.type === 'numeric_fill'),
      2,
    );
    return [...mcqs, ...nums];
  }

  // Custom: ~80% MCQ + ~20% Numeric (at least 1 numeric if total >= 5)
  const clampedTotal = Math.max(5, Math.min(30, Math.round(customCount)));
  const numTarget = Math.min(12, Math.max(1, Math.round(clampedTotal * 0.2)));
  const mcqTarget = clampedTotal - numTarget;
  const mcqs = pickBalancedByTopic(
    ALL_QUESTIONS.filter((q) => q.type === 'mcq5'),
    mcqTarget,
  );
  const nums = pickBalancedByTopic(
    ALL_QUESTIONS.filter((q) => q.type === 'numeric_fill'),
    numTarget,
  );
  return [...mcqs, ...nums];
}

export function formatMockTimer(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
