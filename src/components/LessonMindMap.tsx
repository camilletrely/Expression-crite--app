import React from 'react';
import { GrammarModule } from '../types';
import { ACCENT_STYLES, MODULE_STICKERS } from '../utils/theme';

interface LessonMindMapProps {
  mod: GrammarModule;
  showFrenchTips: boolean;
}

interface BranchNode {
  title: string;
  detail: string;
  frDetail?: string;
  bg: string;
  border: string;
  titleColor: string;
}

const BRANCH_PALETTES = [
  { bg: 'bg-rose-50', border: 'border-rose-400', titleColor: 'text-rose-700' },
  { bg: 'bg-sky-50', border: 'border-sky-400', titleColor: 'text-sky-800' },
  { bg: 'bg-amber-50', border: 'border-amber-400', titleColor: 'text-amber-900' },
  { bg: 'bg-emerald-50', border: 'border-emerald-400', titleColor: 'text-emerald-800' },
  { bg: 'bg-violet-50', border: 'border-violet-400', titleColor: 'text-violet-800' },
];

/**
 * Splits a concise lesson bullet into a bold short branch title + crisp bite-sized explanation.
 */
function parseBranch(point: string, frPoint: string | undefined, idx: number): BranchNode {
  const palette = BRANCH_PALETTES[idx % BRANCH_PALETTES.length];

  // Try splitting on " → ", ": ", or " = " to give a snappy visual node title
  const colonIdx = point.indexOf(': ');
  const arrowIdx = point.indexOf(' → ');
  const eqIdx = point.indexOf(' = ');

  let title = `Key Point ${idx + 1}`;
  let detail = point;

  if (colonIdx > 0 && colonIdx <= 38) {
    title = point.slice(0, colonIdx).trim();
    detail = point.slice(colonIdx + 2).trim();
  } else if (arrowIdx > 0 && arrowIdx <= 34) {
    title = point.slice(0, arrowIdx).trim();
    detail = '→ ' + point.slice(arrowIdx + 3).trim();
  } else if (eqIdx > 0 && eqIdx <= 30) {
    title = point.slice(0, eqIdx).trim();
    detail = '= ' + point.slice(eqIdx + 3).trim();
  }

  return {
    title,
    detail,
    frDetail: frPoint,
    ...palette,
  };
}

export const LessonMindMap: React.FC<LessonMindMapProps> = ({ mod, showFrenchTips }) => {
  const accent = ACCENT_STYLES[mod.accent];
  const sticker = MODULE_STICKERS[mod.id] || { emoji: '✨', vibe: 'Mind Map', shapeClass: 'rounded-3xl' };

  const branches = mod.keyPointsEn.slice(0, 5).map((pt, idx) => parseBranch(pt, mod.keyPointsFr[idx], idx));
  const topBranches = branches.slice(0, 2);
  const bottomBranches = branches.slice(2);

  return (
    <div className="rounded-[28px] border-2 border-[#1E1B4B] bg-[#FFFDF8] p-5 sm:p-6 shadow-[0_5px_0_#1E1B4B] space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="font-hand text-xl font-bold text-[#FF5A5F]">
            🧠 Mind Map — See the Whole Rule in 5 Seconds!
          </span>
          <p className="text-xs font-semibold text-slate-500">
            Start in the middle, then follow each coloured branch.
          </p>
        </div>
        <div className="flex items-center gap-2 text-[11px] font-bold">
          <span className="px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-300">
            Red = Explanation
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300">
            Green = Examples
          </span>
        </div>
      </div>

      {/* Top Branches */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {topBranches.map((branch, idx) => (
          <div
            key={idx}
            className={`relative rounded-2xl border-2 ${branch.border} ${branch.bg} p-3.5 shadow-[0_3px_0_rgba(30,27,75,0.1)]`}
          >
            <div className="flex items-center gap-2 mb-1">
              <span className="w-6 h-6 rounded-full bg-white border-2 border-[#1E1B4B] text-[#1E1B4B] text-xs font-extrabold flex items-center justify-center shrink-0">
                {idx + 1}
              </span>
              <span className={`font-display font-extrabold text-sm ${branch.titleColor}`}>
                {branch.title}
              </span>
            </div>
            <p className="text-xs sm:text-sm font-semibold text-[#1E1B4B] leading-snug pl-8">
              {branch.detail}
            </p>
            {showFrenchTips && branch.frDetail && (
              <p className="text-[11px] font-semibold text-rose-700 mt-1.5 pl-8 leading-snug">
                💡 FR : {branch.frDetail}
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Visual Connector Lines + Central Hub */}
      <div className="flex flex-col items-center py-1">
        <div className="hidden md:flex items-center justify-center gap-28 h-4">
          <span className="w-0.5 h-full bg-[#1E1B4B]/30 rotate-12 rounded-full" />
          <span className="w-0.5 h-full bg-[#1E1B4B]/30 -rotate-12 rounded-full" />
        </div>

        <div
          className={`${accent.gradBg} text-white px-6 py-3.5 rounded-full border-2 border-[#1E1B4B] shadow-[0_4px_0_#1E1B4B] flex items-center gap-3 text-center max-w-full`}
        >
          <span className="w-9 h-9 rounded-full bg-white border-2 border-[#1E1B4B] flex items-center justify-center text-lg shrink-0">
            {sticker.emoji}
          </span>
          <div className="text-left">
            <div className="text-[10px] font-extrabold uppercase tracking-wider opacity-90">
              CORE IDEA · #{mod.number}
            </div>
            <div className="font-display font-extrabold text-base sm:text-lg leading-tight drop-shadow-[0_1px_1px_rgba(30,27,75,0.35)]">
              {mod.shortTitle}
            </div>
          </div>
        </div>

        {bottomBranches.length > 0 && (
          <div className="hidden md:flex items-center justify-center gap-24 h-4">
            <span className="w-0.5 h-full bg-[#1E1B4B]/30 -rotate-12 rounded-full" />
            {bottomBranches.length >= 3 && <span className="w-0.5 h-full bg-[#1E1B4B]/30 rounded-full" />}
            {bottomBranches.length >= 2 && <span className="w-0.5 h-full bg-[#1E1B4B]/30 rotate-12 rounded-full" />}
          </div>
        )}
      </div>

      {/* Bottom Branches */}
      {bottomBranches.length > 0 && (
        <div
          className={`grid grid-cols-1 ${
            bottomBranches.length === 1
              ? 'md:grid-cols-1 max-w-lg mx-auto'
              : bottomBranches.length === 2
                ? 'md:grid-cols-2'
                : 'md:grid-cols-3'
          } gap-3`}
        >
          {bottomBranches.map((branch, idx) => (
            <div
              key={idx}
              className={`rounded-2xl border-2 ${branch.border} ${branch.bg} p-3.5 shadow-[0_3px_0_rgba(30,27,75,0.1)]`}
            >
              <div className="flex items-center gap-2 mb-1">
                <span className="w-6 h-6 rounded-full bg-white border-2 border-[#1E1B4B] text-[#1E1B4B] text-xs font-extrabold flex items-center justify-center shrink-0">
                  {idx + 3}
                </span>
                <span className={`font-display font-extrabold text-sm ${branch.titleColor}`}>
                  {branch.title}
                </span>
              </div>
              <p className="text-xs sm:text-sm font-semibold text-[#1E1B4B] leading-snug pl-8">
                {branch.detail}
              </p>
              {showFrenchTips && branch.frDetail && (
                <p className="text-[11px] font-semibold text-rose-700 mt-1.5 pl-8 leading-snug">
                  💡 FR : {branch.frDetail}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
