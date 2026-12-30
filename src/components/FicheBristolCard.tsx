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
import { ACCENT_STYLES, MODULE_STICKERS } from '../utils/theme';
import { AudioButton } from './AudioButton';
import { ImagePositionMap } from './ImagePositionMap';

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
  const sticker = MODULE_STICKERS[mod.id] || { emoji: '✨', vibe: 'Memo Card', shapeClass: 'rounded-3xl' };

  const appendNotePrompt = (prefix: string) => {
    const trimmed = personalNote.trim();
    const next = trimmed ? `${trimmed}\n${prefix} ` : `${prefix} `;
    onChangeNote(next);
  };

  return (
    <div className="bristol-card washi-tape rounded-3xl overflow-hidden print-break-avoid mt-2">
      {/* Top Vibrant Bristol Index Tab Bar */}
      <div className={`${accent.gradBg} text-white px-5 py-3.5 border-b-2 border-[#1E1B4B] flex flex-wrap items-center justify-between gap-2`}>
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-xl bg-white border-2 border-[#1E1B4B] flex items-center justify-center text-lg shadow-[0_2px_0_#1E1B4B]">
            {sticker.emoji}
          </span>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="px-2 py-0.5 rounded-full bg-[#1E1B4B] text-white text-[11px] font-extrabold">
                FICHE #{mod.number}
              </span>
              <span className="font-hand text-base text-white/95 font-bold">
                {sticker.vibe}
              </span>
            </div>
            <h3 className="font-display font-extrabold text-base sm:text-lg leading-tight drop-shadow-[0_1px_1px_rgba(30,27,75,0.35)]">
              {mod.title}
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-1.5 no-print">
          {onTogglePin && (
            <button
              type="button"
              onClick={onTogglePin}
              title={isPinned ? 'Unpin Fiche Bristol' : 'Pin Fiche Bristol'}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-extrabold border-2 border-[#1E1B4B] transition-all cursor-pointer ${
                isPinned
                  ? 'bg-[#FFE066] text-[#1E1B4B] shadow-[0_2px_0_#1E1B4B]'
                  : 'bg-white/90 text-[#1E1B4B] hover:bg-white'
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
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-extrabold bg-white/90 text-[#1E1B4B] border-2 border-[#1E1B4B] hover:bg-white transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Print</span>
            </button>
          )}
        </div>
      </div>

      {/* Card Body */}
      <div className={`${compact ? 'p-4 pl-12 sm:pl-14 space-y-4' : 'p-5 sm:p-6 pl-12 sm:pl-16 space-y-5'}`}>
        {/* 1. Ultra-concise Summary */}
        <div>
          <div className="font-hand text-lg font-bold text-indigo-700 mb-0.5">
            The Rule in One Line ✨
          </div>
          <p className="font-bold text-sm sm:text-base text-[#1E1B4B] leading-snug">
            <span className="marker-highlight">{mod.ficheSummaryEn}</span>
          </p>
          {showFrenchTips && (
            <p className="text-xs sm:text-sm text-indigo-900 mt-2 flex items-start gap-1.5 bg-indigo-50/80 rounded-xl px-3 py-2 border border-indigo-200">
              <Languages className="w-4 h-4 shrink-0 mt-0.5 text-indigo-700" />
              <span>
                <strong>Mémo FR :</strong> {mod.ficheSummaryFr}
              </span>
            </p>
          )}
        </div>

        {/* Interactive Spatial Position Map on Image Description Fiche Bristol */}
        {mod.id === 'image-description-layout' && (
          <ImagePositionMap showFrenchTips={showFrenchTips} compact />
        )}

        {/* 2. Watch Out / Piège Classique */}
        <div className="rounded-2xl bg-rose-50 border-2 border-rose-300 px-4 py-3 shadow-[0_3px_0_rgba(244,63,94,0.22)]">
          <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-rose-700 mb-1">
            <AlertTriangle className="w-4 h-4" />
            <span>Don&apos;t Fall For This Trap!</span>
          </div>
          <p className="text-xs sm:text-sm font-semibold text-rose-950">{mod.ficheWatchOutEn}</p>
          {showFrenchTips && (
            <p className="text-xs text-rose-800 mt-1">
              <strong>Piège FR :</strong> {mod.ficheWatchOutFr}
            </p>
          )}
        </div>

        {/* 3. Model Sentences */}
        <div>
          <div className="font-hand text-lg font-bold text-[#1E1B4B] mb-2">
            Model Examples (Tap 🔊 to Listen)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {mod.ficheQuickExamples.map((ex, i) => (
              <div
                key={i}
                className="rounded-2xl bg-white border-2 border-[#1E1B4B]/15 px-3.5 py-2.5 flex items-start justify-between gap-2 hover:border-[#1E1B4B]/40 transition-colors"
              >
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[#1E1B4B] leading-snug">{ex.text}</div>
                  <div className="text-xs text-slate-600 mt-0.5">
                    <span className={`font-extrabold ${accent.text}`}>{ex.highlight}</span> · {ex.note}
                  </div>
                </div>
                <AudioButton text={ex.text} className="shrink-0 no-print" />
              </div>
            ))}
          </div>
        </div>

        {/* 4. Pronunciation Quick Box */}
        {mod.pronunciation && mod.pronunciation.length > 0 && (
          <div className="rounded-2xl bg-sky-50/90 border-2 border-sky-200 px-4 py-3">
            <div className="text-xs font-extrabold uppercase tracking-wider text-sky-900 mb-1.5">
              🎧 Pronunciation Key
            </div>
            <div className="flex flex-wrap gap-2">
              {mod.pronunciation.map((p, idx) => (
                <div
                  key={idx}
                  className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border-2 border-sky-200 text-xs"
                >
                  <span className="font-extrabold text-[#1E1B4B]">{p.word}</span>
                  <span className="font-bold text-indigo-700">{p.ipa}</span>
                  <AudioButton text={p.sampleSentence} className="no-print !px-1.5 !py-0.5" />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 5. Exam Proofreading Checklist */}
        <div>
          <div className="font-hand text-lg font-bold text-emerald-800 mb-1 flex items-center gap-1.5">
            <CheckSquare className="w-4 h-4 text-emerald-700" />
            <span>30-Second Exam Checklist</span>
          </div>
          <ul className="space-y-1.5">
            {mod.ficheChecklist.map((item, idx) => (
              <li key={idx} className="text-xs sm:text-sm text-[#1E1B4B]/90 flex items-start gap-2 font-medium">
                <span className="text-emerald-600 font-bold">✦</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* 6. Editable Personal Student Notes */}
        <div className="pt-3 border-t-2 border-dashed border-[#1E1B4B]/20">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <label
              htmlFor={`bristol-note-${mod.id}${compact ? '-drawer' : ''}`}
              className="font-hand text-xl font-bold text-indigo-900 flex items-center gap-1.5"
            >
              <NotebookPen className="w-4 h-4 text-indigo-700" />
              <span>My Personal Notes &amp; Class Examples ✏️</span>
            </label>
            <div className="flex items-center gap-1.5 no-print">
              <button
                type="button"
                onClick={() => appendNotePrompt('• My memory trick:')}
                className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#FFF4CC] border border-[#1E1B4B]/30 text-[#1E1B4B] hover:bg-[#FFE066] cursor-pointer"
              >
                + My trick
              </button>
              <button
                type="button"
                onClick={() => appendNotePrompt('• Sentence to reuse:')}
                className="text-xs font-bold px-2.5 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-900 hover:bg-indigo-100 cursor-pointer"
              >
                + Example
              </button>
              <span className="text-xs text-emerald-700 font-bold ml-1">✓ Auto-saved</span>
            </div>
          </div>

          <textarea
            id={`bristol-note-${mod.id}${compact ? '-drawer' : ''}`}
            rows={compact ? 3 : 4}
            value={personalNote}
            onChange={(e) => onChangeNote(e.target.value)}
            placeholder="Write your own memory trick, a teacher tip, or a cool B1/B2 sentence you want to reuse in your next essay..."
            className="w-full bristol-notes-input rounded-2xl border-2 border-[#1E1B4B]/25 px-4 py-2 text-sm font-medium text-[#1E1B4B] placeholder:text-slate-400 focus:outline-none focus:border-[#4F46E5] resize-y"
          />
        </div>

        {/* Footer cross-links */}
        {(onOpenLesson || onPracticeModule) && (
          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 no-print">
            {onOpenLesson && (
              <button
                type="button"
                onClick={onOpenLesson}
                className="pop-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-extrabold bg-white text-[#1E1B4B] hover:bg-sky-50 cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5 text-sky-600" />
                <span>Full Lesson</span>
              </button>
            )}
            {onPracticeModule && (
              <button
                type="button"
                onClick={onPracticeModule}
                className={`pop-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-extrabold cursor-pointer ${accent.button}`}
              >
                <Dumbbell className="w-3.5 h-3.5" />
                <span>Play Exercises</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
