import type {
  Difficulty,
  FlashcardRating,
  LabId,
  QuestionStatusFilter,
  QuestionType,
  TopicId,
} from '../types';

/** Frozen HashRouter route patterns (all 12 routes from PROJECT.md §3). */
export const ROUTES = {
  HOME: '/',
  NOTES: '/notes',
  NOTE_DETAIL: '/notes/:topicId/:subtopicId',
  FORMULAS: '/formulas',
  LABS: '/labs',
  LAB_DETAIL: '/labs/:labId',
  PRACTICE: '/practice',
  TARGET_TEST: '/target-test',
  MOCK: '/mock',
  FLASHCARDS: '/flashcards',
  MISTAKES: '/mistakes',
  PROGRESS: '/progress',
  PRICING: '/pricing',
  DIAGNOSTIC: '/diagnostic',
} as const;

export type RoutePattern = (typeof ROUTES)[keyof typeof ROUTES];

export type NavGroupId = 'learn' | 'practice' | 'review';

export type NavIconKey =
  | 'home'
  | 'notes'
  | 'labs'
  | 'formulas'
  | 'practice'
  | 'target-test'
  | 'mock'
  | 'flashcards'
  | 'mistakes'
  | 'progress';

export interface NavItem {
  id: NavIconKey;
  group: NavGroupId;
  path: RoutePattern;
  /** Authentic Thai navigation label (per IPST 2560 / TCAS A-Level conventions). */
  labelTh: string;
  /** Short Thai page description for M1 route shells, quick search, and ARIA context. */
  descriptionTh: string;
  /** Exact frozen `data-testid` from PROJECT.md §4. */
  testId: `nav-link-${NavIconKey}`;
  /** Semantic icon key mapped to Lucide icons inside `SidebarNav.tsx`. */
  icon: NavIconKey;
  /** True for exact-match routes; false for parent sections with child routes (`/notes`, `/labs`). */
  end?: boolean;
}

export interface NavGroupMeta {
  id: NavGroupId;
  labelTh: string;
}

export const NAV_GROUPS: readonly NavGroupMeta[] = [
  { id: 'learn', labelTh: 'เรียนรู้และสรุปเนื้อหา' },
  { id: 'practice', labelTh: 'ฝึกทำโจทย์และจำลองสอบ' },
  { id: 'review', labelTh: 'ติดตามความก้าวหน้า' },
] as const;

