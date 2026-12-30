export type NavSection = 'home' | 'lessons' | 'exercises' | 'fiches' | 'feedback';

export type ModuleAccent =
  | 'indigo'
  | 'amber'
  | 'teal'
  | 'rose'
  | 'violet'
  | 'sky'
  | 'emerald'
  | 'orange'
  | 'blue'
  | 'fuchsia'
  | 'cyan'
  | 'lime'
  | 'pink'
  | 'purple'
  | 'red';

export type ExerciseType = 'mcq' | 'fill' | 'spot-error' | 'rewrite';

export interface PronunciationItem {
  word: string;
  ipa: string;
  noteEn: string;
  noteFr: string;
  sampleSentence: string;
}

export interface ComparisonRow {
  label: string;
  wrong: string;
  right: string;
  whyEn: string;
  whyFr: string;
}

export interface PatternRow {
  col1: string;
  col2: string;
  col3: string;
  audio?: string;
}

export interface UpgradeExample {
  basic: string;
  upgraded: string;
  tipEn: string;
  tipFr: string;
}

export interface GrammarModule {
  id: string;
  number: string;
  title: string;
  shortTitle: string;
  tier: 'core' | 'level-up' | 'methodology';
  levelTag: string;
  accent: ModuleAccent;
  tagline: string;
  // Lesson content
  goldenRuleEn: string;
  goldenRuleFr: string;
  keyPointsEn: string[];
  keyPointsFr: string[];
  tableHeaders: [string, string, string];
  patternRows: PatternRow[];
  traps: ComparisonRow[];
  pronunciation?: PronunciationItem[];
  expressionUpgrades: UpgradeExample[];
  // Fiche Bristol condensed highlights
  ficheSummaryEn: string;
  ficheSummaryFr: string;
  ficheChecklist: string[];
  ficheWatchOutEn: string;
  ficheWatchOutFr: string;
  ficheQuickExamples: { text: string; highlight: string; note: string }[];
}

export interface ExerciseItem {
  id: string;
  moduleId: string;
  type: ExerciseType;
  isDiagnostic?: boolean;
  prompt: string;
  /** Sentence with ___ for fill-in-the-blank, or full sentence for mcq/rewrite */
  sentence?: string;
  /** Multiple choice options */
  options?: string[];
  /** For spot-error: sentence split into clickable segments */
  segments?: string[];
  /** Index of the faulty segment in spot-error */
  errorSegmentIndex?: number;
  /** Suggested choices for fixing the error in spot-error (optional; if omitted, user types) */
  fixOptions?: string[];
  /** Accepted answers (first entry is the canonical display answer) */
  acceptedAnswers: string[];
  /** Hint shown on request */
  hintEn?: string;
  hintFr?: string;
  /** Explanation shown after answering */
  explanationEn: string;
  explanationFr: string;
  /** Pedagogical tag used in Feedback analytics */
  errorTag: string;
  errorLabelEn: string;
  errorLabelFr: string;
  /** Clean full correct sentence for Web Speech audio playback */
  audioText: string;
}

export interface AttemptRecord {
  exerciseId: string;
  moduleId: string;
  correct: boolean;
  errorTag: string;
  errorLabelEn: string;
  errorLabelFr: string;
  timestamp: number;
}

export interface StudentProfile {
  firstName: string;
  className: string;
}

export interface DiagnosticResult {
  completedAt: number;
  score: number;
  total: number;
  weakModuleIds: string[];
  perModule: Record<string, { correct: number; total: number }>;
}

export interface StudentProgressState {
  profile: StudentProfile;
  showFrenchTips: boolean;
  /** Map of exerciseId -> true (mastered) or false (last attempt wrong) */
  masteredIds: Record<string, boolean>;
  /** Exercise IDs currently in Mistake Lab */
  mistakeLabIds: string[];
  /** Historical attempts for analytics & error pattern detection */
  attempts: AttemptRecord[];
  /** Personal notes written on Fiches Bristol (moduleId -> text) */
  personalNotes: Record<string, string>;
  /** Pinned / starred Fiches Bristol */
  pinnedFiches: string[];
  /** Completed lessons (moduleId -> true) */
  readLessons: Record<string, boolean>;
  /** Current consecutive correct streak */
  currentStreak: number;
  bestStreak: number;
  /** Last diagnostic result */
  diagnostic?: DiagnosticResult;
}
