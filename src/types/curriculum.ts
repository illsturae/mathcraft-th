import type { LabDefinition } from './interactive';
import type { Difficulty, NumericAnswerSpec, Question } from './practice';

/** Official TCAS A-Level exam track identifiers shipped in MathCraft TH. */
export type ExamTrackId = 'a-level-math1' | 'a-level-math2';

/**
 * Exam track applicability tag on curriculum content entities.
 * Matching rule:
 * - 'a-level-math1' includes 'math1' | 'both'
 * - 'a-level-math2' includes 'math2' | 'both'
 */
export type ExamTrackFilter = 'math1' | 'math2' | 'both';

/** Official MyTCAS / IPST 2560 four-strand taxonomy identifiers. */
export type StrandId =
  | 'number-algebra'
  | 'geometry-measurement'
  | 'statistics-probability'
  | 'calculus';

/** The 6 flagship zero-stub chapter identifiers spanning all 4 official strands. */
export type TopicId =
  | 'sets'
  | 'functions-quadratic'
  | 'trig'
  | 'conics'
  | 'statistics'
  | 'calculus';

/** The 6 flagship interactive SVG mathematical lab identifiers. */
export type LabId =
  | 'lab-quadratic'
  | 'lab-trig'
  | 'lab-calculus'
  | 'lab-sets'
  | 'lab-conics'
  | 'lab-stats';

/** Thai upper-secondary IPST grade level label. */
export type GradeLevel = 'ม.4' | 'ม.5' | 'ม.6';

/** Editorial callout variants aligned with SaveMyExams + IPST 2560 pedagogy. */
export type CalloutVariant = 'examiner-tip' | 'definition' | 'curriculum-note';

/** Full exam syllabus track specification (A-Level คณิต 1 รหัส 61 / คณิต 2 รหัส 62). */
export interface ExamTrack {
  id: ExamTrackId;
  /** Official MyTCAS subject code ('61' for Math 1, '62' for Math 2). */
  code: '61' | '62';
  /** Compact Thai label for track picker tabs (e.g. 'A-Level คณิต 1 (61)'). */
  shortTitleTh: string;
  /** Full official Thai subject title (e.g. 'คณิตศาสตร์ประยุกต์ 1 (รหัส 61)'). */
  titleTh: string;
  titleEn: string;
  /** IPST 2560 curriculum basis notice (e.g. 'สสวท. 2560 พื้นฐาน + เพิ่มเติม ม.4–ม.6'). */
  curriculumBasisTh: string;
  descriptionTh: string;
  /** Official exam duration in minutes (90). */
  durationMin: number;
  /** Official total question count (30). */
  totalQuestions: number;
  /** Official maximum score (100). */
  maxScore: number;
  /** Part 1 MCQ count (25) and points per item (3). */
  mcqCount: number;
  mcqPointsPerQuestion: number;
  /** Part 2 OMR numeric fill-in count (5) and points per item (5). */
  numericCount: number;
  numericPointsPerQuestion: number;
  /** Ordered official strands belonging to this track. */
  strandIds: StrandId[];
  /** Ordered flagship chapters available in this track (zero empty chapters). */
  topicIds: TopicId[];
}

/** Official IPST / MyTCAS Strand grouping chapters in the 3-level Topic Tree. */
export interface Strand {
  id: StrandId;
  /** Display order (1..4). */
  order: number;
  /** Official Thai strand title (e.g. 'สาระจำนวนและพีชคณิต'). */
  titleTh: string;
  /** Compact Thai title for badges/tabs (e.g. 'จำนวนและพีชคณิต'). */
  shortTitleTh: string;
  titleEn: string;
  examTrack: ExamTrackFilter;
  /** Official MyTCAS Math 1 question-count range (e.g. '15–17 ข้อ'). */
  aLevelMath1WeightTh: string;
  /** Official MyTCAS Math 2 question-count range (only for strands in Math 2). */
  aLevelMath2WeightTh?: string;
  /** Ordered chapters belonging to this strand. */
  topicIds: TopicId[];
}