/** All 10 frozen top-level navigation destinations in SaveMyExams study-loop order. */
export const NAV_ITEMS: readonly NavItem[] = [
  {
    id: 'home',
    group: 'learn',
    path: ROUTES.HOME,
    labelTh: 'หน้าหลัก',
    descriptionTh: 'ภาพรวมหลักสูตร A-Level คณิตศาสตร์ประยุกต์ 1 & 2 และทางลัดเข้าสู่บทเรียน',
    testId: 'nav-link-home',
    icon: 'home',
    end: true,
  },
  {
    id: 'notes',
    group: 'learn',
    path: ROUTES.NOTES,
    labelTh: 'สรุปเนื้อหา',
    descriptionTh: 'ชีทสรุปเนื้อหา สสวท. 2560 พร้อมตัวอย่างโจทย์ทีละขั้นและทริคทำข้อสอบ',
    testId: 'nav-link-notes',
    icon: 'notes',
    end: false,
  },
  {
    id: 'labs',
    group: 'learn',
    path: ROUTES.LABS,
    labelTh: 'ห้องทดลองโต้ตอบ',
    descriptionTh: 'ห้องทดลองคณิตศาสตร์ SVG โต้ตอบได้ทั้ง 6 บท ปรับค่าและดูกราฟแบบเรียลไทม์',
    testId: 'nav-link-labs',
    icon: 'labs',
    end: false,
  },
  {
    id: 'formulas',
    group: 'learn',
    path: ROUTES.FORMULAS,
    labelTh: 'คลังสูตร A-Level',
    descriptionTh: 'รวมสูตรสำคัญและบทนิยาม สสวท. 2560 พร้อมสูตรที่ปักหมุดและโหมดพิมพ์',
    testId: 'nav-link-formulas',
    icon: 'formulas',
    end: true,
  },
  {
    id: 'practice',
    group: 'practice',
    path: ROUTES.PRACTICE,
    labelTh: 'คลังโจทย์แยกบท',
    descriptionTh: 'ฝึกทำโจทย์ปรนัย 5 ตัวเลือกและระบายตัวเลข OMR พร้อมคำใบ้และเฉลยละเอียด',
    testId: 'nav-link-practice',
    icon: 'practice',
    end: true,
  },
  {
    id: 'target-test',
    group: 'practice',
    path: ROUTES.TARGET_TEST,
    labelTh: 'สร้างชุดฝึกเฉพาะจุด',
    descriptionTh: 'จัดชุดแบบฝึกหัดเลือกบทเรียน ระดับความยาก และจำนวนข้อด้วยตนเอง',
    testId: 'nav-link-target-test',
    icon: 'target-test',
    end: true,
  },
  {
    id: 'mock',
    group: 'practice',
    path: ROUTES.MOCK,
    labelTh: 'จำลองสอบเสมือนจริง',
    descriptionTh: 'จำลองสอบ A-Level คณิต 1 / คณิต 2 จับเวลาจริงพร้อมวิเคราะห์ผลคะแนนรายบท',
    testId: 'nav-link-mock',
    icon: 'mock',
    end: true,
  },
  {
    id: 'flashcards',
    group: 'practice',
    path: ROUTES.FLASHCARDS,
    labelTh: 'แฟลชการ์ดจำสูตร',
    descriptionTh: 'ทบทวนสูตรและสมบัติสำคัญแบบพลิกการ์ด Active Recall แยกตามระดับความแม่นยำ',
    testId: 'nav-link-flashcards',
    icon: 'flashcards',
    end: true,
  },
  {
    id: 'mistakes',
    group: 'review',
    path: ROUTES.MISTAKES,
    labelTh: 'คลังข้อผิดพลาด',
    descriptionTh: 'รวมข้อสอบที่เคยทำผิดเพื่อฝึกซ้ำและปิดจุดอ่อนจนทำได้แม่นยำ',
    testId: 'nav-link-mistakes',
    icon: 'mistakes',
    end: true,
  },
  {
    id: 'progress',
    group: 'review',
    path: ROUTES.PROGRESS,
    labelTh: 'จุดแข็ง-จุดอ่อน',
    descriptionTh: 'วิเคราะห์ความพร้อมรายบทด้วยสัญญาณไฟจราจร บุ๊กมาร์ก และสำรองข้อมูล JSON',
    testId: 'nav-link-progress',
    icon: 'progress',
    end: true,
  },
] as const;

export interface PracticeRouteQuery {
  topic?: TopicId;
  subtopic?: string;
  difficulty?: Difficulty;
  type?: QuestionType;
  status?: QuestionStatusFilter;
}

export interface TargetTestRouteQuery {
  mode?: 'weak';
  topic?: TopicId;
}

export interface FlashcardsRouteQuery {
  topic?: TopicId;
  rating?: FlashcardRating | 'unreviewed';
}

export interface FormulasRouteQuery {
  topic?: TopicId;
  tab?: 'all' | 'pinned' | 'cram7';
}

export interface ProgressRouteQuery {
  tab?: 'overview' | 'bookmarks' | 'backup';
}

function appendQuery(basePath: string, entries: Record<string, string | undefined>): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(entries)) {
    if (value !== undefined && value !== '') {
      params.set(key, value);
    }
  }
  const qs = params.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

/** Builds `/notes/:topicId/:subtopicId`. */
export function buildNotePath(topicId: TopicId, subtopicId: string): string {
  return `/notes/${encodeURIComponent(topicId)}/${encodeURIComponent(subtopicId)}`;
}

/** Builds `/labs/:labId` with optional `?preset=<presetId>`. */
export function buildLabPath(labId: LabId, presetId?: string): string {
  return appendQuery(`/labs/${encodeURIComponent(labId)}`, { preset: presetId });
}

/** Builds `/practice` with optional `?topic=&subtopic=&difficulty=&type=&status=`. */
export function buildPracticePath(query?: PracticeRouteQuery): string {
  if (!query) return ROUTES.PRACTICE;
  return appendQuery(ROUTES.PRACTICE, {
    topic: query.topic,
    subtopic: query.subtopic,
    difficulty: query.difficulty,
    type: query.type,
    status: query.status,
  });
}

/** Builds `/target-test` with optional `?mode=weak&topic=`. */
export function buildTargetTestPath(query?: TargetTestRouteQuery): string {
  if (!query) return ROUTES.TARGET_TEST;
  return appendQuery(ROUTES.TARGET_TEST, {
    mode: query.mode,
    topic: query.topic,
  });
}

