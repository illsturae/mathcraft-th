import { describe, expect, it } from 'vitest';
import {
  MIN_ATTEMPTS_FOR_RATING,
  computeAllTopicsMastery,
  computeOverallReadiness,
  computeTopicMastery,
  expandSearchTerms,
  getWeakTopicIds,
  recommendHighRoiTopics,
  searchCurriculum,
} from '../../../src/engine';
import type {
  ConfidenceLevel,
  FormulaCard,
  LabDefinition,
  Question,
  QuestionAttemptRecord,
  QuestionAttemptStatus,
  SearchCorpus,
  SubtopicNote,
  Topic,
  TopicId,
} from '../../../src/types';

function makeQuestion(id: string, topicId: TopicId, stemTh = 'โจทย์ทดสอบ'): Question {
  return {
    id,
    topicId,
    subtopicId: `${topicId}-sub`,
    examTrack: 'both',
    difficulty: 'easy',
    type: 'mcq5',
    points: 3,
    stemTh,
    options: [
      { id: '1', content: '1' },
      { id: '2', content: '2' },
      { id: '3', content: '3' },
      { id: '4', content: '4' },
      { id: '5', content: '5' },
    ],
    correctOptionId: '1',
    hintsTh: ['hint'],
    markScheme: [{ marks: 3, criterionTh: 'ok' }],
    workedSolutionSummaryTh: 'summary',
  };
}

function makeAttempt(
  questionId: string,
  lastStatus: QuestionAttemptStatus,
  confidence?: ConfidenceLevel,
): QuestionAttemptRecord {
  const rec: QuestionAttemptRecord = {
    questionId,
    attempts: lastStatus === 'revealed_only' ? 0 : 1,
    correctCount: lastStatus === 'correct' ? 1 : 0,
    lastStatus,
    lastAnswerRaw: '1',
    hintsUsedLast: 0,
    bookmarked: false,
    updatedAt: '2026-12-13T10:00:00.000Z',
  };
  if (confidence !== undefined) rec.confidence = confidence;
  return rec;
}

