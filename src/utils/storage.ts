import { StudentProgressState } from '../types';

const STORAGE_KEY = 'grammar-studio-lycee-v1';

export const DEFAULT_PROGRESS: StudentProgressState = {
  profile: {
    firstName: '',
    className: '',
  },
  showFrenchTips: true,
  masteredIds: {},
  mistakeLabIds: [],
  attempts: [],
  personalNotes: {},
  pinnedFiches: ['pronouns-possessives', 'there-their-they'],
  readLessons: {},
  currentStreak: 0,
  bestStreak: 0,
  diagnostic: undefined,
};

export function loadProgress(): StudentProgressState {
  if (typeof window === 'undefined') return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<StudentProgressState>;
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      profile: {
        ...DEFAULT_PROGRESS.profile,
        ...(parsed.profile ?? {}),
      },
      masteredIds: parsed.masteredIds ?? {},
      mistakeLabIds: Array.isArray(parsed.mistakeLabIds) ? parsed.mistakeLabIds : [],
      attempts: Array.isArray(parsed.attempts) ? parsed.attempts : [],
      personalNotes: parsed.personalNotes ?? {},
      pinnedFiches: Array.isArray(parsed.pinnedFiches)
        ? parsed.pinnedFiches
        : DEFAULT_PROGRESS.pinnedFiches,
      readLessons: parsed.readLessons ?? {},
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(state: StudentProgressState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Normalizes student typed answers so minor punctuation, curly apostrophes,
 * extra spaces, or capitalization differences do not penalize a right answer.
 */
export function normalizeAnswer(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, ' ')
    .replace(/[.!?]+$/g, '')
    .trim();
}

export function isAnswerAccepted(userInput: string, acceptedAnswers: string[]): boolean {
  const normalized = normalizeAnswer(userInput);
  if (!normalized) return false;
  return acceptedAnswers.some((ans) => normalizeAnswer(ans) === normalized);
}

/**
 * Generates a short human-readable verification code for the teacher Progress Report.
 */
export function generateVerificationCode(
  firstName: string,
  className: string,
  masteredCount: number,
  totalAttempts: number,
  dateStr: string
): string {
  const seed = `${firstName.trim().toLowerCase()}|${className.trim().toLowerCase()}|${masteredCount}|${totalAttempts}|${dateStr}`;
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const code = (hash >>> 0).toString(36).toUpperCase().padStart(6, '0').slice(0, 6);
  return `GS-${code}`;
}