/** Builds `/flashcards` with optional `?topic=&rating=`. */
export function buildFlashcardsPath(query?: FlashcardsRouteQuery): string {
  if (!query) return ROUTES.FLASHCARDS;
  return appendQuery(ROUTES.FLASHCARDS, {
    topic: query.topic,
    rating: query.rating,
  });
}

/** Builds `/formulas` with optional `?topic=&tab=`. */
export function buildFormulasPath(query?: FormulasRouteQuery): string {
  if (!query) return ROUTES.FORMULAS;
  return appendQuery(ROUTES.FORMULAS, {
    topic: query.topic,
    tab: query.tab,
  });
}

/** Builds `/progress` with optional `?tab=`. */
export function buildProgressPath(query?: ProgressRouteQuery): string {
  if (!query) return ROUTES.PROGRESS;
  return appendQuery(ROUTES.PROGRESS, {
    tab: query.tab,
  });
}

export interface BreadcrumbItem {
  labelTh: string;
  to?: string;
}

export interface RouteMeta {
  titleTh: string;
  documentTitle: string;
  breadcrumbs: BreadcrumbItem[];
}

const APP_BRAND_TITLE = 'MathCraft TH';

const TOPIC_LABELS_TH: Record<TopicId, string> = {
  sets: 'เซต',
  'functions-quadratic': 'ความสัมพันธ์และฟังก์ชันกำลังสอง',
  trig: 'ฟังก์ชันตรีโกณมิติ',
  conics: 'เรขาคณิตวิเคราะห์และภาคตัดกรวย',
  statistics: 'สถิติและการแจกแจงปกติมาตรฐาน',
  calculus: 'แคลคูลัสเบื้องต้น',
};

const LAB_LABELS_TH: Record<LabId, string> = {
  'lab-sets': 'แล็บแผนภาพเวนน์และเซต',
  'lab-quadratic': 'แล็บพาราโบลาและฟังก์ชันกำลังสอง',
  'lab-trig': 'แล็บวงกลมหนึ่งหน่วยและกราฟตรีโกณ',
  'lab-conics': 'แล็บภาคตัดกรวยและเรขาคณิตวิเคราะห์',
  'lab-stats': 'แล็บสถิติ แผนภาพกล่อง และโค้งปกติ Z',
  'lab-calculus': 'แล็บอนุพันธ์และอินทิกรัลจำกัดเขต',
};

const SUBTOPIC_LABELS_TH: Record<string, string> = {
  'sets-operations': 'สับเซต พาวเวอร์เซต และการดำเนินการของเซต',
  'sets-venn-demorgan': 'แผนภาพเวนน์ กฎเดอมอร์แกน และผลต่างสมมาตร',
  'sets-cardinality-problems': 'หลักการรวมเข้า-ตัดออก และโจทย์จำนวนสมาชิก',
  'quadratic-vertex-form': 'รูปมาตรฐาน รูปจุดยอด และกำลังสองสมบูรณ์',
  'quadratic-discriminant-roots': 'ดิสคริมิแนนต์ รากของสมการ และเวียต',
  'quadratic-domain-range-apps': 'โดเมน เรนจ์ และโจทย์ค่าสูงสุด-ต่ำสุด',
  'unit-circle-trig': 'วงกลมหนึ่งหน่วย มุมเรเดียน และกฎ ASTC',
  'trig-identities-equations': 'เอกลักษณ์ผลบวก-ผลต่าง มุมสองเท่า และสมการตรีโกณ',
  'trig-graphs-sine-cosine-laws': 'กราฟคลื่นตรีโกณ และกฎของไซน์-โคไซน์',
  'analytic-line-circle': 'เรขาคณิตวิเคราะห์ ระยะห่างจุด-เส้นตรง และวงกลม',
  'ellipse-hyperbola': 'วงรี (Ellipse) และไฮเพอร์โบลา (Hyperbola)',
  'conic-parabola-focal': 'พาราโบลา (4c) โฟกัส และไดเรกตริกซ์',
  'stats-central-spread': 'ค่ากลางและการกระจาย (σ เทียบ s)',
  'stats-quartiles-boxplot-outliers': 'ควอร์ไทล์ แผนภาพกล่อง และค่านอกเกณฑ์ (1.5·IQR)',
  'normal-distribution-z': 'ค่ามาตรฐาน Z และการแจกแจงปกติมาตรฐาน',
  'calculus-limits-continuity': 'ลิมิต รูปแบบไม่กำหนด 0/0 และความต่อเนื่อง',
  'derivatives-tangent': 'อนุพันธ์ เส้นสัมผัส ความชัน และค่าสุดขีดสัมพัทธ์',
  'definite-integrals-area': 'ปริพันธ์จำกัดเขต ทฤษฎีบทหลักมูล และพื้นที่ปิดล้อม',
};