describe('masteryCalc (F06)', () => {
  const setsQuestions = [1, 2, 3, 4, 5, 6].map((n) => makeQuestion(`q-sets-${n}`, 'sets'));

  it('enforces minimum sample guard (< 3 scored attempts -> unrated) and excludes revealed_only honestly', () => {
    const empty = computeTopicMastery('sets', setsQuestions, {});
    expect(empty).toEqual({
      topicId: 'sets',
      status: 'unrated',
      totalQuestions: 6,
      attemptedCount: 0,
      correctCount: 0,
      wrongCount: 0,
      revealedOnlyCount: 0,
      accuracyPct: 0,
      confidenceScorePct: null,
      weightedScorePct: null,
      hasOverconfidenceFlag: false,
      statusLabelTh: 'กำลังเก็บข้อมูล',
      remainingForRating: MIN_ATTEMPTS_FOR_RATING,
    });

    // 2 scored correct + 4 revealed_only MUST stay unrated and NOT inflate accuracy/attempts
    const attempts: Record<string, QuestionAttemptRecord> = {
      'q-sets-1': makeAttempt('q-sets-1', 'correct', 'high'),
      'q-sets-2': makeAttempt('q-sets-2', 'correct', 'high'),
      'q-sets-3': makeAttempt('q-sets-3', 'revealed_only', 'high'),
      'q-sets-4': makeAttempt('q-sets-4', 'revealed_only'),
      'q-sets-5': makeAttempt('q-sets-5', 'revealed_only'),
      'q-sets-6': makeAttempt('q-sets-6', 'revealed_only'),
    };
    const res = computeTopicMastery('sets', setsQuestions, attempts);
    expect(res.status).toBe('unrated');
    expect(res.attemptedCount).toBe(2);
    expect(res.correctCount).toBe(2);
    expect(res.wrongCount).toBe(0);
    expect(res.revealedOnlyCount).toBe(4);
    expect(res.accuracyPct).toBe(100);
    expect(res.weightedScorePct).toBeNull();
    expect(res.remainingForRating).toBe(1);
    expect(res.statusLabelTh).toBe('กำลังเก็บข้อมูล');
  });

  it('verifies exact Traffic-Light thresholds (75 -> green, 50..74.9 -> amber, < 50 -> red) and confidence weights', () => {
    // Exact 75.0%: 3 correct, 1 wrong, unset confidence -> (300 / 4) = 75 -> green
    const greenExact = computeTopicMastery('sets', setsQuestions, {
      'q-sets-1': makeAttempt('q-sets-1', 'correct'),
      'q-sets-2': makeAttempt('q-sets-2', 'correct'),
      'q-sets-3': makeAttempt('q-sets-3', 'correct'),
      'q-sets-4': makeAttempt('q-sets-4', 'wrong'),
    });
    expect(greenExact.status).toBe('green');
    expect(greenExact.weightedScorePct).toBe(75);
    expect(greenExact.confidenceScorePct).toBeNull();
    expect(greenExact.statusLabelTh).toBe('แข็งแกร่ง');

    // Just below 75%: 3 correct(low=76), 1 wrong(medium=18) -> (228+18)/4 = 61.5 -> amber
    // Even closer: 2 correct(high=100), 1 correct(medium=88), 1 wrong(low=6) -> 294/4 = 73.5 -> amber
    const amber735 = computeTopicMastery('sets', setsQuestions, {
      'q-sets-1': makeAttempt('q-sets-1', 'correct', 'high'),
      'q-sets-2': makeAttempt('q-sets-2', 'correct', 'high'),
      'q-sets-3': makeAttempt('q-sets-3', 'correct', 'medium'),
      'q-sets-4': makeAttempt('q-sets-4', 'wrong', 'low'),
    });
    expect(amber735.status).toBe('amber');
    expect(amber735.weightedScorePct).toBe(73.5);
    expect(amber735.statusLabelTh).toBe('กำลังพัฒนา');

    // Exact 50.0%: 2 correct, 2 wrong, unset confidence -> 50 -> amber
    const amberExact50 = computeTopicMastery('sets', setsQuestions, {
      'q-sets-1': makeAttempt('q-sets-1', 'correct'),
      'q-sets-2': makeAttempt('q-sets-2', 'correct'),
      'q-sets-3': makeAttempt('q-sets-3', 'wrong'),
      'q-sets-4': makeAttempt('q-sets-4', 'wrong'),
    });
    expect(amberExact50.status).toBe('amber');
    expect(amberExact50.weightedScorePct).toBe(50);

    // Below 50%: 1 correct(medium=88), 2 wrong(low=6) -> 100/3 = 33.3 -> red
    const redLow = computeTopicMastery('sets', setsQuestions, {
      'q-sets-1': makeAttempt('q-sets-1', 'correct', 'medium'),
      'q-sets-2': makeAttempt('q-sets-2', 'wrong', 'low'),
      'q-sets-3': makeAttempt('q-sets-3', 'wrong', 'low'),
    });
    expect(redLow.status).toBe('red');
    expect(redLow.weightedScorePct).toBe(33.3);
    expect(redLow.statusLabelTh).toBe('ควรทบทวนเร่งด่วน');
    expect(redLow.hasOverconfidenceFlag).toBe(false);

    // Boundary display consistency: 17*88 + 2*30 + 18 + 0 = 1574 / 21 = 74.952% -> strictly < 75% (amber), clamped to 74.9
    const q21 = Array.from({ length: 21 }, (_, i) => makeQuestion(`q-b-${i}`, 'sets'));
    const att21: Record<string, QuestionAttemptRecord> = {};
    for (let i = 0; i < 17; i += 1) att21[`q-b-${i}`] = makeAttempt(`q-b-${i}`, 'correct', 'medium');
    att21['q-b-17'] = makeAttempt('q-b-17', 'wrong', 'high');
    att21['q-b-18'] = makeAttempt('q-b-18', 'wrong', 'high');
    att21['q-b-19'] = makeAttempt('q-b-19', 'wrong', 'medium');
    att21['q-b-20'] = makeAttempt('q-b-20', 'wrong');
    const clampedAmber = computeTopicMastery('sets', q21, att21);
    expect(clampedAmber.status).toBe('amber');
    expect(clampedAmber.weightedScorePct).toBe(74.9);
  });

  it('flags overconfidence accurately and stays safe against prototype property IDs & duplicates', () => {
    const overconfident = computeTopicMastery('sets', setsQuestions, {
      'q-sets-1': makeAttempt('q-sets-1', 'wrong', 'high'),
      'q-sets-2': makeAttempt('q-sets-2', 'correct', 'high'),
      'q-sets-3': makeAttempt('q-sets-3', 'correct', 'high'),
    });
    expect(overconfident.hasOverconfidenceFlag).toBe(true);

    const safeProtoQuestions = [
      makeQuestion('toString', 'sets'),
      makeQuestion('constructor', 'sets'),
      makeQuestion('toString', 'sets'), // duplicate must be deduplicated
    ];
    const safeRes = computeTopicMastery('sets', safeProtoQuestions, {});
    expect(safeRes.totalQuestions).toBe(2);
    expect(safeRes.attemptedCount).toBe(0);
  });

  it('computes overall readiness, high-ROI recommendations, and weak topic IDs', () => {
    const topics: Topic[] = [
      {
        id: 'sets',
        strandId: 'number-algebra',
        order: 1,
        titleTh: 'เซต',
        titleEn: 'Sets',
        gradeLevel: 'ม.4',
        examTrack: 'both',
        aLevelWeightText: '2 ข้อ',
        aLevelAvgQuestions: 2,
        isHighRoi: true,
        descriptionTh: '',
        subtopicIds: ['sets-1'],
      },
      {
        id: 'calculus',
        strandId: 'calculus',
        order: 6,
        titleTh: 'แคลคูลัส',
        titleEn: 'Calculus',
        gradeLevel: 'ม.6',
        examTrack: 'math1',
        aLevelWeightText: '3 ข้อ',
        aLevelAvgQuestions: 3,
        isHighRoi: false,
        descriptionTh: '',
        subtopicIds: ['calc-1'],
      },
      {
        id: 'statistics',
        strandId: 'statistics-probability',
        order: 5,
        titleTh: 'สถิติ',
        titleEn: 'Statistics',
        gradeLevel: 'ม.6',
        examTrack: 'both',
        aLevelWeightText: '3 ข้อ',
        aLevelAvgQuestions: 3,
        isHighRoi: true,
        descriptionTh: '',
        subtopicIds: ['stats-1'],
      },
      {
        id: 'conics',
        strandId: 'geometry-measurement',
        order: 4,
        titleTh: 'ภาคตัดกรวย',
        titleEn: 'Conics',
        gradeLevel: 'ม.4',
        examTrack: 'math1',
        aLevelWeightText: '2 ข้อ',
        aLevelAvgQuestions: 2,
        isHighRoi: false,
        descriptionTh: '',
        subtopicIds: ['conics-1'],
      },
    ];

    const questions = [
      ...['sets', 'calculus', 'statistics', 'conics'].flatMap((tid) =>
        [1, 2, 3, 4].map((n) => makeQuestion(`q-${tid}-${n}`, tid as TopicId)),
      ),
    ];

    const attempts: Record<string, QuestionAttemptRecord> = {
      // sets -> green (100%)
      'q-sets-1': makeAttempt('q-sets-1', 'correct', 'high'),
      'q-sets-2': makeAttempt('q-sets-2', 'correct', 'high'),
      'q-sets-3': makeAttempt('q-sets-3', 'correct', 'high'),
      // calculus -> red (0%)
      'q-calculus-1': makeAttempt('q-calculus-1', 'wrong', 'low'),
      'q-calculus-2': makeAttempt('q-calculus-2', 'wrong', 'low'),
      'q-calculus-3': makeAttempt('q-calculus-3', 'wrong', 'low'),
      // conics -> amber (50%)
      'q-conics-1': makeAttempt('q-conics-1', 'correct'),
      'q-conics-2': makeAttempt('q-conics-2', 'correct'),
      'q-conics-3': makeAttempt('q-conics-3', 'wrong'),
      'q-conics-4': makeAttempt('q-conics-4', 'wrong'),
      // statistics -> unrated (high ROI)
    };

    const summaries = computeAllTopicsMastery(
      ['sets', 'calculus', 'statistics', 'conics'],
      questions,
      attempts,
    );
    const readiness = computeOverallReadiness(summaries);
    expect(readiness.ratedTopicCount).toBe(3);
    expect(readiness.countsByStatus).toEqual({ green: 1, amber: 1, red: 1, unrated: 1 });
    expect(readiness.readinessStatus).toBe('amber');

    const weak = getWeakTopicIds(summaries);
    expect(weak).toEqual(['calculus', 'conics']);

    const recs = recommendHighRoiTopics(topics, summaries);
    // Order: red (calculus) -> amber (conics) -> unrated high-ROI (statistics) -> green (sets)
    expect(recs.map((r) => r.topicId)).toEqual(['calculus', 'conics', 'statistics', 'sets']);
    expect(recs[0]!.actionKind).toBe('remediate');
    expect(recs[1]!.actionKind).toBe('strengthen');
    expect(recs[2]!.actionKind).toBe('start_high_roi');
    expect(recs[3]!.actionKind).toBe('maintain');

    expect(recommendHighRoiTopics(topics, summaries, 2)).toHaveLength(2);
    expect(recommendHighRoiTopics(topics, summaries, 0)).toEqual([]);
  });
});

