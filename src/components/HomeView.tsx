import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Dumbbell,
  FileText,
  Pin,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { GRAMMAR_MODULES } from '../data/modules';
import { ALL_EXERCISES, getExercisesByModule } from '../data/exercises';
import { GrammarModule, StudentProgressState } from '../types';
import { ACCENT_STYLES } from '../utils/theme';
import { ProgressRing } from './ProgressRing';

interface HomeViewProps {
  progress: StudentProgressState;
  onUpdateProfile: (firstName: string, className: string) => void;
  onOpenLesson: (moduleId: string) => void;
  onOpenExerciseModule: (moduleId: string) => void;
  onStartDiagnostic: () => void;
  onOpenMistakeLab: () => void;
  onOpenMixedReview: () => void;
  onOpenFiche: (moduleId: string) => void;
  onOpenFeedback: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  progress,
  onUpdateProfile,
  onOpenLesson,
  onOpenExerciseModule,
  onStartDiagnostic,
  onOpenMistakeLab,
  onOpenMixedReview,
  onOpenFiche,
  onOpenFeedback,
}) => {
  const [editingProfile, setEditingProfile] = useState(false);
  const [nameInput, setNameInput] = useState(progress.profile.firstName);
  const [classInput, setClassInput] = useState(progress.profile.className);

  const coreModules = GRAMMAR_MODULES.filter((m) => m.tier === 'core');
  const levelUpModules = GRAMMAR_MODULES.filter((m) => m.tier === 'level-up');

  const totalExercises = ALL_EXERCISES.length;
  const masteredTotal = ALL_EXERCISES.filter((e) => progress.masteredIds[e.id]).length;
  const overallPercent = Math.round((masteredTotal / totalExercises) * 100);

  const getModuleMastery = (moduleId: string) => {
    const items = getExercisesByModule(moduleId);
    const done = items.filter((i) => progress.masteredIds[i.id]).length;
    return { done, total: items.length, percent: items.length ? Math.round((done / items.length) * 100) : 0 };
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile(nameInput.trim(), classInput.trim());
    setEditingProfile(false);
  };

  const renderModuleCard = (mod: GrammarModule) => {
    const accent = ACCENT_STYLES[mod.accent];
    const mastery = getModuleMastery(mod.id);
    const isRecommended = progress.diagnostic?.weakModuleIds.includes(mod.id);
    const hasNotes = Boolean(progress.personalNotes[mod.id]?.trim());
    const lessonRead = Boolean(progress.readLessons[mod.id]);

    return (
      <div
        key={mod.id}
        className="group bg-white rounded-2xl border border-[#E5DFD3] p-5 flex flex-col justify-between shadow-2xs hover:shadow-md hover:border-slate-300 transition-all"
      >
        <div>
          <div className="flex items-start justify-between gap-3 mb-3">
            <div>
              <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                <span
                  className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold font-mono border ${accent.badge}`}
                >
                  #{mod.number}
                </span>
                {isRecommended && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-rose-100 text-rose-800 border border-rose-200">
                    Focus next
                  </span>
                )}
                {lessonRead && (
                  <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-emerald-700">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Lesson read
                  </span>
                )}
              </div>
              <h3 className="font-bold text-base text-[#1B2230] leading-snug">{mod.title}</h3>
            </div>
            <ProgressRing percent={mastery.percent} size={50} strokeWidth={4.5} colorHex={accent.hex} />
          </div>

          <p className="text-sm text-slate-600 leading-relaxed mb-4">{mod.tagline}</p>
        </div>

        <div className="pt-3 border-t border-slate-100">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-3">
            <span className="font-medium">
              {mastery.done} / {mastery.total} exercises mastered
            </span>
            {hasNotes && (
              <span className="text-indigo-700 font-semibold">• Personal note saved</span>
            )}
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() => onOpenLesson(mod.id)}
              className="flex items-center justify-center gap-1 px-2 py-2 rounded-lg text-xs font-semibold bg-slate-100 text-slate-800 hover:bg-slate-200 transition-colors cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Lesson</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenFiche(mod.id)}
              className="flex items-center justify-center gap-1 px-2 py-2 rounded-lg text-xs font-semibold bg-amber-50 text-amber-900 border border-amber-200/80 hover:bg-amber-100 transition-colors cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Fiche</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenExerciseModule(mod.id)}
              className={`flex items-center justify-center gap-1 px-2 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${accent.button}`}
            >
              <Dumbbell className="w-3.5 h-3.5" />
              <span>Practice</span>
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Studio Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-[#DFD8CA] bg-white studio-grid-bg p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#1B2230] text-white">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                Lycée Grammar Essentials · A2 → B1+
              </span>

              {!editingProfile ? (
                <button
                  type="button"
                  onClick={() => {
                    setNameInput(progress.profile.firstName);
                    setClassInput(progress.profile.className);
                    setEditingProfile(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#F7F4EE] border border-[#DFD8CA] text-slate-700 hover:border-indigo-400 transition-colors cursor-pointer"
                >
                  <UserCheck className="w-3.5 h-3.5 text-indigo-600" />
                  {progress.profile.firstName
                    ? `${progress.profile.firstName}${progress.profile.className ? ` · ${progress.profile.className}` : ''}`
                    : 'Add your name & class (for Progress Report)'}
                </button>
              ) : (
                <form onSubmit={handleSaveProfile} className="inline-flex flex-wrap items-center gap-1.5">
                  <input
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    placeholder="First name (e.g. Lucas)"
                    className="px-2.5 py-1 rounded-lg border border-slate-300 bg-white text-xs w-36 focus:outline-none focus:border-indigo-500"
                  />
                  <input
                    type="text"
                    value={classInput}
                    onChange={(e) => setClassInput(e.target.value)}
                    placeholder="Class (e.g. 2nde B)"
                    className="px-2.5 py-1 rounded-lg border border-slate-300 bg-white text-xs w-28 focus:outline-none focus:border-indigo-500"
                  />
                  <button
                    type="submit"
                    className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 cursor-pointer"
                  >
                    Save
                  </button>
                </form>
              )}
            </div>

            <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#1B2230] tracking-tight mb-3">
              Master the grammar foundations that level up your English expression.
            </h1>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mb-5">
              Move freely between concise <strong>Lessons</strong>, interactive <strong>Exercises</strong>,
              instant <strong>Feedback</strong>, and printable <strong>Fiches Bristol</strong> with your own personal notes.
            </p>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onStartDiagnostic}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1B2230] text-white text-sm font-semibold hover:bg-indigo-700 transition-colors shadow-xs cursor-pointer"
              >
                <Compass className="w-4 h-4" />
                <span>
                  {progress.diagnostic ? 'Retake 2-Min Diagnostic' : 'Start 2-Min Diagnostic Quiz'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onOpenMixedReview}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-800 text-sm font-semibold hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <Dumbbell className="w-4 h-4 text-indigo-600" />
                <span>Mixed Review Challenge</span>
              </button>

              {progress.mistakeLabIds.length > 0 && (
                <button
                  type="button"
                  onClick={onOpenMistakeLab}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-semibold hover:bg-rose-100 transition-colors cursor-pointer"
                >
                  <AlertTriangle className="w-4 h-4" />
                  <span>Mistake Lab ({progress.mistakeLabIds.length})</span>
                </button>
              )}
            </div>
          </div>

          {/* Right Mastery Summary Tile */}
          <div className="bg-[#FAF8F4] border border-[#E5DFD3] rounded-2xl p-5 min-w-[240px] flex flex-col gap-4">
            <div className="flex items-center gap-4">
              <ProgressRing percent={overallPercent} size={68} strokeWidth={6} colorHex="#1B2230" />
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Overall Mastery
                </div>
                <div className="text-xl font-bold text-[#1B2230]">
                  {masteredTotal} <span className="text-sm font-medium text-slate-500">/ {totalExercises}</span>
                </div>
                <div className="text-xs text-slate-600">questions mastered</div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-3 border-t border-[#E5DFD3]">
              <button
                type="button"
                onClick={onOpenFeedback}
                className="text-left p-2.5 rounded-xl bg-white border border-[#E5DFD3] hover:border-indigo-300 transition-colors cursor-pointer"
              >
                <div className="text-[11px] font-semibold text-slate-500">Best Streak</div>
                <div className="text-base font-bold font-mono text-[#1B2230]">{progress.bestStreak}</div>
              </button>
              <button
                type="button"
                onClick={() => onOpenFiche(progress.pinnedFiches[0] || GRAMMAR_MODULES[0].id)}
                className="text-left p-2.5 rounded-xl bg-white border border-[#E5DFD3] hover:border-amber-300 transition-colors cursor-pointer"
              >
                <div className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
                  <Pin className="w-3 h-3 text-amber-600" />
                  Pinned Fiches
                </div>
                <div className="text-base font-bold font-mono text-[#1B2230]">
                  {progress.pinnedFiches.length}
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Diagnostic recommendation banner if completed */}
        {progress.diagnostic && (
          <div className="mt-6 pt-5 border-t border-[#E5DFD3] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-sm text-slate-700">
              <span className="font-bold text-[#1B2230]">
                Last Diagnostic: {progress.diagnostic.score}/{progress.diagnostic.total}.
              </span>{' '}
              {progress.diagnostic.weakModuleIds.length > 0 ? (
                <span>
                  Recommended priority modules:{' '}
                  {progress.diagnostic.weakModuleIds
                    .map((id) => GRAMMAR_MODULES.find((m) => m.id === id)?.shortTitle)
                    .filter(Boolean)
                    .join(', ')}
                  .
                </span>
              ) : (
                <span>Strong score across all 5 core grammar foundations! Try the Level-Up modules next.</span>
              )}
            </div>
            <button
              type="button"
              onClick={onOpenFeedback}
              className="text-xs font-bold text-indigo-700 hover:text-indigo-900 whitespace-nowrap cursor-pointer"
            >
              View full feedback & report →
            </button>
          </div>
        )}
      </section>

      {/* Core Priority Modules (5) */}
      <section>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-700">
              Part 1 · Essential Foundations
            </span>
            <h2 className="font-display text-2xl font-bold text-[#1B2230]">
              Core Priority Modules
            </h2>
          </div>
          <p className="text-sm text-slate-600">
            The {coreModules.length} high-frequency grammar traps to eliminate first in written & oral exams.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {coreModules.map(renderModuleCard)}
        </div>
      </section>

      {/* Level-Up Expression Modules (3) */}
      <section>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Part 2 · Level Up Your Expression (A2 → B1/B2)
            </span>
            <h2 className="font-display text-2xl font-bold text-[#1B2230]">
              Expression Upgraders
            </h2>
          </div>
          <p className="text-sm text-slate-600">
            Modals, necessity, passive voice, comparatives, and future forms to write nuanced essays and presentations.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {levelUpModules.map(renderModuleCard)}
        </div>
      </section>
    </div>
  );
};
