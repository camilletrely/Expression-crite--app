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
import { ACCENT_STYLES, MODULE_STICKERS } from '../utils/theme';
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
      let status: 'Not Started' | 'Building' | 'Solid' | 'Mastered' = 'Not Started';
      if (pct === 100) status = 'Mastered';
      else if (pct >= 70) status = 'Solid';
      else if (done > 0 || modAttempts.length > 0) status = 'Building';

      return {
        mod,
        done,
        total: items.length,
        pct,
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
      `Attempts & Accuracy: ${totalAttempts} ${totalAttempts === 1 ? 'attempt' : 'attempts'} (${accuracyPercent}% accurate)`,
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
      {/* Top Playful Analytics Summary */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 no-print">
        <div className="pop-card rounded-3xl p-5 flex items-center gap-4 bg-gradient-to-br from-indigo-50 to-white">
          <ProgressRing percent={overallPercent} size={58} strokeWidth={5.5} colorHex="#4F46E5" />
          <div>
            <div className="text-xs font-extrabold uppercase tracking-wider text-indigo-700">Overall Mastery</div>
            <div className="font-display text-2xl font-extrabold text-[#1E1B4B]">
              {masteredCount} / {totalExercises}
            </div>
          </div>
        </div>

        <div className="pop-card rounded-3xl p-5 bg-gradient-to-br from-emerald-50 to-white">
          <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-700 mb-1">Accuracy Rate 🎯</div>
          <div className="font-display text-3xl font-extrabold text-[#1E1B4B]">
            {totalAttempts ? `${accuracyPercent}%` : '—'}
          </div>
          <div className="text-xs font-semibold text-slate-600 mt-0.5">
            {totalAttempts} {totalAttempts === 1 ? 'total answer' : 'total answers'} logged
          </div>
        </div>

        <div className="pop-card rounded-3xl p-5 bg-gradient-to-br from-[#FFF4CC] to-white">
          <div className="text-xs font-extrabold uppercase tracking-wider text-amber-800 mb-1">Best Streak 🔥</div>
          <div className="font-display text-3xl font-extrabold text-[#1E1B4B]">{progress.bestStreak}</div>
          <div className="text-xs font-semibold text-amber-900/80 mt-0.5">
            Current streak: {progress.currentStreak}
          </div>
        </div>

        <div className="pop-card rounded-3xl p-5 bg-gradient-to-br from-rose-50 to-white flex flex-col justify-between">
          <div>
            <div className="text-xs font-extrabold uppercase tracking-wider text-rose-700 mb-1">Mistake Lab 💪</div>
            <div className="font-display text-3xl font-extrabold text-[#1E1B4B]">{progress.mistakeLabIds.length}</div>
          </div>
          {progress.mistakeLabIds.length > 0 ? (
            <button
              type="button"
              onClick={onOpenMistakeLab}
              className="mt-2 text-xs font-extrabold text-rose-700 hover:underline text-left cursor-pointer"
            >
              Drill missed questions →
            </button>
          ) : (
            <div className="text-xs text-emerald-700 font-extrabold mt-1">All clear! ✨</div>
          )}
        </div>
      </section>

      {/* Detected Error Patterns */}
      <section className="pop-card rounded-[28px] p-6 no-print">
        <div className="mb-4">
          <div className="inline-flex items-center gap-1.5 font-hand text-xl font-bold text-[#FF5A5F]">
            <AlertTriangle className="w-4 h-4" />
            <span>Personalized Coaching</span>
          </div>
          <h2 className="font-display text-2xl font-extrabold text-[#1E1B4B]">
            Your Top Grammar Traps Detected
          </h2>
        </div>

        {errorPatterns.length === 0 ? (
          <div className="rounded-2xl bg-[#FFFBF5] border-2 border-dashed border-[#1E1B4B]/20 p-6 text-sm font-medium text-slate-700 flex items-center gap-3">
            <Sparkles className="w-5 h-5 text-[#4F46E5] shrink-0" />
            <span>
              No recurring mistakes yet! Play the <strong>2-Min Diagnostic</strong> or any module to get personalized grammar tips right here.
            </span>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {errorPatterns.map((pat) => {
              const mod = getModuleById(pat.moduleId);
              const st = mod ? MODULE_STICKERS[mod.id] : undefined;
              return (
                <div
                  key={pat.tag}
                  className="rounded-3xl border-2 border-rose-300 bg-rose-50/50 p-4 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#FF5A5F] text-white text-xs font-extrabold">
                        {pat.count} {pat.count === 1 ? 'mistake' : 'mistakes'}
                      </span>
                      {mod && (
                        <span className="text-xs font-bold text-slate-600">
                          {st?.emoji ?? '✨'} Module #{mod.number}
                        </span>
                      )}
                    </div>
                    <div className="font-extrabold text-sm text-[#1E1B4B]">{pat.labelEn}</div>
                    {progress.showFrenchTips && (
                      <div className="text-xs font-semibold text-indigo-800 mt-0.5">FR : {pat.labelFr}</div>
                    )}
                  </div>

                  {mod && (
                    <div className="flex items-center gap-2 pt-2 border-t border-rose-200">
                      <button
                        type="button"
                        onClick={() => onOpenFiche(mod.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#FFE066] border border-[#1E1B4B] text-[#1E1B4B] text-xs font-extrabold cursor-pointer"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>Fiche #{mod.number}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onPracticeModule(mod.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#4F46E5] text-white text-xs font-extrabold cursor-pointer"
                      >
                        <Dumbbell className="w-3.5 h-3.5" />
                        <span>Play</span>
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
      <section className="pop-card rounded-[32px] p-6 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-5 border-b-2 border-dashed border-[#1E1B4B]/20">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-emerald-700 mb-1">
              <ShieldCheck className="w-4 h-4" />
              <span>Zero Login · Ready for Pronote / ENT / Classroom</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1E1B4B]">
              Student Progress Report 📋
            </h2>
            <p className="text-sm font-medium text-slate-600 mt-1 no-print">
              Add your first name and class, then copy, download, or print as PDF to send to your teacher.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 no-print">
            <button
              type="button"
              onClick={handleCopyReport}
              className="pop-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-indigo-100 text-indigo-950 text-xs font-extrabold cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied!' : 'Copy for Pronote/ENT'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadTxt}
              className="pop-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-[#1E1B4B] text-xs font-extrabold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download .txt</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="pop-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FFE066] text-[#1E1B4B] text-xs font-extrabold cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save PDF</span>
            </button>
          </div>
        </div>

        {/* Editable Student Identity Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-[#FFFBF5] rounded-2xl border-2 border-[#1E1B4B]/20 p-4">
          <div>
            <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mb-1">
              Student First Name
            </label>
            <input
              type="text"
              value={progress.profile.firstName}
              onChange={(e) => onUpdateProfile(e.target.value, progress.profile.className)}
              placeholder="e.g. Lucas"
              className="w-full px-3 py-1.5 rounded-xl border-2 border-[#1E1B4B]/25 bg-white text-sm font-bold text-[#1E1B4B] focus:outline-none focus:border-[#4F46E5]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mb-1">
              Class / Group
            </label>
            <input
              type="text"
              value={progress.profile.className}
              onChange={(e) => onUpdateProfile(progress.profile.firstName, e.target.value)}
              placeholder="e.g. 2nde B / 1ère G3"
              className="w-full px-3 py-1.5 rounded-xl border-2 border-[#1E1B4B]/25 bg-white text-sm font-bold text-[#1E1B4B] focus:outline-none focus:border-[#4F46E5]"
            />
          </div>
          <div className="flex flex-col justify-between">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
              Date &amp; Verification Code
            </div>
            <div className="flex items-center justify-between gap-2 bg-white rounded-xl border-2 border-[#1E1B4B]/20 px-3 py-1.5">
              <span className="text-sm font-bold text-[#1E1B4B]">{dateStr}</span>
              <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-[#FFE066] text-[#1E1B4B] border border-[#1E1B4B]">
                {verificationCode}
              </span>
            </div>
          </div>
        </div>

        {/* Report Summary Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          <div className="rounded-2xl border-2 border-[#1E1B4B]/15 bg-[#FFFBF5] p-3">
            <div className="text-[11px] font-extrabold uppercase text-slate-500">Mastery</div>
            <div className="font-display text-xl font-extrabold text-[#1E1B4B]">{overallPercent}%</div>
            <div className="text-xs font-medium text-slate-500">{masteredCount}/{totalExercises} Qs</div>
          </div>
          <div className="rounded-2xl border-2 border-[#1E1B4B]/15 bg-[#FFFBF5] p-3">
            <div className="text-[11px] font-extrabold uppercase text-slate-500">Accuracy</div>
            <div className="font-display text-xl font-extrabold text-[#1E1B4B]">
              {totalAttempts ? `${accuracyPercent}%` : '—'}
            </div>
            <div className="text-xs font-medium text-slate-500">
              {totalAttempts} {totalAttempts === 1 ? 'attempt' : 'attempts'}
            </div>
          </div>
          <div className="rounded-2xl border-2 border-[#1E1B4B]/15 bg-[#FFFBF5] p-3">
            <div className="text-[11px] font-extrabold uppercase text-slate-500">Diagnostic</div>
            <div className="font-display text-xl font-extrabold text-[#1E1B4B]">
              {progress.diagnostic ? `${progress.diagnostic.score}/${progress.diagnostic.total}` : '—'}
            </div>
            <div className="text-xs font-medium text-slate-500">Core check</div>
          </div>
          <div className="rounded-2xl border-2 border-[#1E1B4B]/15 bg-[#FFFBF5] p-3">
            <div className="text-[11px] font-extrabold uppercase text-slate-500">Fiches Notes</div>
            <div className="font-display text-xl font-extrabold text-[#1E1B4B]">
              {Object.values(progress.personalNotes).filter((v) => v.trim().length > 0).length} / {GRAMMAR_MODULES.length}
            </div>
            <div className="text-xs font-medium text-slate-500">cards annotated</div>
          </div>
        </div>

        {/* Per-Module Mastery Table */}
        <div className="space-y-2.5">
          <h3 className="font-display font-extrabold text-sm uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
            <Award className="w-4 h-4 text-[#4F46E5]" />
            <span>Mastery Breakdown by Module</span>
          </h3>

          <div className="divide-y-2 divide-slate-100 border-2 border-[#1E1B4B]/20 rounded-3xl overflow-hidden">
            {moduleBreakdown.map(({ mod, done, total, pct, status, lessonRead, hasNote }) => {
              const acc = ACCENT_STYLES[mod.accent];
              const st = MODULE_STICKERS[mod.id];
              return (
                <div
                  key={mod.id}
                  className="p-3.5 sm:px-5 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <span>{st?.emoji ?? '✨'}</span>
                      <span className="font-extrabold text-sm text-[#1E1B4B]">{mod.title}</span>
                      {mod.tier === 'core' && (
                        <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800">
                          Core
                        </span>
                      )}
                      {mod.tier === 'methodology' && (
                        <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-purple-100 text-purple-800">
                          Methodology
                        </span>
                      )}
                      {lessonRead && (
                        <span className="text-[10px] font-bold text-emerald-700">✓ Lesson</span>
                      )}
                      {hasNote && (
                        <span className="text-[10px] font-bold text-amber-800">✏️ Note</span>
                      )}
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden max-w-md border border-slate-200">
                      <div className={`h-full rounded-full transition-all ${acc.bar}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                    <div className="text-right">
                      <div className="font-display text-sm font-extrabold text-[#1E1B4B]">
                        {done}/{total} ({pct}%)
                      </div>
                      <div className="text-[11px] font-bold text-slate-500">{status}</div>
                    </div>

                    <div className="flex items-center gap-1.5 no-print">
                      <button
                        type="button"
                        onClick={() => onOpenFiche(mod.id)}
                        className="px-3 py-1.5 rounded-full bg-[#FFF4CC] border border-[#1E1B4B]/30 text-[#1E1B4B] text-xs font-extrabold hover:bg-[#FFE066] cursor-pointer"
                      >
                        Fiche
                      </button>
                      <button
                        type="button"
                        onClick={() => onPracticeModule(mod.id)}
                        className="px-3 py-1.5 rounded-full bg-slate-100 text-[#1E1B4B] text-xs font-extrabold hover:bg-indigo-100 cursor-pointer"
                      >
                        Play
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Local Storage & Reset Footer */}
        <div className="pt-4 border-t-2 border-dashed border-[#1E1B4B]/15 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 no-print">
          <span>
            Saved privately on your device — zero account, zero cloud tracking.
          </span>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1 text-slate-500 hover:text-rose-700 font-bold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset local progress</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-rose-700 font-extrabold">Reset scores &amp; notes?</span>
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
                className="px-3 py-1 rounded-full bg-rose-600 text-white font-extrabold hover:bg-rose-700 cursor-pointer"
              >
                Yes, reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-1 rounded-full bg-slate-200 text-slate-700 font-extrabold hover:bg-slate-300 cursor-pointer"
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
