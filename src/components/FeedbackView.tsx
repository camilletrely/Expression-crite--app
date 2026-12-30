import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Check,
  Copy,
  Download,
  Dumbbell,
  FileText,
  Printer,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { ALL_EXERCISES, getExercisesByModule } from '../data/exercises';
import { GRAMMAR_MODULES, getModuleById } from '../data/modules';
import { StudentProgressState } from '../types';
import { generateVerificationCode } from '../utils/storage';
import { ACCENT_STYLES } from '../utils/theme';
import { ProgressRing } from './ProgressRing';

interface FeedbackViewProps {
  progress: StudentProgressState;
  onUpdateProfile: (firstName: string, className: string) => void;
  onResetProgress: () => void;
  onOpenFiche: (moduleId: string) => void;
  onPracticeModule: (moduleId: string) => void;
  onOpenMistakeLab: () => void;
}

export const FeedbackView: React.FC<FeedbackViewProps> = ({
  progress,
  onUpdateProfile,
  onResetProgress,
  onOpenFiche,
  onPracticeModule,
  onOpenMistakeLab,
}) => {
  const [copied, setCopied] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const totalExercises = ALL_EXERCISES.length;
  const masteredCount = ALL_EXERCISES.filter((e) => progress.masteredIds[e.id]).length;
  const overallPercent = Math.round((masteredCount / totalExercises) * 100);

  const totalAttempts = progress.attempts.length;
  const correctAttempts = progress.attempts.filter((a) => a.correct).length;
  const accuracyPercent = totalAttempts ? Math.round((correctAttempts / totalAttempts) * 100) : 0;

  // Detect recurring grammar traps from incorrect attempts
  const errorPatterns = useMemo(() => {
    const map = new Map<
      string,
      { tag: string; labelEn: string; labelFr: string; moduleId: string; count: number }
    >();
    for (const att of progress.attempts) {
      if (att.correct) continue;
      const existing = map.get(att.errorTag);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(att.errorTag, {
          tag: att.errorTag,
          labelEn: att.errorLabelEn,
          labelFr: att.errorLabelFr,
          moduleId: att.moduleId,
          count: 1,
        });
      }
    }
    return Array.from(map.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [progress.attempts]);

  const moduleBreakdown = useMemo(() => {
    return GRAMMAR_MODULES.map((mod) => {
      const items = getExercisesByModule(mod.id);
      const done = items.filter((i) => progress.masteredIds[i.id]).length;
      const pct = items.length ? Math.round((done / items.length) * 100) : 0;
      const modAttempts = progress.attempts.filter((a) => a.moduleId === mod.id);
      const modAccuracy = modAttempts.length
        ? Math.round((modAttempts.filter((a) => a.correct).length / modAttempts.length) * 100)
        : null;
      let status: 'Not Started' | 'Building' | 'Solid' | 'Mastered' = 'Not Started';
      if (pct === 100) status = 'Mastered';
      else if (pct >= 70) status = 'Solid';
      else if (done > 0 || modAttempts.length > 0) status = 'Building';

      return {
        mod,
        done,
        total: items.length,
        pct,
        modAccuracy,
        status,
        lessonRead: Boolean(progress.readLessons[mod.id]),
        hasNote: Boolean(progress.personalNotes[mod.id]?.trim()),
      };
    });
  }, [progress]);

  const dateStr = new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const verificationCode = generateVerificationCode(
    progress.profile.firstName || 'Student',
    progress.profile.className || 'Class',
    masteredCount,
    totalAttempts,
    dateStr
  );

  const buildPlainTextReport = () => {
    const studentLine = progress.profile.firstName
      ? `${progress.profile.firstName}${progress.profile.className ? ` (${progress.profile.className})` : ''}`
      : 'Student (Name not entered)';
    const lines = [
      '=== GRAMMAR STUDIO — STUDENT PROGRESS REPORT ===',
      `Student: ${studentLine}`,
      `Date: ${dateStr}`,
      `Verification Code: ${verificationCode}`,
      '',
      `Overall Mastery: ${masteredCount}/${totalExercises} exercises (${overallPercent}%)`,
      `Attempts & Accuracy: ${totalAttempts} attempts (${accuracyPercent}% accurate)`,
      `Best Streak: ${progress.bestStreak} | Mistake Lab Remaining: ${progress.mistakeLabIds.length}`,
      progress.diagnostic
        ? `Diagnostic Quiz Score: ${progress.diagnostic.score}/${progress.diagnostic.total}`
        : 'Diagnostic Quiz: Not taken yet',
      '',
      '--- Module Breakdown ---',
      ...moduleBreakdown.map(
        (row) =>
          `#${row.mod.number} ${row.mod.shortTitle}: ${row.done}/${row.total} (${row.pct}%) — ${row.status}${
            row.lessonRead ? ' [Lesson Read]' : ''
          }${row.hasNote ? ' [Personal Note]' : ''}`
      ),
    ];

    if (errorPatterns.length > 0) {
      lines.push('', '--- Priority Grammar Traps Detected ---');
      errorPatterns.forEach((p) => {
        lines.push(`• ${p.labelEn} (${p.count}x)`);
      });
    }

    return lines.join('\n');
  };

  const handleCopyReport = async () => {
    try {
      await navigator.clipboard.writeText(buildPlainTextReport());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  const handleDownloadTxt = () => {
    const blob = new Blob([buildPlainTextReport()], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const safeName = (progress.profile.firstName || 'student').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    a.href = url;
    a.download = `grammar-studio-report-${safeName}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Analytics Summary */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 no-print">
        <div className="bg-white rounded-2xl border border-[#E5DFD3] p-5 flex items-center gap-4 shadow-2xs">
          <ProgressRing percent={overallPercent} size={58} strokeWidth={5.5} colorHex="#1B2230" />
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Overall Mastery</div>
            <div className="text-xl font-bold text-[#1B2230]">
              {masteredCount} / {totalExercises}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E5DFD3] p-5 shadow-2xs">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Accuracy Rate</div>
          <div className="text-2xl font-bold font-mono text-indigo-700">
            {totalAttempts ? `${accuracyPercent}%` : '—'}
          </div>
          <div className="text-xs text-slate-500 mt-0.5">
            {totalAttempts} {totalAttempts === 1 ? 'total answer' : 'total answers'} logged
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E5DFD3] p-5 shadow-2xs">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Best Streak</div>
          <div className="text-2xl font-bold font-mono text-amber-700">{progress.bestStreak}</div>
          <div className="text-xs text-slate-500 mt-0.5">Current streak: {progress.currentStreak}</div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E5DFD3] p-5 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Mistake Lab</div>
            <div className="text-2xl font-bold font-mono text-rose-700">{progress.mistakeLabIds.length}</div>
          </div>
          {progress.mistakeLabIds.length > 0 ? (
            <button
              type="button"
              onClick={onOpenMistakeLab}
              className="mt-2 text-xs font-bold text-rose-700 hover:text-rose-900 text-left cursor-pointer"
            >
              Drill missed questions →
            </button>
          ) : (
            <div className="text-xs text-emerald-700 font-semibold mt-1">All clear!</div>
          )}
        </div>
      </section>

      {/* Detected Error Patterns (Personalized Pedagogical Feedback) */}
      <section className="bg-white rounded-3xl border border-[#E5DFD3] p-6 shadow-2xs no-print">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-rose-700 mb-1">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Personalized Feedback</span>
            </div>
            <h2 className="font-display text-2xl font-bold text-[#1B2230]">
              Your Top Grammar Traps Detected
            </h2>
          </div>
        </div>

        {errorPatterns.length === 0 ? (
          <div className="rounded-2xl bg-[#FAF8F4] border border-[#E5DFD3] p-6 text-sm text-slate-600 flex items-center gap-3">
            <Sparkles className="w-5 h-5 text-indigo-600 shrink-0" />
            <span>
              No recurring mistakes detected yet! Start the <strong>2-Min Diagnostic</strong> or practice any module to receive tailored grammar feedback here.
            </span>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {errorPatterns.map((pat) => {
              const mod = getModuleById(pat.moduleId);
              return (
                <div
                  key={pat.tag}
                  className="rounded-2xl border border-rose-200/80 bg-rose-50/40 p-4 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="px-2 py-0.5 rounded-md bg-rose-100 text-rose-900 font-mono text-xs font-bold">
                        {pat.count} {pat.count === 1 ? 'mistake' : 'mistakes'}
                      </span>
                      {mod && (
                        <span className="text-xs font-semibold text-slate-500">
                          Module #{mod.number}
                        </span>
                      )}
                    </div>
                    <div className="font-bold text-sm text-[#1B2230]">{pat.labelEn}</div>
                    {progress.showFrenchTips && (
                      <div className="text-xs text-indigo-800 mt-0.5">FR : {pat.labelFr}</div>
                    )}
                  </div>

                  {mod && (
                    <div className="flex items-center gap-2 pt-2 border-t border-rose-200/60">
                      <button
                        type="button"
                        onClick={() => onOpenFiche(mod.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-amber-300 text-amber-950 text-xs font-semibold hover:bg-amber-50 cursor-pointer"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>Review Fiche #{mod.number}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onPracticeModule(mod.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#1B2230] text-white text-xs font-semibold hover:bg-indigo-700 cursor-pointer"
                      >
                        <Dumbbell className="w-3.5 h-3.5" />
                        <span>Practice</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* GDPR-Friendly Printable & Shareable Student Progress Report */}
      <section className="bg-white rounded-3xl border-2 border-[#D8D0C0] p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-5 border-b border-[#E5DFD3]">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700 mb-1">
              <ShieldCheck className="w-4 h-4" />
              <span>GDPR-Friendly · Zero Login · Ready for Pronote / ENT / Classroom</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1B2230]">
              Student Progress Report
            </h2>
            <p className="text-sm text-slate-600 mt-1 no-print">
              Enter your first name and class, then print as PDF, download, or copy your summary to submit to your English teacher.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 no-print">
            <button
              type="button"
              onClick={handleCopyReport}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-900 text-xs font-bold hover:bg-indigo-100 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied!' : 'Copy for Pronote/ENT'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadTxt}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-slate-800 text-xs font-bold hover:bg-slate-50 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download .txt</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1B2230] text-white text-xs font-bold hover:bg-indigo-700 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save PDF</span>
            </button>
          </div>
        </div>

        {/* Editable Student Identity Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-[#FAF8F4] rounded-2xl border border-[#E5DFD3] p-4">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Student First Name
            </label>
            <input
              type="text"
              value={progress.profile.firstName}
              onChange={(e) => onUpdateProfile(e.target.value, progress.profile.className)}
              placeholder="e.g. Lucas"
              className="w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-[#1B2230] focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Class / Group
            </label>
            <input
              type="text"
              value={progress.profile.className}
              onChange={(e) => onUpdateProfile(progress.profile.firstName, e.target.value)}
              placeholder="e.g. 2nde B / 1ère G3"
              className="w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-[#1B2230] focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div className="flex flex-col justify-between">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Date & Verification Code
            </div>
            <div className="flex items-center justify-between gap-2 bg-white rounded-lg border border-slate-200 px-3 py-1.5">
              <span className="text-sm font-semibold text-slate-700">{dateStr}</span>
              <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-indigo-50 text-indigo-800 border border-indigo-200">
                {verificationCode}
              </span>
            </div>
          </div>
        </div>

        {/* Report Summary Strip (visible on screen & print) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          <div className="rounded-xl border border-[#E5DFD3] p-3">
            <div className="text-[11px] font-bold uppercase text-slate-500">Mastery</div>
            <div className="text-lg font-bold font-mono text-[#1B2230]">{overallPercent}%</div>
            <div className="text-xs text-slate-500">{masteredCount}/{totalExercises} Qs</div>
          </div>
          <div className="rounded-xl border border-[#E5DFD3] p-3">
            <div className="text-[11px] font-bold uppercase text-slate-500">Accuracy</div>
            <div className="text-lg font-bold font-mono text-[#1B2230]">
              {totalAttempts ? `${accuracyPercent}%` : '—'}
            </div>
            <div className="text-xs text-slate-500">
              {totalAttempts} {totalAttempts === 1 ? 'attempt' : 'attempts'}
            </div>
          </div>
          <div className="rounded-xl border border-[#E5DFD3] p-3">
            <div className="text-[11px] font-bold uppercase text-slate-500">Diagnostic</div>
            <div className="text-lg font-bold font-mono text-[#1B2230]">
              {progress.diagnostic ? `${progress.diagnostic.score}/${progress.diagnostic.total}` : '—'}
            </div>
            <div className="text-xs text-slate-500">Core check</div>
          </div>
          <div className="rounded-xl border border-[#E5DFD3] p-3">
            <div className="text-[11px] font-bold uppercase text-slate-500">Fiches Notes</div>
            <div className="text-lg font-bold font-mono text-[#1B2230]">
              {Object.values(progress.personalNotes).filter((v) => v.trim().length > 0).length} / {GRAMMAR_MODULES.length}
            </div>
            <div className="text-xs text-slate-500">cards annotated</div>
          </div>
        </div>

        {/* Per-Module Mastery Table */}
        <div className="space-y-2.5">
          <h3 className="font-bold text-xs uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <Award className="w-4 h-4 text-indigo-600" />
            <span>Mastery Breakdown by Module</span>
          </h3>

          <div className="divide-y divide-slate-100 border border-[#E5DFD3] rounded-2xl overflow-hidden">
            {moduleBreakdown.map(({ mod, done, total, pct, status, lessonRead, hasNote }) => {
              const acc = ACCENT_STYLES[mod.accent];
              return (
                <div
                  key={mod.id}
                  className="p-3.5 sm:px-5 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="font-mono text-xs font-bold text-slate-400">#{mod.number}</span>
                      <span className="font-bold text-sm text-[#1B2230]">{mod.title}</span>
                      {mod.tier === 'core' && (
                        <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                          Core
                        </span>
                      )}
                      {lessonRead && (
                        <span className="text-[10px] font-semibold text-emerald-700">✓ Lesson</span>
                      )}
                      {hasNote && (
                        <span className="text-[10px] font-semibold text-indigo-700">✓ Fiche Note</span>
                      )}
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden max-w-md">
                      <div className={`h-full rounded-full transition-all ${acc.bar}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                    <div className="text-right">
                      <div className="font-mono text-sm font-bold text-[#1B2230]">
                        {done}/{total} ({pct}%)
                      </div>
                      <div className="text-[11px] font-semibold text-slate-500">{status}</div>
                    </div>

                    <div className="flex items-center gap-1 no-print">
                      <button
                        type="button"
                        onClick={() => onOpenFiche(mod.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-950 text-xs font-semibold hover:bg-amber-100 cursor-pointer"
                      >
                        Fiche
                      </button>
                      <button
                        type="button"
                        onClick={() => onPracticeModule(mod.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-800 text-xs font-semibold hover:bg-slate-200 cursor-pointer"
                      >
                        Practice
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Local Storage & Reset Footer */}
        <div className="pt-4 border-t border-[#E5DFD3] flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 no-print">
          <span>
            All progress & Fiches Bristol notes are saved privately in your browser (no account, no cloud tracking).
          </span>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1 text-slate-500 hover:text-rose-700 font-semibold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset local progress</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-rose-700 font-semibold">Reset scores & notes?</span>
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
                className="px-2.5 py-1 rounded-lg bg-rose-600 text-white font-semibold hover:bg-rose-700 cursor-pointer"
              >
                Yes, reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-2.5 py-1 rounded-lg bg-slate-200 text-slate-700 font-semibold hover:bg-slate-300 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