/** Top-level curriculum chapter (1 of 6 flagship chapters). */
export interface Topic {
  id: TopicId;
  strandId: StrandId;
  order: number;
  titleTh: string;
  titleEn: string;
  gradeLevel: GradeLevel;
  examTrack: ExamTrackFilter;
  /** Exam frequency summary (e.g. 'ออกสอบบ่อย 2–3 ข้อใน A-Level คณิต 1'). */
  aLevelWeightText: string;
  /** Optional numeric average exam questions for sorting/ROI displays. */
  aLevelAvgQuestions?: number;
  /** Flags high-ROI "บทน่าเก็บ" chapters for Strengths & Weaknesses recommendations (F23). */
  isHighRoi?: boolean;
  descriptionTh: string;
  featuredLabId?: LabId;
  /** Ordered subtopic note IDs belonging to this chapter (3 per flagship chapter). */
  subtopicIds: string[];
}

/** Declarative reference embedding an interactive SVG lab inside a Revision Note. */
export interface EmbeddedLabRef {
  labId: LabId;
  presetId?: string;
  captionTh: string;
}

/** Discriminated union of structured content blocks inside a Revision Note section. */
export type NoteBlock =
  | {
      type: 'paragraph';
      /** Thai prose supporting inline `$...$` KaTeX expressions. */
      content: string;
    }
  | {
      type: 'display_math';
      /** Raw LaTeX rendered in KaTeX displayMode inside `.math-display-wrap`. */
      latex: string;
      /** Optional equation label or Thai caption below/beside the display block. */
      label?: string;
    }
  | {
      type: 'bullet_list';
      /** Bullet strings supporting inline `$...$` KaTeX expressions. */
      items: string[];
    }
  | {
      type: 'callout';
      variant: CalloutVariant;
      titleTh: string;
      /** Body text supporting inline `$...$` KaTeX expressions. */
      content: string;
    }
  | {
      type: 'comparison_table';
      headersTh: string[];
      /** 2D cell array; each cell supports inline `$...$` KaTeX expressions. */
      rows: string[][];
    };

/** Logical section within a SubtopicNote (drives sticky button-based ToC via `id`). */
export interface NoteSection {
  /** Stable slug unique within the SubtopicNote (used in `note-toc-btn-<id>` and DOM `id`). */
  id: string;
  headingTh: string;
  blocks: NoteBlock[];
}

/** Single progressive step inside a collapsible Worked Example Stepper. */
export interface WorkedExampleStep {
  stepNumber: number;
  titleTh: string;
  /** Thai reasoning text supporting inline `$...$` KaTeX. */
  explanationTh: string;
  /** Optional display LaTeX derivation for this step. */
  mathLatex?: string;
  /** Optional concise Thai micro-tip for this step. */
  tipTh?: string;
}

/** Interactive SaveMyExams-style worked example revealed step-by-step. */
export interface WorkedExample {
  /** Globally unique stable ID (used in `worked-example-<id>*` testids). */
  id: string;
  titleTh: string;
  difficulty: Difficulty;
  /** Problem statement supporting `$...$` and `$$...$$` KaTeX. */
  problemTh: string;
  /** Optional initial problem-solving strategy ("แนวคิดเริ่มต้น"). */
  strategyTh?: string;
  steps: WorkedExampleStep[];
  /** Final boxed answer rendered in KaTeX. */
  finalAnswerLatex: string;
}

/** Option item inside an inline ConceptCheck MCQ. */
export interface ConceptCheckOption {
  id: string;
  /** Option text supporting inline `$...$` KaTeX. */
  labelTh: string;
}

/** Lightweight inline comprehension micro-check embedded inside a SubtopicNote. */
export interface ConceptCheck {
  /** Globally unique stable ID (persisted in `conceptCheckSolved` and `concept-check-<id>*`). */
  id: string;
  /** Prompt supporting `$...$` / `$$...$$` KaTeX. */
  promptTh: string;
  type: 'mcq' | 'numeric_fill';
  /** Required when `type === 'mcq'`. */
  options?: ConceptCheckOption[];
  /** Required when `type === 'mcq'`. */
  correctOptionId?: string;
  /** Required when `type === 'numeric_fill'`. */
  numericSpec?: NumericAnswerSpec;
  /** Instant feedback explanation supporting KaTeX. */
  explanationTh: string;
}

/**
 * Frozen data contract for an essential IPST 2560 / A-Level formula card.
 * Note: To avoid TypeScript TS2440 identifier collision when importing alongside the
 * `FormulaCard` React component (`src/components/math/FormulaCard.tsx`), prefer importing
 * the identical alias `FormulaCardData` in TSX component files.
 */
