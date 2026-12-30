import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  FileText,
  HelpCircle,
  Languages,
  RefreshCw,
  Shuffle,
  Sparkles,
  Trophy,
  X,
  XCircle,
} from 'lucide-react';
import { ALL_EXERCISES, DIAGNOSTIC_EXERCISES, getExercisesByModule } from '../data/exercises';
import { GRAMMAR_MODULES, getModuleById } from '../data/modules';
import { DiagnosticResult, ExerciseItem, StudentProgressState } from '../types';
import { isAnswerAccepted } from '../utils/storage';
import { ACCENT_STYLES, MODULE_STICKERS } from '../utils/theme';
import { AudioButton } from './AudioButton';
import { FicheBristolCard } from './FicheBristolCard';

export type PracticeMode = 'module' | 'diagnostic' | 'mixed' | 'mistake-lab';

interface ExercisesViewProps {
  mode: PracticeMode;
  selectedModuleId: string;
  onChangeMode: (mode: PracticeMode) => void;
  onSelectModule: (moduleId: string) => void;
  progress: StudentProgressState;
  onRecordAttempt: (exercise: ExerciseItem, correct: boolean) => void;
  onCompleteDiagnostic: (result: DiagnosticResult) => void;
  onUpdateNote: (moduleId: string, note: string) => void;
  onTogglePin: (moduleId: string) => void;
  onOpenLesson: (moduleId: string) => void;
  onOpenFiche: (moduleId: string) => void;
  onOpenFeedback: () => void;
}

interface SessionAnswer {
  exercise: ExerciseItem;
  userAnswer: string;
  correct: boolean;
}

function shuffleItems<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const EXERCISE_TYPE_LABELS: Record<ExerciseItem['type'], string> = {
  mcq: '🎯 Quick Choice',
  fill: '✏️ Fill the Blank',
  'spot-error': '🔍 Spot & Fix',
  rewrite: '✨ Rewrite Pro',
};

const PRAISE_LINES = [
  'Boom! Nailed it! 🔥',
  'Clean English! ✨',
  'Zero traps fallen for! 🎯',
  'Smooth grammar! ⚡',
  'Top-tier accuracy! 🏆',
];

