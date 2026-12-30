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
  Zap,
} from 'lucide-react';
import { GRAMMAR_MODULES } from '../data/modules';
import { ALL_EXERCISES, getExercisesByModule } from '../data/exercises';
import { GrammarModule, StudentProgressState } from '../types';
import { ACCENT_STYLES, MODULE_STICKERS } from '../utils/theme';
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
  const methodologyModules = GRAMMAR_MODULES.filter((m) => m.tier === 'methodology');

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
    const sticker = MODULE_STICKERS[mod.id] || { emoji: '✨', vibe: 'Grammar Boost', shapeClass: 'rounded-3xl' };
    const mastery = getModuleMastery(mod.id);
    const isRecommended = progress.diagnostic?.weakModuleIds.includes(mod.id);
    const hasNotes = Boolean(progress.personalNotes[mod.id]?.trim());
    const lessonRead = Boolean(progress.readLessons[mod.id]);

    return (
      <div
        key={mod.id}
        className={`pop-card pop-card-hover ${sticker.shapeClass} overflow-hidden flex flex-col justify-between`}
      >
        <div>
          {/* Colorful Pop Header Strip */}
          <div className={`${accent.gradBg} px-5 py-4 border-b-2 border-[#1E1B4B] flex items-center justify-between gap-2`}>
            <div className="flex items-center gap-2.5">
              <div className="w-11 h-11 rounded-2xl bg-white border-2 border-[#1E1B4B] shadow-[0_3px_0_#1E1B4B] flex items-center justify-center text-xl shrink-0">
                {sticker.emoji}
              </div>
              <div className="leading-tight">
                <div className="inline-flex items-center gap-1.5">
                  <span className="px-2 py-0.5 rounded-full bg-[#1E1B4B] text-white text-[11px] font-extrabold">
                    #{mod.number}
                  </span>
                  {isRecommended && (
                    <span className="px-2 py-0.5 rounded-full bg-[#FFE066] text-[#1E1B4B] border border-[#1E1B4B] text-[10px] font-extrabold">
                      Focus next!
                    </span>
                  )}
                </div>
                <div className="font-hand text-base text-white drop-shadow-[0_1px_1px_rgba(30,27,75,0.45)] font-bold">
                  {sticker.vibe}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-full p-0.5 border-2 border-[#1E1B4B] shadow-[0_2px_0_#1E1B4B]">
              <ProgressRing percent={mastery.percent} size={48} strokeWidth={5} colorHex={accent.hex} />
            </div>
          </div>

          {/* Card Content */}
          <div className="p-5 pb-3">
            <h3 className="font-display font-extrabold text-lg text-[#1E1B4B] leading-snug mb-1.5">
              {mod.title}
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">{mod.tagline}</p>

            <div className="flex flex-wrap items-center gap-2 mt-3 text-xs font-semibold">
              <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                {mastery.done}/{mastery.total} mastered
              </span>
              {lessonRead && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Read
                </span>
              )}
              {hasNotes && (
                <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900">
                  ✏️ Notes
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="p-4 pt-2 grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => onOpenLesson(mod.id)}
            className="flex items-center justify-center gap-1 px-2 py-2.5 rounded-full text-xs font-bold bg-sky-50 border-2 border-[#1E1B4B]/20 text-[#1E1B4B] hover:border-[#1E1B4B] hover:bg-sky-100 transition-all cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5 text-sky-700" />
            <span>Lesson</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenFiche(mod.id)}
            className="flex items-center justify-center gap-1 px-2 py-2.5 rounded-full text-xs font-bold bg-[#FFF4CC] border-2 border-[#1E1B4B]/20 text-[#1E1B4B] hover:border-[#1E1B4B] hover:bg-[#FFE066] transition-all cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5 text-amber-800" />
            <span>Fiche</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenExerciseModule(mod.id)}
            className={`pop-btn flex items-center justify-center gap-1 px-2 py-2.5 rounded-full text-xs font-extrabold cursor-pointer ${accent.button}`}
          >
            <Dumbbell className="w-3.5 h-3.5" />
            <span>Play!</span>
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-10 animate-fade-in">
      {/* Vibrant Illustrated Hero Banner */}
      <section className="pop-card hero-pop-bg rounded-[32px] p-6 sm:p-8 overflow-hidden relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left Copy & CTAs */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-extrabold bg-[#FF5A5F] text-white border-2 border-[#1E1B4B] shadow-[0_2px_0_#1E1B4B] -rotate-1">
                <Sparkles className="w-3.5 h-3.5" />
                HIGH SCHOOL ENGLISH CLUB · A2 → B2
              </span>

              {!editingProfile ? (
                <button
                  type="button"
                  onClick={() => {
                    setNameInput(progress.profile.firstName);
                    setClassInput(progress.profile.className);
                    setEditingProfile(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-bold bg-white border-2 border-[#1E1B4B] text-[#1E1B4B] hover:bg-[#FFE066] transition-colors cursor-pointer"
                >
                  <UserCheck className="w-3.5 h-3.5 text-indigo-600" />
                  {progress.profile.firstName
                    ? `Hey ${progress.profile.firstName}${progress.profile.className ? ` · ${progress.profile.className}` : ''} 👋`
                    : 'Add your name & class 👋'}
                </button>
              ) : (
                <form onSubmit={handleSaveProfile} className="inline-flex flex-wrap items-center gap-1.5">
                  <input
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    placeholder="First name (e.g. Lucas)"
                    className="px-3 py-1 rounded-full border-2 border-[#1E1B4B] bg-white text-xs font-semibold w-36 focus:outline-none"
                  />
                  <input
                    type="text"
                    value={classInput}
                    onChange={(e) => setClassInput(e.target.value)}
                    placeholder="Class (e.g. 2nde B)"
                    className="px-3 py-1 rounded-full border-2 border-[#1E1B4B] bg-white text-xs font-semibold w-28 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1 rounded-full bg-[#4F46E5] text-white border-2 border-[#1E1B4B] text-xs font-bold cursor-pointer"
                  >
                    Save
                  </button>
                </form>
              )}
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-[#1E1B4B] tracking-tight leading-[1.08]">
              Level up your{' '}
              <span className="marker-highlight">English expression</span>{' '}
              without boring drills.
            </h1>

            <p className="text-[#1E1B4B]/75 text-base sm:text-lg leading-relaxed">
              Short visual <strong>Lessons</strong>, fun interactive <strong>Challenges</strong>,
              instant <strong>Feedback</strong>, and aesthetic <strong>Fiches Bristol</strong> where you can save your own notes!
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onStartDiagnostic}
                className="pop-btn inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#4F46E5] text-white text-sm font-extrabold hover:bg-indigo-700 cursor-pointer"
              >
                <Compass className="w-4 h-4" />
                <span>
                  {progress.diagnostic ? 'Retake 2-Min Quiz' : 'Start 2-Min Diagnostic'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onOpenMixedReview}
                className="pop-btn inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#FFE066] text-[#1E1B4B] text-sm font-extrabold hover:bg-amber-300 cursor-pointer"
              >
                <Zap className="w-4 h-4" />
                <span>Mixed Challenge</span>
              </button>

              {progress.mistakeLabIds.length > 0 && (
                <button
                  type="button"
                  onClick={onOpenMistakeLab}
                  className="pop-btn inline-flex items-center gap-2 px-4 py-3 rounded-full bg-[#FF5A5F] text-white text-sm font-extrabold cursor-pointer"
                >
                  <AlertTriangle className="w-4 h-4" />
                  <span>Mistake Lab ({progress.mistakeLabIds.length})</span>
                </button>
              )}
            </div>
          </div>

          {/* Right Bespoke Illustration + Mini Stats */}
          <div className="lg:col-span-5 space-y-3">
            <div className="relative rounded-3xl overflow-hidden border-2 border-[#1E1B4B] shadow-[0_5px_0_#1E1B4B] bg-[#FFFBF5]">
              <img
                src="./images/hero-studio.jpg"
                alt="English Expression Club creative study desk with London bus, headphones, notebooks and speech bubbles"
                className="w-full h-52 sm:h-60 object-cover"
              />
              <div className="absolute top-3 right-3 px-3 py-1 rounded-full bg-[#FFE066] border-2 border-[#1E1B4B] text-[#1E1B4B] text-xs font-extrabold rotate-2 shadow-[0_2px_0_#1E1B4B]">
                {GRAMMAR_MODULES.length} Modules · {totalExercises} Qs
              </div>
            </div>

            {/* Compact Joyful Stats Strip */}
            <div className="grid grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={onOpenFeedback}
                className="p-3 rounded-2xl bg-white border-2 border-[#1E1B4B] shadow-[0_3px_0_#1E1B4B] text-left hover:-translate-y-0.5 transition-transform cursor-pointer"
              >
                <div className="text-[11px] font-bold text-indigo-700">Mastery</div>
                <div className="font-display text-xl font-extrabold text-[#1E1B4B]">{overallPercent}%</div>
                <div className="text-[11px] text-slate-500">{masteredTotal}/{totalExercises}</div>
              </button>

              <button
                type="button"
                onClick={onOpenFeedback}
                className="p-3 rounded-2xl bg-[#FFF4CC] border-2 border-[#1E1B4B] shadow-[0_3px_0_#1E1B4B] text-left hover:-translate-y-0.5 transition-transform cursor-pointer"
              >
                <div className="text-[11px] font-bold text-amber-900">Best Streak</div>
                <div className="font-display text-xl font-extrabold text-[#1E1B4B]">🔥 {progress.bestStreak}</div>
                <div className="text-[11px] text-amber-900/70">in a row</div>
              </button>

              <button
                type="button"
                onClick={() => onOpenFiche(progress.pinnedFiches[0] || GRAMMAR_MODULES[0].id)}
                className="p-3 rounded-2xl bg-rose-50 border-2 border-[#1E1B4B] shadow-[0_3px_0_#1E1B4B] text-left hover:-translate-y-0.5 transition-transform cursor-pointer"
              >
                <div className="text-[11px] font-bold text-rose-700 flex items-center gap-1">
                  <Pin className="w-3 h-3" /> Pinned
                </div>
                <div className="font-display text-xl font-extrabold text-[#1E1B4B]">
                  {progress.pinnedFiches.length}
                </div>
                <div className="text-[11px] text-rose-800/70">Fiches</div>
              </button>
            </div>
          </div>
        </div>

        {/* Diagnostic Recommendation Banner */}
        {progress.diagnostic && (
          <div className="mt-6 pt-4 border-t-2 border-dashed border-[#1E1B4B]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-sm text-[#1E1B4B]">
              <span className="font-extrabold">
                🎯 Last Diagnostic: {progress.diagnostic.score}/{progress.diagnostic.total}.
              </span>{' '}
              {progress.diagnostic.weakModuleIds.length > 0 ? (
                <span>
                  Jump straight into:{' '}
                  <strong>
                    {progress.diagnostic.weakModuleIds
                      .map((id) => GRAMMAR_MODULES.find((m) => m.id === id)?.shortTitle)
                      .filter(Boolean)
                      .join(', ')}
                  </strong>
                  .
                </span>
              ) : (
                <span>Awesome score across all core foundations! Try the Level-Up Boosters below.</span>
              )}
            </div>
            <button
              type="button"
              onClick={onOpenFeedback}
              className="text-xs font-extrabold text-indigo-700 hover:underline whitespace-nowrap cursor-pointer"
            >
              See my full report →
            </button>
          </div>
        )}
      </section>

      {/* Core Priority Modules */}
      <section>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
          <div>
            <span className="inline-block font-hand text-xl font-bold text-[#FF5A5F] -rotate-1">
              Part 1 · Must-Know Foundations ✨
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1E1B4B]">
              Core Priority Modules
            </h2>
          </div>
          <p className="text-sm font-medium text-slate-600">
            The {coreModules.length} grammar essentials to crush classic traps in essays &amp; oral exams.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {coreModules.map(renderModuleCard)}
        </div>
      </section>

      {/* Level-Up Expression Modules */}
      <section>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
          <div>
            <span className="inline-block font-hand text-xl font-bold text-emerald-700 rotate-1">
              Part 2 · Sound Like a Natural B1/B2 Speaker 🚀
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1E1B4B]">
              Expression Upgraders
            </h2>
          </div>
          <p className="text-sm font-medium text-slate-600">
            Modals, necessity, passive voice, comparatives, and future forms to boost your grades.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {levelUpModules.map(renderModuleCard)}
        </div>
      </section>

      {/* Exam Methodology Modules */}
      <section>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
          <div>
            <span className="inline-block font-hand text-xl font-bold text-purple-700 -rotate-1">
              Part 3 · Oral &amp; Written Exam Toolkit 🖼️🔎
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1E1B4B]">
              Image Analysis &amp; Presentation Methodology
            </h2>
          </div>
          <p className="text-sm font-medium text-slate-600">
            Locate every detail accurately (on the right, at the bottom, in the foreground) and comment like a B2 candidate.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {methodologyModules.map(renderModuleCard)}
        </div>
      </section>
    </div>
  );
};