export interface FormulaCard {
  /** Globally unique stable ID (persisted in `pinnedFormulaIds` and `formula-card-<id>*`). */
  id: string;
  topicId: TopicId;
  subtopicId: string;
  /** Optional explicit exam track tag (defaults to parent Topic's examTrack if omitted). */
  examTrack?: ExamTrackFilter;
  titleTh: string;
  /** Display LaTeX formula rendered via KaTeX. */
  latex: string;
  /** Variable legend items (each supports inline `$...$` KaTeX). */
  variablesTh: string[];
  /** Domain or validity condition (e.g. 'เมื่อ $a > 0, a \\neq 1$'). */
  conditionTh?: string;
  relatedLabId?: LabId;
  /** Optional preset ID opened when navigating to `relatedLabId`. */
  relatedLabPresetId?: string;
  /** Optional Thai/English search terms for instant search indexing. */
  keywords?: string[];
}

/**
 * Collision-safe alias for `FormulaCard` data entities in TSX files that also
 * import the `FormulaCard` UI component from `src/components/math/FormulaCard.tsx`.
 */
export type FormulaCardData = FormulaCard;

/** Full structured Thai Revision Note for one subtopic (18 flagship notes total). */
export interface SubtopicNote {
  /** Stable URL slug used in `/notes/:topicId/:subtopicId` and `note-subtopic-<id>`. */
  id: string;
  topicId: TopicId;
  order: number;
  titleTh: string;
  /** Optional English subtitle/keywords aiding bilingual search. */
  titleEn?: string;
  readTimeMin: number;
  examTrack: ExamTrackFilter;
  /** Optional exam weight badge text (e.g. 'ออกสอบเฉลี่ย 2 ข้อ/ปี'). */
  examWeightBadgeTh?: string;
  /** 2–4 concise IPST 2560 learning objectives ("สิ่งที่ต้องรู้ในบทนี้"). */
  learningObjectivesTh: string[];
  sections: NoteSection[];
  workedExamples: WorkedExample[];
  conceptChecks: ConceptCheck[];
  formulaCards: FormulaCard[];
  embeddedLab?: EmbeddedLabRef;
  /** Optional extra bilingual keywords for `searchCurriculum`. */
  keywords?: string[];
}

/** Active-recall formula/property flip card (9 per chapter = 54 flagship cards). */
export interface Flashcard {
  /** Globally unique stable ID (persisted in `flashcardProgress[cardId]`). */
  id: string;
  topicId: TopicId;
  subtopicId: string;
  examTrack: ExamTrackFilter;
  /** Front prompt (supports inline `$...$` KaTeX). */
  frontTh: string;
  /** Optional boxed display LaTeX shown on the front face. */
  frontLatex?: string;
  /** Optional boxed display LaTeX formula/theorem shown on the back face. */
  backLatex?: string;
  /** Back-side explanation & conditions (supports inline `$...$` KaTeX). */
  backExplanationTh: string;
  /** Optional concise worked mini-example (supports inline `$...$` KaTeX). */
  exampleTh?: string;
}

/** Categorized result kinds produced by bilingual global instant search (F06/F17). */
export type SearchResultKind = 'topic' | 'note' | 'formula' | 'lab' | 'question';

/** Input corpus passed into `searchCurriculum(query, corpus)` in M2/M4. */
export interface SearchCorpus {
  /** Optional chapter list to also surface direct chapter matches. */
  topics?: Topic[];
  notes: SubtopicNote[];
  formulas: FormulaCard[];
  labs: LabDefinition[];
  questions: Question[];
}

/** Single ranked search hit returned by `searchCurriculum`. */
export interface SearchResult {
  id: string;
  kind: SearchResultKind;
  titleTh: string;
  /** Plain/KaTeX-friendly preview excerpt showing match context. */
  snippetTh: string;
  /** HashRouter-relative route path (starts with `/`, never `#/`). */
  route: string;
  topicId?: TopicId;
  examTrack?: ExamTrackFilter;
  /** Matched token or expanded bilingual synonym for UI highlighting. */
  matchedTerm?: string;
  /** Relevance score (higher ranks first). */
  score: number;
}
