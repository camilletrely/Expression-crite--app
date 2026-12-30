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
import { ACCENT_STYLES } from '../utils/theme';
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
  mcq: 'Multiple Choice',
  fill: 'Fill in the Blank',
  'spot-error': 'Spot & Fix the Mistake',
  rewrite: 'Sentence Rewrite',
};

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

  // Build the active queue of questions whenever mode, module, or restart nonce changes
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
    // Intentionally exclude progress.mistakeLabIds when mid-session in mistake-lab unless nonce resets
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, selectedModuleId, sessionNonce]);

  // Reset question UI whenever mode/module/restart changes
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
      {/* Mode Switcher Bar */}
      <div className="bg-white rounded-3xl border border-[#E5DFD3] p-4 sm:p-5 shadow-2xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onChangeMode('module')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                mode === 'module'
                  ? 'bg-[#1B2230] text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>By Module</span>
            </button>

            <button
              type="button"
              onClick={() => onChangeMode('diagnostic')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                mode === 'diagnostic'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-indigo-50 text-indigo-800 border border-indigo-200 hover:bg-indigo-100'
              }`}
            >
              <Compass className="w-4 h-4" />
              <span>2-Min Diagnostic ({DIAGNOSTIC_EXERCISES.length} Qs)</span>
            </button>

            <button
              type="button"
              onClick={() => onChangeMode('mixed')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                mode === 'mixed'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-emerald-50 text-emerald-900 border border-emerald-200 hover:bg-emerald-100'
              }`}
            >
              <Shuffle className="w-4 h-4" />
              <span>Mixed Review (15 Qs)</span>
            </button>

            <button
              type="button"
              onClick={() => onChangeMode('mistake-lab')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                mode === 'mistake-lab'
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'bg-rose-50 text-rose-800 border border-rose-200 hover:bg-rose-100'
              }`}
            >
              <AlertTriangle className="w-4 h-4" />
              <span>Mistake Lab ({progress.mistakeLabIds.length})</span>
            </button>
          </div>

          {currentModule && !sessionFinished && (
            <button
              type="button"
              onClick={() => setPeekFicheOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 text-xs sm:text-sm font-bold hover:bg-amber-100 transition-colors cursor-pointer"
            >
              <FileText className="w-4 h-4 text-amber-700" />
              <span>Quick-Peek Fiche Bristol</span>
            </button>
          )}
        </div>

        {/* Module Pills when in Module Mode */}
        {mode === 'module' && (
          <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
            {GRAMMAR_MODULES.map((m) => {
              const active = m.id === selectedModuleId;
              const acc = ACCENT_STYLES[m.accent];
              const items = getExercisesByModule(m.id);
              const done = items.filter((it) => progress.masteredIds[it.id]).length;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onSelectModule(m.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap border transition-all cursor-pointer ${
                    active
                      ? `${acc.tabBg} ${acc.tabText} border-transparent shadow-2xs`
                      : 'bg-[#FAF8F4] text-slate-700 border-[#E5DFD3] hover:bg-slate-100'
                  }`}
                >
                  <span className="font-mono opacity-80">#{m.number}</span>
                  <span>{m.shortTitle}</span>
                  <span
                    className={`ml-0.5 px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                      active ? 'bg-white/20 text-white' : 'bg-white text-slate-600'
                    }`}
                  >
                    {done}/{items.length}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Empty Mistake Lab Celebration */}
      {mode === 'mistake-lab' && queue.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#E5DFD3] p-10 text-center max-w-xl mx-auto space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
            <Trophy className="w-7 h-7" />
          </div>
          <h2 className="font-display text-2xl font-bold text-[#1B2230]">
            Your Mistake Lab is Clear!
          </h2>
          <p className="text-sm text-slate-600">
            Any question you miss in a practice session or diagnostic will automatically appear here so you can drill it until it sticks.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => onChangeMode('mixed')}
              className="px-4 py-2.5 rounded-xl bg-[#1B2230] text-white text-sm font-semibold hover:bg-indigo-700 cursor-pointer"
            >
              Try a Mixed Review Challenge
            </button>
            <button
              type="button"
              onClick={onOpenFeedback}
              className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-800 text-sm font-semibold hover:bg-slate-200 cursor-pointer"
            >
              View Progress Report
            </button>
          </div>
        </div>
      ) : sessionFinished ? (
        /* Session Completion & Feedback Summary */
        <div className="bg-white rounded-3xl border border-[#E5DFD3] p-6 sm:p-8 max-w-3xl mx-auto space-y-6 shadow-sm">
          {(() => {
            const correctCount = sessionAnswers.filter((a) => a.correct).length;
            const total = sessionAnswers.length;
            const pct = total ? Math.round((correctCount / total) * 100) : 0;
            const missed = sessionAnswers.filter((a) => !a.correct);

            // Group missed by module for Diagnostic Study Plan
            const weakModules = Array.from(new Set(missed.map((m) => m.exercise.moduleId)))
              .map((id) => getModuleById(id))
              .filter(Boolean);

            return (
              <>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E5DFD3]">
                  <div>
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-700 mb-1">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>
                        {mode === 'diagnostic'
                          ? 'Diagnostic Complete'
                          : mode === 'mixed'
                            ? 'Mixed Challenge Complete'
                            : mode === 'mistake-lab'
                              ? 'Mistake Lab Session Complete'
                              : 'Module Practice Complete'}
                      </span>
                    </div>
                    <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1B2230]">
                      You scored {correctCount} / {total} ({pct}%)
                    </h2>
                    <p className="text-sm text-slate-600 mt-1">
                      {pct >= 85
                        ? 'Excellent control! Your grammar foundations are looking sharp.'
                        : pct >= 60
                          ? 'Good momentum! Review the highlighted traps below and check their Fiches Bristol.'
                          : 'Great starting point — now you know exactly which Fiches Bristol to focus on!'}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={restartSession}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-100 text-slate-800 text-sm font-semibold hover:bg-slate-200 cursor-pointer"
                    >
                      <RefreshCw className="w-4 h-4" />
                      <span>Practice Again</span>
                    </button>
                    <button
                      type="button"
                      onClick={onOpenFeedback}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#1B2230] text-white text-sm font-semibold hover:bg-indigo-700 cursor-pointer"
                    >
                      <span>Full Report</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Personalized Study Plan after Diagnostic or whenever traps exist */}
                {weakModules.length > 0 && (
                  <div className="rounded-2xl bg-amber-50/80 border border-amber-200 p-4 space-y-3">
                    <div className="text-xs font-bold uppercase tracking-wider text-amber-900">
                      Recommended Next Steps (Jump Directly to Your Fiches Bristol)
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {weakModules.map((wm) => {
                        if (!wm) return null;
                        return (
                          <div
                            key={wm.id}
                            className="bg-white rounded-xl border border-amber-200 p-3 flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-mono text-slate-400">#{wm.number}</div>
                              <div className="text-sm font-bold text-[#1B2230] truncate">{wm.shortTitle}</div>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => onOpenFiche(wm.id)}
                                className="px-2.5 py-1.5 rounded-lg bg-amber-100 text-amber-950 text-xs font-semibold hover:bg-amber-200 cursor-pointer"
                              >
                                Fiche
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  onSelectModule(wm.id);
                                  onChangeMode('module');
                                }}
                                className="px-2.5 py-1.5 rounded-lg bg-[#1B2230] text-white text-xs font-semibold hover:bg-indigo-700 cursor-pointer"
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

                {/* Review Missed Items */}
                {missed.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="font-bold text-sm uppercase tracking-wider text-slate-500">
                      Questions Added to Mistake Lab ({missed.length})
                    </h3>
                    <div className="space-y-2.5">
                      {missed.map((item, idx) => (
                        <div
                          key={idx}
                          className="rounded-2xl border border-rose-200 bg-rose-50/40 p-4 space-y-1.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-rose-800">{item.exercise.errorLabelEn}</span>
                            <AudioButton text={item.exercise.audioText} label="Listen" />
                          </div>
                          <p className="text-sm font-semibold text-[#1B2230]">{item.exercise.audioText}</p>
                          <p className="text-xs text-slate-600">{item.exercise.explanationEn}</p>
                          {progress.showFrenchTips && (
                            <p className="text-xs text-indigo-800">FR : {item.exercise.explanationFr}</p>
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
          <div className="bg-white rounded-3xl border border-[#E5DFD3] shadow-sm overflow-hidden">
            {/* Progress Strip */}
            <div className="h-1.5 bg-slate-100 w-full">
              <div
                className={`h-full transition-all duration-300 ${currentAccent.bar}`}
                style={{ width: `${((currentIndex + (submitted ? 1 : 0)) / queue.length) * 100}%` }}
              />
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              {/* Top Meta Row */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${currentAccent.badge}`}>
                    #{currentModule.number} · {currentModule.shortTitle}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700">
                    {EXERCISE_TYPE_LABELS[currentExercise.type]}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold font-mono text-slate-500">
                    Question {currentIndex + 1} / {queue.length}
                  </span>
                </div>
              </div>

              {/* Prompt & Sentence */}
              <div className="space-y-3">
                <p className="text-sm font-semibold text-slate-600">{currentExercise.prompt}</p>

                {currentExercise.type !== 'spot-error' && currentExercise.sentence && (
                  <div className="rounded-2xl bg-[#FAF8F4] border border-[#E5DFD3] p-5 flex items-start justify-between gap-3">
                    <p className="text-lg sm:text-xl font-semibold text-[#1B2230] leading-relaxed">
                      {currentExercise.sentence.split('___').map((part, idx, arr) => (
                        <React.Fragment key={idx}>
                          {part}
                          {idx < arr.length - 1 && (
                            <span
                              className={`inline-block mx-1 px-2.5 py-0.5 rounded-lg font-mono text-base border-b-2 ${
                                submitted
                                  ? submitted.correct
                                    ? 'bg-emerald-100 text-emerald-900 border-emerald-500'
                                    : 'bg-rose-100 text-rose-900 border-rose-500'
                                  : 'bg-white text-indigo-700 border-indigo-400'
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
                    <div className="rounded-2xl bg-[#FAF8F4] border border-[#E5DFD3] p-5">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-3">
                        Step 1 · Click the word containing the grammar mistake:
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {currentExercise.segments.map((seg, idx) => {
                          const isSelected = selectedSegmentIdx === idx;
                          const isActualError = idx === currentExercise.errorSegmentIndex;
                          let style =
                            'bg-white border-slate-200 text-[#1B2230] hover:border-indigo-400 hover:bg-indigo-50/50';
                          if (submitted) {
                            if (isActualError) {
                              style = 'bg-emerald-100 border-emerald-500 text-emerald-950 ring-2 ring-emerald-200';
                            } else if (isSelected && !isActualError) {
                              style = 'bg-rose-100 border-rose-500 text-rose-950 line-through';
                            } else {
                              style = 'bg-white/60 border-slate-200 text-slate-400';
                            }
                          } else if (isSelected) {
                            style = 'bg-indigo-600 border-indigo-600 text-white shadow-xs';
                          }

                          return (
                            <button
                              key={idx}
                              type="button"
                              disabled={Boolean(submitted)}
                              onClick={() => handleSpotSegmentClick(idx)}
                              className={`px-3 py-2 rounded-xl border text-base sm:text-lg font-semibold transition-all cursor-pointer disabled:cursor-default ${style}`}
                            >
                              {seg}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {selectedSegmentIdx !== null && currentExercise.fixOptions && !submitted && (
                      <div className="rounded-2xl bg-indigo-50/60 border border-indigo-200 p-4 space-y-2.5 animate-fade-in">
                        <div className="text-xs font-bold text-indigo-900">
                          Step 2 · Replace “{currentExercise.segments[selectedSegmentIdx]}” with:
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {currentExercise.fixOptions.map((opt) => (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => handleSpotFixSelect(opt)}
                              className="px-4 py-2.5 rounded-xl bg-white border border-indigo-200 text-left text-sm font-semibold text-[#1B2230] hover:bg-indigo-600 hover:text-white hover:border-indigo-600 transition-all cursor-pointer"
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
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {currentExercise.options.map((opt) => {
                    const isRight = isAnswerAccepted(opt, currentExercise.acceptedAnswers);
                    const isPicked = submitted?.userAnswer === opt;
                    let btnStyle =
                      'bg-white border-[#E5DFD3] text-[#1B2230] hover:border-indigo-400 hover:bg-indigo-50/40';
                    if (submitted) {
                      if (isRight) {
                        btnStyle = 'bg-emerald-50 border-emerald-500 text-emerald-950 ring-2 ring-emerald-200';
                      } else if (isPicked && !isRight) {
                        btnStyle = 'bg-rose-50 border-rose-500 text-rose-950';
                      } else {
                        btnStyle = 'bg-slate-50 border-slate-200 text-slate-400';
                      }
                    }

                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={Boolean(submitted)}
                        onClick={() => submitAnswer(opt)}
                        className={`px-4 py-3.5 rounded-2xl border text-left text-sm sm:text-base font-semibold transition-all flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default ${btnStyle}`}
                      >
                        <span>{opt}</span>
                        {submitted && isRight && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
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
                        ? 'Type the missing word(s) and press Enter...'
                        : 'Type the corrected full sentence and press Enter...'
                    }
                    className="w-full px-4 py-3.5 rounded-2xl border-2 border-slate-200 bg-white text-base font-medium text-[#1B2230] focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                  />
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setShowHint((h) => !h)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-indigo-700 cursor-pointer"
                    >
                      <HelpCircle className="w-4 h-4" />
                      <span>{showHint ? 'Hide Hint' : 'Need a Hint?'}</span>
                    </button>

                    <button
                      type="submit"
                      disabled={!textInput.trim()}
                      className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${currentAccent.button}`}
                    >
                      Check Answer
                    </button>
                  </div>
                </form>
              )}

              {/* Optional Hint Trigger for MCQ / Spot-Error */}
              {(currentExercise.type === 'mcq' || currentExercise.type === 'spot-error') && !submitted && (
                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={() => setShowHint((h) => !h)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-indigo-700 cursor-pointer"
                  >
                    <HelpCircle className="w-4 h-4" />
                    <span>{showHint ? 'Hide Hint' : 'Need a Hint?'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPeekFicheOpen(true)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-amber-800 hover:text-amber-950 cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Peek Fiche #{currentModule.number}</span>
                  </button>
                </div>
              )}

              {/* Revealed Hint Box */}
              {showHint && !submitted && (currentExercise.hintEn || currentExercise.hintFr) && (
                <div className="rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs sm:text-sm text-amber-950 space-y-1 animate-fade-in">
                  {currentExercise.hintEn && (
                    <p>
                      <strong>Hint:</strong> {currentExercise.hintEn}
                    </p>
                  )}
                  {progress.showFrenchTips && currentExercise.hintFr && (
                    <p className="text-indigo-900">
                      <strong>Indice FR :</strong> {currentExercise.hintFr}
                    </p>
                  )}
                </div>
              )}

              {/* INSTANT FEEDBACK BOX */}
              {submitted && (
                <div
                  className={`rounded-2xl border p-5 space-y-3 animate-fade-in ${
                    submitted.correct
                      ? 'bg-emerald-50/90 border-emerald-300'
                      : 'bg-rose-50/90 border-rose-300'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-bold text-base">
                      {submitted.correct ? (
                        <>
                          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                          <span className="text-emerald-950">Spot on! Well done.</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-5 h-5 text-rose-600" />
                          <span className="text-rose-950">Not quite — added to your Mistake Lab.</span>
                        </>
                      )}
                    </div>
                    <AudioButton text={currentExercise.audioText} label="Hear full sentence" />
                  </div>

                  {!submitted.correct && (
                    <div className="text-sm bg-white/90 rounded-xl px-3.5 py-2.5 border border-rose-200">
                      <span className="text-slate-500">Correct answer: </span>
                      <strong className="text-emerald-800">{currentExercise.acceptedAnswers[0]}</strong>
                      <div className="text-xs text-slate-600 mt-1 italic">“{currentExercise.audioText}”</div>
                    </div>
                  )}

                  <div className="text-sm text-slate-800 leading-relaxed">
                    <strong>Why?</strong> {currentExercise.explanationEn}
                  </div>

                  {progress.showFrenchTips && (
                    <div className="text-xs sm:text-sm text-indigo-900 bg-white/70 rounded-xl px-3.5 py-2.5 border border-indigo-200/70 flex items-start gap-2">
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
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-amber-300 text-amber-950 text-xs font-semibold hover:bg-amber-50 cursor-pointer"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>Review Fiche #{currentModule.number}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenLesson(currentModule.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>Open Lesson</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={handleNext}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#1B2230] text-white text-sm font-semibold hover:bg-indigo-700 transition-colors cursor-pointer"
                    >
                      <span>{currentIndex + 1 < queue.length ? 'Next Question' : 'See Session Summary'}</span>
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
          className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex justify-end no-print"
          onClick={() => setPeekFicheOpen(false)}
        >
          <div
            className="w-full max-w-xl bg-[#F7F4EE] h-full overflow-y-auto p-4 sm:p-6 shadow-2xl space-y-4 animate-fade-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
                  Quick-Peek Revision Card
                </div>
                <h3 className="font-display text-lg font-bold text-[#1B2230]">
                  Fiche Bristol #{currentModule.number}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close Quick-Peek Fiche Bristol"
                onClick={() => setPeekFicheOpen(false)}
                className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-slate-900 cursor-pointer"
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
                className="text-xs font-bold text-indigo-700 hover:underline cursor-pointer"
              >
                Open full Fiches Bristol library →
              </button>
              <button
                type="button"
                onClick={() => setPeekFicheOpen(false)}
                className="px-4 py-2 rounded-xl bg-[#1B2230] text-white text-xs font-semibold hover:bg-indigo-700 cursor-pointer"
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
