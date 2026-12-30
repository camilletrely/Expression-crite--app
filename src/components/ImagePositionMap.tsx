import React from 'react';
import { Volume2 } from 'lucide-react';
import { speakEnglish } from '../utils/speech';

interface ImagePositionMapProps {
  showFrenchTips: boolean;
  compact?: boolean;
}

const GRID_CELLS: { en: string; fr: string; badgeBg: string; phrase: string }[] = [
  { en: 'in the top-left corner', fr: 'en haut à gauche', badgeBg: 'bg-sky-100 text-sky-950 border-sky-400', phrase: 'In the top-left corner' },
  { en: 'at the top', fr: 'en haut', badgeBg: 'bg-[#FFE066] text-[#1E1B4B] border-[#1E1B4B]', phrase: 'At the top of the image' },
  { en: 'in the top-right corner', fr: 'en haut à droite', badgeBg: 'bg-sky-100 text-sky-950 border-sky-400', phrase: 'In the top-right corner' },
  { en: 'on the left', fr: 'à gauche', badgeBg: 'bg-rose-100 text-rose-950 border-rose-400', phrase: 'On the left' },
  { en: 'in the middle / centre', fr: 'au milieu / au centre', badgeBg: 'bg-indigo-100 text-indigo-950 border-indigo-400', phrase: 'In the middle of the picture' },
  { en: 'on the right', fr: 'à droite', badgeBg: 'bg-rose-100 text-rose-950 border-rose-400', phrase: 'On the right' },
  { en: 'in the bottom-left corner', fr: 'en bas à gauche', badgeBg: 'bg-emerald-100 text-emerald-950 border-emerald-400', phrase: 'In the bottom-left corner' },
  { en: 'at the bottom', fr: 'en bas', badgeBg: 'bg-[#FFE066] text-[#1E1B4B] border-[#1E1B4B]', phrase: 'At the bottom of the picture' },
  { en: 'in the bottom-right corner', fr: 'en bas à droite', badgeBg: 'bg-emerald-100 text-emerald-950 border-emerald-400', phrase: 'In the bottom-right corner' },
];

export const ImagePositionMap: React.FC<ImagePositionMapProps> = ({
  showFrenchTips,
  compact = false,
}) => {
  return (
    <div className="rounded-3xl border-2 border-[#1E1B4B] bg-gradient-to-b from-sky-50 via-[#FFFBF5] to-amber-50 p-4 sm:p-5 shadow-[0_4px_0_#1E1B4B] space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="font-hand text-xl font-bold text-pink-700">
            🖼️ Visual Map — Tap Any Zone to Hear It!
          </span>
          <p className="text-xs font-semibold text-slate-600">
            Watch the exact prepositions: <strong>AT</strong> the top/bottom · <strong>ON</strong> the left/right · <strong>IN</strong> the corner/middle/foreground/background!
          </p>
        </div>
      </div>

      {/* Depth Bar: Background vs Foreground */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => speakEnglish('In the background, we can see the city skyline.')}
          className="flex items-center justify-between gap-2 px-3.5 py-2 rounded-2xl bg-violet-100 border-2 border-violet-400 text-violet-950 text-xs font-extrabold hover:bg-violet-200 transition-colors cursor-pointer text-left"
        >
          <span>
            ⛰️ <strong>in the background</strong>{' '}
            {showFrenchTips && <span className="font-medium text-violet-800">(à l&apos;arrière-plan)</span>}
          </span>
          <Volume2 className="w-3.5 h-3.5 shrink-0 no-print" />
        </button>

        <button
          type="button"
          onClick={() => speakEnglish('In the foreground, a teenager is holding a banner.')}
          className="flex items-center justify-between gap-2 px-3.5 py-2 rounded-2xl bg-amber-100 border-2 border-amber-400 text-amber-950 text-xs font-extrabold hover:bg-amber-200 transition-colors cursor-pointer text-left"
        >
          <span>
            👤 <strong>in the foreground</strong>{' '}
            {showFrenchTips && <span className="font-medium text-amber-800">(au premier plan)</span>}
          </span>
          <Volume2 className="w-3.5 h-3.5 shrink-0 no-print" />
        </button>
      </div>

      {/* 3x3 Framed Picture Spatial Grid */}
      <div className="rounded-2xl border-2 border-dashed border-[#1E1B4B]/40 bg-white/80 p-2.5 sm:p-3">
        <div className="grid grid-cols-3 gap-2">
          {GRID_CELLS.map((cell) => (
            <button
              key={cell.en}
              type="button"
              onClick={() => speakEnglish(cell.phrase)}
              title={`Listen: ${cell.phrase}`}
              className={`${cell.badgeBg} border-2 rounded-xl ${
                compact ? 'p-2' : 'p-2.5 sm:p-3'
              } flex flex-col items-center justify-center text-center gap-0.5 hover:-translate-y-0.5 transition-transform cursor-pointer`}
            >
              <span className="text-[11px] sm:text-xs font-extrabold leading-tight">{cell.en}</span>
              {showFrenchTips && (
                <span className="text-[10px] font-semibold opacity-80 leading-tight">{cell.fr}</span>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
