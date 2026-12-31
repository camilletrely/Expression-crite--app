import { ExerciseItem } from '../types';
import { CORE_EXERCISES } from './exercisesCore';
import { LEVEL_UP_EXERCISES } from './exercisesLevelUp';
import { EXTRA_EXERCISES } from './exercisesExtra';
import { METHODOLOGY_AND_PREPOSITIONS_EXERCISES } from './exercisesMethodology';
import { PRONUNCIATION_EXERCISES } from './exercisesPronunciation';
import { RELATIVES_EXERCISES } from './exercisesRelatives';

export const ALL_EXERCISES: ExerciseItem[] = [
  ...CORE_EXERCISES,
  ...LEVEL_UP_EXERCISES,
  ...EXTRA_EXERCISES,
  ...METHODOLOGY_AND_PREPOSITIONS_EXERCISES,
  ...PRONUNCIATION_EXERCISES,
  ...RELATIVES_EXERCISES,
];

export const DIAGNOSTIC_EXERCISES: ExerciseItem[] = ALL_EXERCISES.filter((ex) => ex.isDiagnostic);

export function getExercisesByModule(moduleId: string): ExerciseItem[] {
  return ALL_EXERCISES.filter((ex) => ex.moduleId === moduleId);
}

export function getExerciseById(id: string): ExerciseItem | undefined {
  return ALL_EXERCISES.find((ex) => ex.id === id);
}