function decodeSegment(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

/** Computes Thai title, browser `document.title`, and breadcrumb trail for any pathname. */
export function getRouteMeta(pathname: string): RouteMeta {
  const normalized = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');

  if (normalized === ROUTES.HOME) {
    return {
      titleTh: 'หน้าหลัก',
      documentTitle: `${APP_BRAND_TITLE} — สรุปเนื้อหา แล็บโต้ตอบ และคลังโจทย์คณิตศาสตร์ A-Level`,
      breadcrumbs: [{ labelTh: 'หน้าหลัก' }],
    };
  }

  if (normalized === ROUTES.PRICING) {
    return {
      titleTh: 'แพ็กเกจ Pro Pass',
      documentTitle: `แพ็กเกจ Pro Pass | ${APP_BRAND_TITLE}`,
      breadcrumbs: [
        { labelTh: 'หน้าหลัก', to: ROUTES.HOME },
        { labelTh: 'แพ็กเกจ Pro Pass' },
      ],
    };
  }

  if (normalized === ROUTES.DIAGNOSTIC) {
    return {
      titleTh: 'วัดระดับ 3 นาที (6 ข้อ)',
      documentTitle: `วัดระดับ 3 นาที (6 ข้อ) | ${APP_BRAND_TITLE}`,
      breadcrumbs: [
        { labelTh: 'หน้าหลัก', to: ROUTES.HOME },
        { labelTh: 'วัดระดับ 3 นาที (6 ข้อ)' },
      ],
    };
  }

  const staticNav = NAV_ITEMS.find((item) => item.path === normalized);
  if (staticNav) {
    return {
      titleTh: staticNav.labelTh,
      documentTitle: `${staticNav.labelTh} | ${APP_BRAND_TITLE}`,
      breadcrumbs: [{ labelTh: 'หน้าหลัก', to: ROUTES.HOME }, { labelTh: staticNav.labelTh }],
    };
  }

  const segments = normalized.split('/').filter(Boolean);

  if (segments[0] === 'notes' && segments.length === 3) {
    const rawTopic = decodeSegment(segments[1]);
    const rawSubtopic = decodeSegment(segments[2]);
    const topicLabel = Object.prototype.hasOwnProperty.call(TOPIC_LABELS_TH, rawTopic)
      ? TOPIC_LABELS_TH[rawTopic as TopicId]
      : rawTopic;
    const subtopicLabel = Object.prototype.hasOwnProperty.call(SUBTOPIC_LABELS_TH, rawSubtopic)
      ? SUBTOPIC_LABELS_TH[rawSubtopic]
      : rawSubtopic;

    return {
      titleTh: `${topicLabel} — ${subtopicLabel}`,
      documentTitle: `${subtopicLabel} | ${topicLabel} | ${APP_BRAND_TITLE}`,
      breadcrumbs: [
        { labelTh: 'หน้าหลัก', to: ROUTES.HOME },
        { labelTh: 'สรุปเนื้อหา', to: ROUTES.NOTES },
        { labelTh: topicLabel },
        { labelTh: subtopicLabel },
      ],
    };
  }

  if (segments[0] === 'labs' && segments.length === 2) {
    const rawLab = decodeSegment(segments[1]);
    const labLabel = Object.prototype.hasOwnProperty.call(LAB_LABELS_TH, rawLab)
      ? LAB_LABELS_TH[rawLab as LabId]
      : rawLab;

    return {
      titleTh: labLabel,
      documentTitle: `${labLabel} | ห้องทดลองโต้ตอบ | ${APP_BRAND_TITLE}`,
      breadcrumbs: [
        { labelTh: 'หน้าหลัก', to: ROUTES.HOME },
        { labelTh: 'ห้องทดลองโต้ตอบ', to: ROUTES.LABS },
        { labelTh: labLabel },
      ],
    };
  }

  return {
    titleTh: 'ไม่พบหน้าที่ต้องการ',
    documentTitle: `ไม่พบหน้าที่ต้องการ | ${APP_BRAND_TITLE}`,
    breadcrumbs: [
      { labelTh: 'หน้าหลัก', to: ROUTES.HOME },
      { labelTh: 'ไม่พบหน้าที่ต้องการ' },
    ],
  };
}