export const ExercisesView: React.FC<ExercisesViewProps> = ({
  mode,
  selectedModuleId,
  onChangeMode,
  onSelectModule,
  progress,
  onRecordAttempt,
  onCompleteDiagnostic,
  onUpdateNote,
  onTogglePin,
  onOpenLesson,
  onOpenFiche,
  onOpenFeedback,
}) => {
  const [sessionNonce, setSessionNonce] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [textInput, setTextInput] = useState('');
  const [selectedSegmentIdx, setSelectedSegmentIdx] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [submitted, setSubmitted] = useState<{ correct: boolean; userAnswer: string } | null>(null);
  const [sessionAnswers, setSessionAnswers] = useState<SessionAnswer[]>([]);
  const [sessionFinished, setSessionFinished] = useState(false);
  const [peekFicheOpen, setPeekFicheOpen] = useState(false);

  const queue: ExerciseItem[] = useMemo(() => {
    if (mode === 'diagnostic') {
      return DIAGNOSTIC_EXERCISES;
    }
    if (mode === 'mixed') {
      return shuffleItems(ALL_EXERCISES).slice(0, 15);
    }
    if (mode === 'mistake-lab') {
      return ALL_EXERCISES.filter((ex) => progress.mistakeLabIds.includes(ex.id));
    }
    return getExercisesByModule(selectedModuleId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, selectedModuleId, sessionNonce]);

  useEffect(() => {
    setCurrentIndex(0);
    setTextInput('');
    setSelectedSegmentIdx(null);
    setShowHint(false);
    setSubmitted(null);
    setSessionAnswers([]);
    setSessionFinished(false);
  }, [mode, selectedModuleId, sessionNonce]);

  const currentExercise = queue[currentIndex];
  const currentModule = currentExercise ? getModuleById(currentExercise.moduleId) : undefined;
  const currentAccent = currentModule ? ACCENT_STYLES[currentModule.accent] : ACCENT_STYLES.indigo;
  const currentSticker = currentModule ? MODULE_STICKERS[currentModule.id] : undefined;
  const praiseText = PRAISE_LINES[currentIndex % PRAISE_LINES.length];

  const submitAnswer = (rawAnswer: string, forcedWrong = false) => {
    if (!currentExercise || submitted) return;
    const correct = !forcedWrong && isAnswerAccepted(rawAnswer, currentExercise.acceptedAnswers);
    setSubmitted({ correct, userAnswer: rawAnswer });
    setSessionAnswers((prev) => [...prev, { exercise: currentExercise, userAnswer: rawAnswer, correct }]);
    onRecordAttempt(currentExercise, correct);
  };

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!textInput.trim()) return;
    submitAnswer(textInput);
  };

  const handleSpotSegmentClick = (idx: number) => {
    if (submitted || !currentExercise) return;
    setSelectedSegmentIdx(idx);
  };

  const handleSpotFixSelect = (option: string) => {
    if (!currentExercise || submitted || selectedSegmentIdx === null) return;
    const pickedWrongSegment = selectedSegmentIdx !== currentExercise.errorSegmentIndex;
    const answerLabel = pickedWrongSegment
      ? `Clicked "${currentExercise.segments?.[selectedSegmentIdx]}" → ${option}`
      : option;
    submitAnswer(answerLabel, pickedWrongSegment);
  };

  const handleNext = () => {
    if (currentIndex + 1 < queue.length) {
      setCurrentIndex((i) => i + 1);
      setTextInput('');
      setSelectedSegmentIdx(null);
      setShowHint(false);
      setSubmitted(null);
    } else {
      setSessionFinished(true);
      if (mode === 'diagnostic') {
        const perModule: Record<string, { correct: number; total: number }> = {};
        for (const ans of sessionAnswers) {
          const mid = ans.exercise.moduleId;
          if (!perModule[mid]) perModule[mid] = { correct: 0, total: 0 };
          perModule[mid].total += 1;
          if (ans.correct) perModule[mid].correct += 1;
        }
        const weakModuleIds = Object.entries(perModule)
          .filter(([, stats]) => stats.correct < stats.total)
          .map(([mid]) => mid);
        const score = sessionAnswers.filter((a) => a.correct).length;
        onCompleteDiagnostic({
          completedAt: Date.now(),
          score,
          total: sessionAnswers.length,
          weakModuleIds,
          perModule,
        });
      }
    }
  };

  const restartSession = () => setSessionNonce((n) => n + 1);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Playful Illustrated Mode Switcher Header */}
      <div className="pop-card rounded-[28px] overflow-hidden bg-gradient-to-r from-rose-50/70 via-white to-amber-50/70">
        <div className="grid grid-cols-1 md:grid-cols-12 items-center border-b-2 border-[#1E1B4B]/15">
          <div className="md:col-span-8 p-5 space-y-3">
            <div>
              <span className="font-hand text-xl font-bold text-[#FF5A5F]">
                Grammar Arena ⚡
              </span>
              <h1 className="font-display text-2xl font-extrabold text-[#1E1B4B]">
                Choose Your Challenge Mode
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onChangeMode('module')}
                className={`pop-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-extrabold cursor-pointer ${
                  mode === 'module' ? 'bg-[#1E1B4B] text-white' : 'bg-white text-[#1E1B4B]'
                }`}
              >
                <BookOpen className="w-4 h-4" />
                <span>By Module</span>
              </button>

              <button
                type="button"
                onClick={() => onChangeMode('diagnostic')}
                className={`pop-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-extrabold cursor-pointer ${
                  mode === 'diagnostic' ? 'bg-[#4F46E5] text-white' : 'bg-indigo-100 text-indigo-950'
                }`}
              >
                <Compass className="w-4 h-4" />
                <span>2-Min Quiz ({DIAGNOSTIC_EXERCISES.length} Qs)</span>
              </button>

              <button
                type="button"
                onClick={() => onChangeMode('mixed')}
                className={`pop-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-extrabold cursor-pointer ${
                  mode === 'mixed' ? 'bg-emerald-500 text-white' : 'bg-emerald-100 text-emerald-950'
                }`}
              >
                <Shuffle className="w-4 h-4" />
                <span>Mixed (15 Qs)</span>
              </button>

              <button
                type="button"
                onClick={() => onChangeMode('mistake-lab')}
                className={`pop-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-extrabold cursor-pointer ${
                  mode === 'mistake-lab' ? 'bg-[#FF5A5F] text-white' : 'bg-rose-100 text-rose-950'
                }`}
              >
                <AlertTriangle className="w-4 h-4" />
                <span>Mistake Lab ({progress.mistakeLabIds.length})</span>
              </button>
            </div>
          </div>

          <div className="md:col-span-4 h-36 md:h-full border-t-2 md:border-t-0 md:border-l-2 border-[#1E1B4B] bg-[#FFFBF5]">
            <img
              src="./images/banner-exercises.jpg"
              alt="Trophy, lightning bolt, rocket pencil and stars pop illustration"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Module Pills + Quick-Peek Trigger */}
        <div className="p-4 bg-white/90 flex flex-col gap-3">
          {mode === 'module' && (
            <div className="flex flex-wrap items-center gap-1.5">
              {GRAMMAR_MODULES.map((m) => {
                const active = m.id === selectedModuleId;
                const acc = ACCENT_STYLES[m.accent];
                const st = MODULE_STICKERS[m.id];
                const items = getExercisesByModule(m.id);
                const done = items.filter((it) => progress.masteredIds[it.id]).length;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onSelectModule(m.id)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap border-2 transition-all cursor-pointer ${
                      active
                        ? `${acc.tabBg} ${acc.tabText} border-[#1E1B4B] shadow-[0_2px_0_#1E1B4B]`
                        : 'bg-[#FFFBF5] text-[#1E1B4B] border-[#1E1B4B]/20 hover:border-[#1E1B4B]'
                    }`}
                  >
                    <span>{st?.emoji ?? '✨'}</span>
                    <span>{m.shortTitle}</span>
                    <span
                      className={`ml-0.5 px-1.5 py-0.2 rounded-full text-[10px] font-extrabold ${
                        active ? 'bg-white/25 text-white' : 'bg-white text-slate-600'
                      }`}
                    >
                      {done}/{items.length}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {currentModule && !sessionFinished && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setPeekFicheOpen(true)}
                className="pop-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FFE066] text-[#1E1B4B] text-xs sm:text-sm font-extrabold cursor-pointer"
              >
                <FileText className="w-4 h-4" />
                <span>Quick-Peek Fiche Bristol #{currentModule.number} 📌</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Empty Mistake Lab Celebration */}
      {mode === 'mistake-lab' && queue.length === 0 ? (
        <div className="pop-card rounded-[32px] p-10 text-center max-w-xl mx-auto space-y-4">
          <div className="w-16 h-16 rounded-3xl bg-[#FFE066] border-2 border-[#1E1B4B] shadow-[0_4px_0_#1E1B4B] text-[#1E1B4B] flex items-center justify-center mx-auto">
            <Trophy className="w-8 h-8" />
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1E1B4B]">
            Mistake Lab is 100% Clear! 🎉
          </h2>
          <p className="text-sm font-medium text-slate-600">
            Any question you miss automatically lands here so you can retry it until you master the rule.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onChangeMode('mixed')}
              className="pop-btn px-5 py-2.5 rounded-full bg-[#4F46E5] text-white text-sm font-extrabold cursor-pointer"
            >
              Play Mixed Challenge 🎲
            </button>
            <button
              type="button"
              onClick={onOpenFeedback}
              className="pop-btn px-5 py-2.5 rounded-full bg-white text-[#1E1B4B] text-sm font-extrabold cursor-pointer"
            >
              View My Progress
            </button>
          </div>
        </div>
      ) : sessionFinished ? (
        /* Session Completion Summary */
        <div className="pop-card rounded-[32px] p-6 sm:p-8 max-w-3xl mx-auto space-y-6 animate-pop">
          {(() => {
            const correctCount = sessionAnswers.filter((a) => a.correct).length;
            const total = sessionAnswers.length;
            const pct = total ? Math.round((correctCount / total) * 100) : 0;
            const missed = sessionAnswers.filter((a) => !a.correct);
            const weakModules = Array.from(new Set(missed.map((m) => m.exercise.moduleId)))
              .map((id) => getModuleById(id))
              .filter(Boolean);

            return (
              <>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b-2 border-dashed border-[#1E1B4B]/20">
                  <div>
                    <div className="inline-flex items-center gap-1.5 font-hand text-xl font-bold text-[#4F46E5]">
                      <Sparkles className="w-4 h-4" />
                      <span>
                        {mode === 'diagnostic'
                          ? 'Diagnostic Complete!'
                          : mode === 'mixed'
                            ? 'Mixed Challenge Finished!'
                            : mode === 'mistake-lab'
                              ? 'Mistake Lab Complete!'
                              : 'Module Finished!'}
                      </span>
                    </div>
                    <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#1E1B4B]">
                      Score: {correctCount} / {total} ({pct}%) {pct >= 80 ? '🔥' : '✨'}
                    </h2>
                    <p className="text-sm font-medium text-slate-600 mt-1">
                      {pct >= 85
                        ? 'Huge energy! Your English grammar is super clean.'
                        : pct >= 60
                          ? 'Solid progress! Peek at the Fiches Bristol below to crush the last traps.'
                          : 'Awesome warm-up — now you know exactly which Fiches Bristol will boost your score fastest!'}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={restartSession}
                      className="pop-btn inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white text-[#1E1B4B] text-sm font-extrabold cursor-pointer"
                    >
                      <RefreshCw className="w-4 h-4" />
                      <span>Replay</span>
                    </button>
                    <button
                      type="button"
                      onClick={onOpenFeedback}
                      className="pop-btn inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#4F46E5] text-white text-sm font-extrabold cursor-pointer"
                    >
                      <span>My Report</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {weakModules.length > 0 && (
                  <div className="rounded-3xl bg-[#FFF4CC] border-2 border-[#1E1B4B] p-4 space-y-3">
                    <div className="font-hand text-xl font-bold text-[#1E1B4B]">
                      🎯 Your Recommended Fiches Bristol
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {weakModules.map((wm) => {
                        if (!wm) return null;
                        const st = MODULE_STICKERS[wm.id];
                        return (
                          <div
                            key={wm.id}
                            className="bg-white rounded-2xl border-2 border-[#1E1B4B] p-3 flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0 flex items-center gap-2">
                              <span className="text-lg">{st?.emoji ?? '✨'}</span>
                              <div className="text-sm font-extrabold text-[#1E1B4B] truncate">{wm.shortTitle}</div>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => onOpenFiche(wm.id)}
                                className="px-3 py-1.5 rounded-full bg-[#FFE066] border border-[#1E1B4B] text-[#1E1B4B] text-xs font-extrabold cursor-pointer"
                              >
                                Fiche
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  onSelectModule(wm.id);
                                  onChangeMode('module');
                                }}
                                className="px-3 py-1.5 rounded-full bg-[#4F46E5] text-white text-xs font-extrabold cursor-pointer"
                              >
                                Drill
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {missed.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="font-display font-extrabold text-base text-rose-700">
                      Added to Your Mistake Lab ({missed.length})
                    </h3>
                    <div className="space-y-2.5">
                      {missed.map((item, idx) => (
                        <div
                          key={idx}
                          className="rounded-2xl border-2 border-rose-300 bg-rose-50/60 p-4 space-y-1.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-extrabold text-rose-800">{item.exercise.errorLabelEn}</span>
                            <AudioButton text={item.exercise.audioText} label="Listen" />
                          </div>
                          <p className="text-sm font-bold text-[#1E1B4B]">{item.exercise.audioText}</p>
                          <p className="text-xs font-medium text-slate-700">{item.exercise.explanationEn}</p>
                          {progress.showFrenchTips && (
                            <p className="text-xs font-semibold text-indigo-800">FR : {item.exercise.explanationFr}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            );
          })()}
        </div>
      ) : currentExercise && currentModule ? (
        /* Active Interactive Exercise Card */
        <div className="max-w-3xl mx-auto">
          <div className="pop-card rounded-[32px] overflow-hidden">
            {/* Vibrant Progress Strip */}
            <div className="h-3 bg-slate-100 border-b-2 border-[#1E1B4B] w-full">
              <div
                className={`h-full transition-all duration-300 ${currentAccent.bar}`}
                style={{ width: `${((currentIndex + (submitted ? 1 : 0)) / queue.length) * 100}%` }}
              />
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              {/* Top Meta Row */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-extrabold border-2 border-[#1E1B4B] ${currentAccent.badge}`}>
                    {currentSticker?.emoji ?? '✨'} #{currentModule.number} · {currentModule.shortTitle}
                  </span>
                  <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-[#FFF4CC] border border-[#1E1B4B]/30 text-[#1E1B4B]">
                    {EXERCISE_TYPE_LABELS[currentExercise.type]}
                  </span>
                </div>

                <span className="px-3 py-1 rounded-full bg-[#1E1B4B] text-white text-xs font-extrabold">
                  {currentIndex + 1} / {queue.length}
                </span>
              </div>

              {/* Prompt & Sentence */}
              <div className="space-y-3">
                <p className="text-sm sm:text-base font-bold text-indigo-900">{currentExercise.prompt}</p>

                {currentExercise.type !== 'spot-error' && currentExercise.sentence && (
                  <div className="rounded-3xl bg-[#FFFBF5] border-2 border-[#1E1B4B] p-5 flex items-start justify-between gap-3 shadow-[0_3px_0_rgba(30,27,75,0.12)]">
                    <p className="text-lg sm:text-2xl font-bold text-[#1E1B4B] leading-relaxed">
                      {currentExercise.sentence.split('___').map((part, idx, arr) => (
                        <React.Fragment key={idx}>
                          {part}
                          {idx < arr.length - 1 && (
                            <span
                              className={`inline-block mx-1.5 px-3 py-0.5 rounded-xl text-base sm:text-xl font-extrabold border-2 ${
                                submitted
                                  ? submitted.correct
                                    ? 'bg-emerald-200 text-emerald-950 border-emerald-600'
                                    : 'bg-rose-200 text-rose-950 border-rose-600'
                                  : 'bg-[#FFE066] text-[#1E1B4B] border-[#1E1B4B]'
                              }`}
                            >
                              {submitted ? currentExercise.acceptedAnswers[0] : '______'}
                            </span>
                          )}
                        </React.Fragment>
                      ))}
                    </p>
                    {submitted && <AudioButton text={currentExercise.audioText} className="shrink-0" />}
                  </div>
                )}

                {/* SPOT THE ERROR interactive clickable sentence */}
                {currentExercise.type === 'spot-error' && currentExercise.segments && (
                  <div className="space-y-4">
                    <div className="rounded-3xl bg-[#FFFBF5] border-2 border-[#1E1B4B] p-5">
                      <div className="font-hand text-lg font-bold text-[#FF5A5F] mb-3">
                        Step 1 · Tap the word with the grammar mistake 👇
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {currentExercise.segments.map((seg, idx) => {
                          const isSelected = selectedSegmentIdx === idx;
                          const isActualError = idx === currentExercise.errorSegmentIndex;
                          let style =
                            'bg-white border-[#1E1B4B]/25 text-[#1E1B4B] hover:border-[#1E1B4B] hover:bg-[#FFE066]/40';
                          if (submitted) {
                            if (isActualError) {
                              style = 'bg-emerald-200 border-emerald-600 text-emerald-950';
                            } else if (isSelected && !isActualError) {
                              style = 'bg-rose-200 border-rose-600 text-rose-950 line-through';
                            } else {
                              style = 'bg-white/60 border-slate-200 text-slate-400';
                            }
                          } else if (isSelected) {
                            style = 'bg-[#4F46E5] border-[#1E1B4B] text-white shadow-[0_3px_0_#1E1B4B] -translate-y-0.5';
                          }

                          return (
                            <button
                              key={idx}
                              type="button"
                              disabled={Boolean(submitted)}
                              onClick={() => handleSpotSegmentClick(idx)}
                              className={`px-3.5 py-2 rounded-2xl border-2 text-base sm:text-lg font-bold transition-all cursor-pointer disabled:cursor-default ${style}`}
                            >
                              {seg}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {selectedSegmentIdx !== null && currentExercise.fixOptions && !submitted && (
                      <div className="rounded-3xl bg-indigo-50 border-2 border-[#1E1B4B] p-4 space-y-2.5 animate-fade-in">
                        <div className="text-xs font-extrabold text-indigo-950">
                          Step 2 · Swap “{currentExercise.segments[selectedSegmentIdx]}” with:
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {currentExercise.fixOptions.map((opt) => (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => handleSpotFixSelect(opt)}
                              className="pop-btn px-4 py-3 rounded-2xl bg-white text-left text-sm font-extrabold text-[#1E1B4B] hover:bg-[#FFE066] cursor-pointer"
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* MULTIPLE CHOICE OPTIONS */}
              {currentExercise.type === 'mcq' && currentExercise.options && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {currentExercise.options.map((opt) => {
                    const isRight = isAnswerAccepted(opt, currentExercise.acceptedAnswers);
                    const isPicked = submitted?.userAnswer === opt;
                    let btnStyle =
                      'pop-btn bg-white text-[#1E1B4B] hover:bg-[#FFF4CC]';
                    if (submitted) {
                      if (isRight) {
                        btnStyle = 'border-2 border-emerald-600 bg-emerald-100 text-emerald-950 shadow-[0_3px_0_#059669]';
                      } else if (isPicked && !isRight) {
                        btnStyle = 'border-2 border-rose-600 bg-rose-100 text-rose-950';
                      } else {
                        btnStyle = 'border-2 border-slate-200 bg-slate-50 text-slate-400';
                      }
                    }

                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={Boolean(submitted)}
                        onClick={() => submitAnswer(opt)}
                        className={`px-4 py-3.5 rounded-2xl text-left text-sm sm:text-base font-extrabold transition-all flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default ${btnStyle}`}
                      >
                        <span>{opt}</span>
                        {submitted && isRight && <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />}
                        {submitted && isPicked && !isRight && <XCircle className="w-5 h-5 text-rose-600 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* FILL-IN-THE-BLANK OR REWRITE INPUT */}
              {(currentExercise.type === 'fill' || currentExercise.type === 'rewrite') && !submitted && (
                <form onSubmit={handleTextSubmit} className="space-y-3">
                  <input
                    type="text"
                    value={textInput}
                    onChange={(e) => setTextInput(e.target.value)}
                    autoFocus
                    placeholder={
                      currentExercise.type === 'fill'
                        ? 'Type your answer and press Enter...'
                        : 'Type the corrected sentence and press Enter...'
                    }
                    className="w-full px-4 py-3.5 rounded-2xl border-2 border-[#1E1B4B] bg-white text-base font-bold text-[#1E1B4B] focus:outline-none focus:ring-4 focus:ring-[#FFE066]"
                  />
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setShowHint((h) => !h)}
                      className="inline-flex items-center gap-1.5 text-xs font-extrabold text-indigo-700 hover:underline cursor-pointer"
                    >
                      <HelpCircle className="w-4 h-4" />
                      <span>{showHint ? 'Hide Hint' : 'Need a Hint? 💡'}</span>
                    </button>

                    <button
                      type="submit"
                      disabled={!textInput.trim()}
                      className={`pop-btn px-6 py-2.5 rounded-full text-sm font-extrabold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${currentAccent.button}`}
                    >
                      Check Answer ✓
                    </button>
                  </div>
                </form>
              )}

              {/* Hint / Quick-Peek Footer for MCQ & Spot-Error */}
              {(currentExercise.type === 'mcq' || currentExercise.type === 'spot-error') && !submitted && (
                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={() => setShowHint((h) => !h)}
                    className="inline-flex items-center gap-1.5 text-xs font-extrabold text-indigo-700 hover:underline cursor-pointer"
                  >
                    <HelpCircle className="w-4 h-4" />
                    <span>{showHint ? 'Hide Hint' : 'Need a Hint? 💡'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPeekFicheOpen(true)}
                    className="inline-flex items-center gap-1 text-xs font-extrabold text-amber-800 hover:underline cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Peek Fiche #{currentModule.number}</span>
                  </button>
                </div>
              )}

              {/* Revealed Hint Box */}
              {showHint && !submitted && (currentExercise.hintEn || currentExercise.hintFr) && (
                <div className="rounded-2xl bg-[#FFF4CC] border-2 border-[#1E1B4B] px-4 py-3 text-xs sm:text-sm text-[#1E1B4B] space-y-1 animate-fade-in">
                  {currentExercise.hintEn && (
                    <p>
                      <strong>💡 Hint:</strong> {currentExercise.hintEn}
                    </p>
                  )}
                  {progress.showFrenchTips && currentExercise.hintFr && (
                    <p className="text-indigo-900 font-semibold">
                      <strong>Indice FR :</strong> {currentExercise.hintFr}
                    </p>
                  )}
                </div>
              )}

              {/* INSTANT FEEDBACK BOX */}
              {submitted && (
                <div
                  className={`rounded-3xl border-2 border-[#1E1B4B] p-5 space-y-3 animate-pop shadow-[0_4px_0_#1E1B4B] ${
                    submitted.correct ? 'bg-emerald-100/90' : 'bg-rose-100/90'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-display font-extrabold text-lg">
                      {submitted.correct ? (
                        <>
                          <CheckCircle2 className="w-6 h-6 text-emerald-700" />
                          <span className="text-emerald-950">{praiseText}</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-6 h-6 text-rose-700" />
                          <span className="text-rose-950">Almost! Saved to your Mistake Lab 💪</span>
                        </>
                      )}
                    </div>
                    <AudioButton text={currentExercise.audioText} label="Listen" />
                  </div>

                  {!submitted.correct && (
                    <div className="text-sm bg-white rounded-2xl px-4 py-2.5 border-2 border-rose-300">
                      <span className="text-slate-500 font-semibold">Correct answer: </span>
                      <strong className="text-emerald-800">{currentExercise.acceptedAnswers[0]}</strong>
                      <div className="text-xs text-slate-600 mt-1 italic">“{currentExercise.audioText}”</div>
                    </div>
                  )}

                  <div className="text-sm text-[#1E1B4B] font-semibold leading-relaxed">
                    <strong>Why?</strong> {currentExercise.explanationEn}
                  </div>

                  {progress.showFrenchTips && (
                    <div className="text-xs sm:text-sm text-indigo-950 bg-white/85 rounded-2xl px-3.5 py-2.5 border border-indigo-200 flex items-start gap-2">
                      <Languages className="w-4 h-4 shrink-0 mt-0.5 text-indigo-700" />
                      <span>
                        <strong>Explication FR :</strong> {currentExercise.explanationFr}
                      </span>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setPeekFicheOpen(true)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FFE066] border-2 border-[#1E1B4B] text-[#1E1B4B] text-xs font-extrabold cursor-pointer"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>Fiche #{currentModule.number}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenLesson(currentModule.id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border-2 border-[#1E1B4B] text-[#1E1B4B] text-xs font-extrabold cursor-pointer"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>Lesson</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={handleNext}
                      className="pop-btn inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#1E1B4B] text-white text-sm font-extrabold hover:bg-[#4F46E5] cursor-pointer"
                    >
                      <span>{currentIndex + 1 < queue.length ? 'Next Question' : 'See My Score'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : null}

      {/* QUICK-PEEK FICHE BRISTOL SLIDE-OVER DRAWER */}
      {peekFicheOpen && currentModule && (
        <div
          className="fixed inset-0 z-50 bg-[#1E1B4B]/50 backdrop-blur-xs flex justify-end no-print"
          onClick={() => setPeekFicheOpen(false)}
        >
          <div
            className="w-full max-w-xl bg-[#FFFBF5] h-full overflow-y-auto p-4 sm:p-6 shadow-2xl space-y-4 animate-fade-in border-l-2 border-[#1E1B4B]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <div className="font-hand text-lg font-bold text-amber-800">
                  Quick-Peek Revision Card 📌
                </div>
                <h3 className="font-display text-xl font-extrabold text-[#1E1B4B]">
                  Fiche Bristol #{currentModule.number}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close Quick-Peek Fiche Bristol"
                onClick={() => setPeekFicheOpen(false)}
                className="p-2 rounded-full bg-white border-2 border-[#1E1B4B] text-[#1E1B4B] hover:bg-[#FFE066] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <FicheBristolCard
              mod={currentModule}
              showFrenchTips={progress.showFrenchTips}
              personalNote={progress.personalNotes[currentModule.id] || ''}
              onChangeNote={(val) => onUpdateNote(currentModule.id, val)}
              isPinned={progress.pinnedFiches.includes(currentModule.id)}
              onTogglePin={() => onTogglePin(currentModule.id)}
              compact
            />

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => {
                  setPeekFicheOpen(false);
                  onOpenFiche(currentModule.id);
                }}
                className="text-xs font-extrabold text-indigo-700 hover:underline cursor-pointer"
              >
                Open full Fiches Bristol deck →
              </button>
              <button
                type="button"
                onClick={() => setPeekFicheOpen(false)}
                className="pop-btn px-5 py-2 rounded-full bg-[#4F46E5] text-white text-xs font-extrabold cursor-pointer"
              >
                Back to Exercise
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
