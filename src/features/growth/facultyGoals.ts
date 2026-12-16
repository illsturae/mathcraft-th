import type { ExamTrackId } from '../../types';

export interface TargetFacultyGoal {
  id: string;
  labelTh: string;
  sublabelTh: string;
  trackId: ExamTrackId;
  targetScore: number;
  nationalMean: number;
}

export const FACULTY_GOALS: readonly TargetFacultyGoal[] = [
  {
    id: 'med-kotsp',
    labelTh: 'แพทย์ / ทันตะ กสพท.',
    sublabelTh: 'คณิต 1 (รหัส 61)',
    trackId: 'a-level-math1',
    targetScore: 65,
    nationalMean: 20.4,
  },
  {
    id: 'eng-chula',
    labelTh: 'วิศวะ จุฬาฯ / ชั้นนำ',
    sublabelTh: 'คณิต 1 (รหัส 61)',
    trackId: 'a-level-math1',
    targetScore: 60,
    nationalMean: 20.4,
  },
  {
    id: 'cs-ai',
    labelTh: 'วิทย์-คอม / AI / ดาต้า',
    sublabelTh: 'คณิต 1 (รหัส 61)',
    trackId: 'a-level-math1',
    targetScore: 55,
    nationalMean: 20.4,
  },
  {
    id: 'bba-econ',
    labelTh: 'บัญชี / บริหาร / เศรษฐศาสตร์',
    sublabelTh: 'คณิต 2 (รหัส 62)',
    trackId: 'a-level-math2',
    targetScore: 68,
    nationalMean: 21.8,
  },
] as const;

export const FACULTY_STORAGE_KEY = 'mathcraft_th_target_faculty';

export function getFacultyGoalById(id: string | null | undefined): TargetFacultyGoal {
  if (!id) return FACULTY_GOALS[0];
  return FACULTY_GOALS.find((goal) => goal.id === id) ?? FACULTY_GOALS[0];
}

export function loadSavedFacultyId(): string {
  try {
    const raw = window.localStorage.getItem(FACULTY_STORAGE_KEY);
    if (raw && FACULTY_GOALS.some((g) => g.id === raw)) return raw;
  } catch {
    // Ignore restricted storage environments
  }
  return FACULTY_GOALS[0].id;
}

export function saveFacultyId(id: string): void {
  if (!FACULTY_GOALS.some((g) => g.id === id)) return;
  try {
    window.localStorage.setItem(FACULTY_STORAGE_KEY, id);
  } catch {
    // Ignore storage errors
  }
}
