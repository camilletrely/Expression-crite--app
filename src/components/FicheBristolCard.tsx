import React from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckSquare,
  Dumbbell,
  Languages,
  NotebookPen,
  Pin,
  Printer,
} from 'lucide-react';
import { GrammarModule } from '../types';
import { ACCENT_STYLES } from '../utils/theme';
import { AudioButton } from './AudioButton';

interface FicheBristolCardProps {
  mod: GrammarModule;
  showFrenchTips: boolean;
  personalNote: string;
  onChangeNote: (note: string) => void;
  isPinned?: boolean;
  onTogglePin?: () => void;
  onOpenLesson?: () => void;
  onPracticeModule?: () => void;
  onPrintSingle?: () => void;
  compact?: boolean;
}

export const FicheBristolCard: React.FC<FicheBristolCardProps> = ({
  mod,
  showFrenchTips,
  personalNote,
  onChangeNote,
  isPinned = false,
  onTogglePin,
  onOpenLesson,
  onPracticeModule,
  onPrintSingle,
  compact = false,
}) => {
  const accent = ACCENT_STYLES[mod.accent];

  const appendNotePrompt = (prefix: string) => {
    const trimmed = personalNote.trim();
    const next = trimmed ? `${trimmed}\n${prefix} ` : `${prefix} `;
    onChangeNote(next);
  };

  return (
    <div className="bristol-card rounded-2xl border border-[#D8D0C0] overflow-hidden print-break-avoid">
      {/* Top Colored Bristol Index Tab Bar */}
      <div className={`${accent.tabBg} ${accent.tabText} px-5 py-3 flex flex-wrap items-center justify-between gap-2`}>
        <div className="flex items-center gap-2.5">
          <span className="px-2 py-0.5 rounded bg-white/20 font-mono text-xs font-bold tracking-wider">
            FICHE #{mod.number}
          </span>
          <h3 className="font-display font-bold text-base sm:text-lg leading-tight">
            {mod.title}
          </h3>
        </div>

        <div className="flex items-center gap-1.5 no-print">
          {onTogglePin && (
            <button
              type="button"
              onClick={onTogglePin}
              title={isPinned ? 'Unpin Fiche Bristol' : 'Pin Fiche Bristol'}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                isPinned ? 'bg-white text-slate-900 shadow-xs' : 'bg-white/18 text-white hover:bg-white/28'
              }`}
            >
              <Pin className="w-3.5 h-3.5" />
              <span>{isPinned ? 'Pinned' : 'Pin'}</span>
            </button>
          )}
          {onPrintSingle && (
            <button
              type="button"
              onClick={onPrintSingle}
              title="Print / Save this Fiche Bristol as PDF"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-white/18 text-white hover:bg-white/28 transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Print</span>
            </button>
          )}
        </div>
      </div>

      {/* Card Body (offset subtly past the red Bristol margin line on wider screens) */}
      <div className={`${compact ? 'p-4 pl-12 sm:pl-14 space-y-4' : 'p-5 sm:p-6 pl-12 sm:pl-16 space-y-5'}`}>
        {/* 1. Ultra-concise Summary */}
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
            In One Line
          </div>
          <p className="font-bold text-sm sm:text-base text-[#1B2230] leading-snug">
            {mod.ficheSummaryEn}
          </p>
          {showFrenchTips && (
            <p className="text-xs sm:text-sm text-indigo-800 mt-1.5 flex items-start gap-1.5">
              <Languages className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>
                <strong>Mémo FR :</strong> {mod.ficheSummaryFr}
              </span>
            </p>
          )}
        </div>

        {/* 2. Watch Out / Piège Classique */}
        <div className="rounded-xl bg-rose-50/95 border border-rose-200 px-3.5 py-3">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-rose-800 mb-1">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Watch Out! / Classic Trap</span>
          </div>
          <p className="text-xs sm:text-sm font-medium text-rose-950">{mod.ficheWatchOutEn}</p>
          {showFrenchTips && (
            <p className="text-xs text-rose-800 mt-1">
              <strong>Piège FR :</strong> {mod.ficheWatchOutFr}
            </p>
          )}
        </div>

        {/* 3. Model Sentences */}
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
            Model Examples (Click to Listen)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {mod.ficheQuickExamples.map((ex, i) => (
              <div
                key={i}
                className="rounded-xl bg-white/92 border border-[#E5DFD3] px-3 py-2.5 flex items-start justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#1B2230] leading-snug">{ex.text}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    <span className={`font-mono font-semibold ${accent.text}`}>{ex.highlight}</span> · {ex.note}
                  </div>
                </div>
                <AudioButton text={ex.text} className="shrink-0 no-print" />
              </div>
            ))}
          </div>
        </div>

        {/* 4. Pronunciation Quick Box if applicable */}
        {mod.pronunciation && mod.pronunciation.length > 0 && (
          <div className="rounded-xl bg-white/90 border border-[#E5DFD3] px-3.5 py-2.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Pronunciation Key
            </div>
            <div className="flex flex-wrap gap-2">
              {mod.pronunciation.map((p, idx) => (
                <div
                  key={idx}
                  className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#FAF8F4] border border-[#E5DFD3] text-xs"
                >
                  <span className="font-bold text-[#1B2230]">{p.word}</span>
                  <span className="font-mono text-indigo-700">{p.ipa}</span>
                  <AudioButton text={p.sampleSentence} className="no-print !px-1.5 !py-0.5" />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 5. Exam Proofreading Checklist */}
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 flex items-center gap-1">
            <CheckSquare className="w-3.5 h-3.5 text-emerald-700" />
            <span>30-Second Proofreading Checklist</span>
          </div>
          <ul className="space-y-1">
            {mod.ficheChecklist.map((item, idx) => (
              <li key={idx} className="text-xs sm:text-sm text-slate-700 flex items-start gap-2">
                <span className="font-mono text-slate-400">□</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* 6. Editable Personal Student Notes */}
        <div className="pt-2 border-t border-dashed border-[#D8D0C0]">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <label
              htmlFor={`bristol-note-${mod.id}${compact ? '-drawer' : ''}`}
              className="text-xs font-bold uppercase tracking-wider text-indigo-900 flex items-center gap-1.5"
            >
              <NotebookPen className="w-3.5 h-3.5" />
              <span>My Personal Notes & Class Examples</span>
            </label>
            <div className="flex items-center gap-1.5 no-print">
              <button
                type="button"
                onClick={() => appendNotePrompt('• My trick:')}
                className="text-[11px] font-semibold px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-600 hover:border-indigo-300 hover:text-indigo-700 cursor-pointer"
              >
                + My trick
              </button>
              <button
                type="button"
                onClick={() => appendNotePrompt('• Sentence to reuse:')}
                className="text-[11px] font-semibold px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-600 hover:border-indigo-300 hover:text-indigo-700 cursor-pointer"
              >
                + Example
              </button>
              <span className="text-[11px] text-emerald-700 font-medium ml-1">Auto-saved</span>
            </div>
          </div>

          <textarea
            id={`bristol-note-${mod.id}${compact ? '-drawer' : ''}`}
            rows={compact ? 3 : 4}
            value={personalNote}
            onChange={(e) => onChangeNote(e.target.value)}
            placeholder="Write your own memory trick, a correction from your teacher, or a B1/B2 sentence you want to reuse in your next essay..."
            className="w-full bristol-notes-input rounded-xl border border-[#D8D0C0] px-3.5 py-2 text-sm text-[#1B2230] placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 resize-y"
          />
        </div>

        {/* Footer cross-links */}
        {(onOpenLesson || onPracticeModule) && (
          <div className="flex flex-wrap items-center justify-end gap-2 pt-2 no-print">
            {onOpenLesson && (
              <button
                type="button"
                onClick={onOpenLesson}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Full Lesson</span>
              </button>
            )}
            {onPracticeModule && (
              <button
                type="button"
                onClick={onPracticeModule}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${accent.button}`}
              >
                <Dumbbell className="w-3.5 h-3.5" />
                <span>Practice This Rule</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