describe('searchEngine (F06)', () => {
  const sampleTopics: Topic[] = [
    {
      id: 'calculus',
      strandId: 'calculus',
      order: 6,
      titleTh: 'แคลคูลัสเบื้องต้น',
      titleEn: 'Introductory Calculus',
      gradeLevel: 'ม.6',
      examTrack: 'math1',
      aLevelWeightText: '2–3 ข้อ',
      descriptionTh: 'ลิมิต ความต่อเนื่อง การประยุกต์อนุพันธ์ของฟังก์ชัน และปริพันธ์จำกัดเขต',
      subtopicIds: ['derivatives-tangent'],
    },
    {
      id: 'functions-quadratic',
      strandId: 'number-algebra',
      order: 2,
      titleTh: 'ความสัมพันธ์และฟังก์ชันกำลังสอง',
      titleEn: 'Quadratic Functions & Horizontal Size',
      gradeLevel: 'ม.4',
      examTrack: 'both',
      aLevelWeightText: '2 ข้อ',
      descriptionTh: 'พาราโบลา จุดยอด และ distance formula standard',
      subtopicIds: ['quadratic-vertex-form'],
    },
  ];

  const sampleNotes: SubtopicNote[] = [
    {
      id: 'derivatives-tangent',
      topicId: 'calculus',
      order: 1,
      titleTh: 'อนุพันธ์และความชันเส้นสัมผัส',
      titleEn: 'Derivatives and Tangent Slope',
      readTimeMin: 8,
      examTrack: 'math1',
      learningObjectivesTh: ['เข้าใจการประยุกต์อนุพันธ์ของฟังก์ชัน'],
      sections: [
        {
          id: 'sec-1',
          headingTh: 'นิยามอนุพันธ์',
          blocks: [{ type: 'paragraph', content: 'การหาอนุพันธ์ $f\'(x)$ และความชันเส้นสัมผัส' }],
        },
      ],
      workedExamples: [],
      conceptChecks: [],
      formulaCards: [],
      keywords: ['อนุพันธ์', 'ความชัน'],
    },
    {
      id: 'hyperbola-asymptote',
      topicId: 'conics',
      order: 2,
      titleTh: 'ไฮเพอร์โบลาและเส้นกำกับ',
      titleEn: 'Hyperbola and Asymptotes',
      readTimeMin: 9,
      examTrack: 'math1',
      learningObjectivesTh: ['หาสมการเส้นกำกับของไฮเพอร์โบลาได้'],
      sections: [],
      workedExamples: [],
      conceptChecks: [],
      formulaCards: [],
    },
    {
      id: 'normal-z-note',
      topicId: 'statistics',
      order: 3,
      titleTh: 'ค่ามาตรฐานและการแจกแจงปกติมาตรฐาน',
      titleEn: 'Standard Normal Z-Score',
      readTimeMin: 10,
      examTrack: 'both',
      learningObjectivesTh: ['คำนวณค่า z จากสูตร $z = (x - \\mu)/\\sigma$'],
      sections: [],
      workedExamples: [],
      conceptChecks: [],
      formulaCards: [],
    },
    {
      id: 'trapezoid-size-note',
      topicId: 'conics',
      order: 3,
      titleTh: 'ระยะห่างมาตรฐานและรูปสี่เหลี่ยมคางหมู',
      titleEn: 'Standard Distance and Trapezoid Horizontal Size',
      readTimeMin: 5,
      examTrack: 'math1',
      learningObjectivesTh: ['distance formula standard constant trapezoid horizontal size'],
      sections: [],
      workedExamples: [],
      conceptChecks: [],
      formulaCards: [],
    },
  ];

  const sampleFormulas: FormulaCard[] = [
    {
      id: 'f-tan-1',
      topicId: 'trig',
      subtopicId: 'unit-circle-trig',
      titleTh: 'อัตราส่วนตรีโกณมิติ tan',
      latex: '\\tan\\theta = \\frac{\\sin\\theta}{\\cos\\theta}',
      variablesTh: ['ค่า tan ของมุม'],
    },
    {
      id: 'f-int-1',
      topicId: 'calculus',
      subtopicId: 'definite-integrals-area',
      titleTh: 'ปริพันธ์จำกัดเขต',
      latex: '\\int_a^b f(x)\\,dx = F(b) - F(a)',
      variablesTh: ['ปฏิยานุพันธ์ F(x)'],
    },
  ];

  const sampleLabs: LabDefinition[] = [
    {
      id: 'lab-sets',
      slug: 'sets',
      topicId: 'sets',
      examTrack: 'both',
      gradeLevel: 'ม.4',
      titleTh: 'แล็บแผนภาพเวนน์และเซต',
      titleEn: 'Venn Diagram & Set Operations Lab',
      shortDescriptionTh: 'สำรวจเซต 2 วงและ 3 วง พร้อมกฎเดอมอร์แกน',
      highlightsTh: ['ตรวจสอบ $n(A \\cup B)$'],
      presets: [{ id: 'p1', labelTh: 'TCAS68 ข้อ 29' }],
    },
  ];

  const sampleQuestions: Question[] = [
    makeQuestion('q-sets-venn-1', 'sets', 'กำหนดแผนภาพเวนน์ $n(A \\cup B)$ และกฎเดอมอร์แกน'),
  ];

  const corpus: SearchCorpus = {
    topics: sampleTopics,
    notes: sampleNotes,
    formulas: sampleFormulas,
    labs: sampleLabs,
    questions: sampleQuestions,
  };

  it('returns empty results for blank queries and safely handles regex metacharacters without throwing', () => {
    expect(searchCurriculum('', corpus)).toEqual([]);
    expect(searchCurriculum('   \t\n  ', corpus)).toEqual([]);

    for (const tricky of ['n(A ∪ B)', "f'(x)", 'x^2 + [1, 2)', '\\log', 'a*b?+()']) {
      expect(() => searchCurriculum(tricky, corpus)).not.toThrow();
    }
  });

  it('supports unspaced Thai substrings and bidirectional Thai/English/colloquial synonyms', () => {
    // Colloquial 'ดิฟ' -> matches 'อนุพันธ์' note & calculus topic
    const diffResults = searchCurriculum('ดิฟ', corpus);
    expect(diffResults.some((r) => r.id === 'derivatives-tangent')).toBe(true);

    // Unspaced Thai substring 'อนุพันธ์' inside 'การประยุกต์อนุพันธ์ของฟังก์ชัน'
    const unspaced = searchCurriculum('อนุพันธ์', corpus);
    expect(unspaced.some((r) => r.id === 'derivatives-tangent')).toBe(true);
    expect(unspaced.some((r) => r.id === 'calculus')).toBe(true);
    // Exact title hit on 'derivatives-tangent' outranks body-only hit on 'calculus'
    expect(unspaced[0]!.id).toBe('derivatives-tangent');

    // English 'asymptote' <-> Thai 'เส้นกำกับ'
    expect(searchCurriculum('asymptote', corpus).some((r) => r.id === 'hyperbola-asymptote')).toBe(true);
    expect(searchCurriculum('เส้นกำกับ', corpus).some((r) => r.id === 'hyperbola-asymptote')).toBe(true);

    // 'venn' <-> 'เวนน์'
    expect(searchCurriculum('venn', corpus).some((r) => r.id === 'lab-sets')).toBe(true);
    expect(searchCurriculum('เวนน์', corpus).some((r) => r.id === 'q-sets-venn-1')).toBe(true);

    // 'อินทิเกรต' <-> 'ปริพันธ์'
    expect(searchCurriculum('อินทิเกรต', corpus).some((r) => r.id === 'f-int-1')).toBe(true);

    // Unspaced Thai compound 'ดิฟพหุนาม' expands via embedded 'ดิฟ'
    const expanded = expandSearchTerms('ดิฟพหุนาม');
    expect(expanded.synonymTerms).toContain('อนุพันธ์');
    expect(expanded.synonymTerms).toContain('derivative');
  });

  it('protects short ASCII tokens (z, tan) from false substring matches in unrelated English words', () => {
    const zResults = searchCurriculum('z', corpus);
    expect(zResults.some((r) => r.id === 'normal-z-note')).toBe(true);
    // Must NOT match 'trapezoid', 'horizontal', 'size', or 'quadratic'
    expect(zResults.some((r) => r.id === 'trapezoid-size-note')).toBe(false);
    expect(zResults.some((r) => r.id === 'functions-quadratic')).toBe(false);

    // Thai 'แทนเจนต์' expands to synonym 'tan' -> matches f-tan-1, NOT 'distance' or 'standard'
    const tanResults = searchCurriculum('แทนเจนต์', corpus);
    expect(tanResults.some((r) => r.id === 'f-tan-1')).toBe(true);
    expect(tanResults.some((r) => r.id === 'trapezoid-size-note')).toBe(false);
    expect(tanResults.some((r) => r.id === 'functions-quadratic')).toBe(false);
  });

  it('emits HashRouter-relative routes starting with / (never #/) for every result kind', () => {
    const allResults = [
      ...searchCurriculum('อนุพันธ์', corpus),
      ...searchCurriculum('venn', corpus),
      ...searchCurriculum('อินทิเกรต', corpus),
    ];
    expect(allResults.length).toBeGreaterThan(0);

    for (const r of allResults) {
      expect(r.route.startsWith('/')).toBe(true);
      expect(r.route.startsWith('#/')).toBe(false);
      expect(r.snippetTh.length).toBeGreaterThan(0);
    }

    const labHit = searchCurriculum('venn', corpus).find((r) => r.kind === 'lab');
    expect(labHit?.route).toBe('/labs/lab-sets');
    const noteHit = searchCurriculum('เส้นกำกับ', corpus).find((r) => r.kind === 'note');
    expect(noteHit?.route).toBe('/notes/conics/hyperbola-asymptote');
    const formulaHit = searchCurriculum('อินทิเกรต', corpus).find((r) => r.kind === 'formula');
    expect(formulaHit?.route).toBe('/formulas?topic=calculus');
    const questionHit = searchCurriculum('เดอมอร์แกน', corpus).find((r) => r.kind === 'question');
    expect(questionHit?.route).toBe('/practice?topic=sets&subtopic=sets-sub');
  });

  it('enforces multi-word/hyphenated ASCII boundaries, inverse matrix synonym, Thai SARA AM, and spoiler-free snippets (C1-3)', () => {
    const trapCorpus: SearchCorpus = {
      topics: [],
      notes: [
        {
          id: 'trap-quiz-score',
          topicId: 'statistics',
          order: 1,
          titleTh: 'ระบบติดตามคะแนนสอบย่อย',
          titleEn: 'Classroom Quiz Score and Quiz-Score Tracker',
          readTimeMin: 5,
          examTrack: 'both',
          learningObjectivesTh: ['Evaluate classroom quiz score averages'],
          sections: [],
          workedExamples: [],
          conceptChecks: [],
          formulaCards: [],
        },
        {
          id: 'trap-multiword-boundary',
          topicId: 'sets',
          order: 2,
          titleTh: 'บทความทดสอบขอบเขตคำ',
          titleEn: 'Inbox Plotter Code Morgan Superpower Setup',
          readTimeMin: 5,
          examTrack: 'both',
          learningObjectivesTh: ['inbox plotter and code morgan with superpower setup'],
          sections: [],
          workedExamples: [],
          conceptChecks: [],
          formulaCards: [],
        },
        {
          id: 'calc-sara-am',
          topicId: 'calculus',
          order: 3,
          titleTh: 'คำนวณความชันและปริมาณน้ำ',
          titleEn: 'Derivatives and Tangent Slope',
          readTimeMin: 6,
          examTrack: 'math1',
          learningObjectivesTh: ['คำนวณความชันเส้นสัมผัสและอัตราการเปลี่ยนแปลงของน้ำ'],
          sections: [],
          workedExamples: [],
          conceptChecks: [],
          formulaCards: [],
        },
        {
          id: 'matrix-inv-note',
          topicId: 'functions-quadratic',
          order: 4,
          titleTh: 'เมทริกซ์ผกผันและการแก้ระบบสมการ',
          titleEn: 'Inverse Matrix Formula',
          readTimeMin: 7,
          examTrack: 'math1',
          learningObjectivesTh: ['หาเมทริกซ์ผกผันขนาด 2x2'],
          sections: [],
          workedExamples: [],
          conceptChecks: [],
          formulaCards: [],
        },
      ],
      formulas: [],
      labs: [],
      questions: [
        {
          ...makeQuestion('q-spoiler-check', 'calculus', 'จงหาค่า $f\'(2)$ ของพหุนาม'),
          workedSolutionSummaryTh: 'คำตอบลับพิเศษ secretmarker คือ 42',
        },
      ],
    };

    // Multi-word/hyphenated ASCII synonym boundary protection
    expect(searchCurriculum('z', trapCorpus)).toEqual([]);
    expect(searchCurriculum('ค่ามาตรฐาน', trapCorpus)).toEqual([]);
    expect(searchCurriculum('box plot', trapCorpus)).toEqual([]);
    expect(searchCurriculum('แผนภาพกล่อง', trapCorpus)).toEqual([]);
    expect(searchCurriculum('de morgan', trapCorpus)).toEqual([]);
    expect(searchCurriculum('เดอมอร์แกน', trapCorpus)).toEqual([]);
    expect(searchCurriculum('power set', trapCorpus)).toEqual([]);
    expect(searchCurriculum('เพาเวอร์เซต', trapCorpus)).toEqual([]);

    // Direct ASCII prefix matching STILL works ('deriv' -> 'Derivatives')
    expect(searchCurriculum('deriv', trapCorpus).map((r) => r.id)).toContain('calc-sara-am');

    // Survey 1 §7.2 inverse matrix synonym group
    expect(expandSearchTerms('เมทริกซ์ผกผัน').synonymTerms).toContain('inverse matrix');
    expect(expandSearchTerms('inverse matrix').synonymTerms).toContain('เมทริกซ์ผกผัน');
    expect(searchCurriculum('เมทริกซ์ผกผัน', trapCorpus).map((r) => r.id)).toContain('matrix-inv-note');
    expect(searchCurriculum('inverse matrix', trapCorpus).map((r) => r.id)).toContain('matrix-inv-note');

    // Thai SARA AM compatibility decomposition normalization (\u0E4D\u0E32 and tone-mark variants -> \u0E33)
    expect(searchCurriculum('ค\u0E4D\u0E32นวณความชัน', trapCorpus).map((r) => r.id)).toContain(
      'calc-sara-am',
    );
    expect(searchCurriculum('น\u0E49\u0E4D\u0E32', trapCorpus).map((r) => r.id)).toContain(
      'calc-sara-am',
    );
    expect(searchCurriculum('น\u0E4D\u0E49\u0E32', trapCorpus).map((r) => r.id)).toContain(
      'calc-sara-am',
    );

    // Question snippet spoiler hygiene: matching workedSolutionSummaryTh displays stemTh, not solution
    const qHits = searchCurriculum('secretmarker', trapCorpus);
    expect(qHits).toHaveLength(1);
    expect(qHits[0]!.snippetTh).not.toContain('secretmarker');
    expect(qHits[0]!.snippetTh).toContain('จงหาค่า');
  });
});
