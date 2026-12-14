import type { ExamTrackFilter, GradeLevel, LabId, TopicId } from './curriculum';

/** Single curated preset chip displayed in `<InteractiveLabShell>`. */
export interface LabPreset {
  /** Stable preset slug used in `?preset=<id>` and `lab-<slug>-preset-<id>`. */
  id: string;
  /** Concise Thai chip label (e.g. 'รากจริง 2 ค่า', 'TCAS68 ข้อ 29'). */
  labelTh: string;
  /** Optional short explanation shown as tooltip/subtitle. */
  descriptionTh?: string;
}

/** Metadata catalog entry for each of the 6 flagship SVG labs (`LAB_CATALOG`). */
export interface LabDefinition {
  id: LabId;
  /** Short slug matching `lab-<slug>` (e.g. 'quadratic', 'trig', 'calculus', 'sets', 'conics', 'stats'). */
  slug: string;
  topicId: TopicId;
  examTrack: ExamTrackFilter;
  gradeLevel: GradeLevel;
  titleTh: string;
  titleEn: string;
  shortDescriptionTh: string;
  /** 2–4 concise Thai bullet points displayed on Labs Gallery cards. */
  highlightsTh: string[];
  presets: LabPreset[];
  /** Optional Thai/English search terms for `searchCurriculum`. */
  keywords?: string[];
}

/** Standard props accepted by every lab component returned by `getLabComponent(labId)`. */
export interface InteractiveLabProps {
  /** Optional preset ID pre-selected on mount (from `?preset=` or `SubtopicNote.embeddedLab`). */
  initialPresetId?: string;
  /** When true, uses tighter inline padding/layout for embedding inside Revision Notes. */
  compact?: boolean;
}
