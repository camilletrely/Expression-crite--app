import React from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Dumbbell,
  FileText,
  Languages,
  Lightbulb,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react';
import { GRAMMAR_MODULES } from '../data/modules';
import { ACCENT_STYLES, MODULE_STICKERS } from '../utils/theme';
import { AudioButton } from './AudioButton';
import { ImagePositionMap } from './ImagePositionMap';
import { LessonMindMap } from './LessonMindMap';
import { TrapSentenceHighlight } from './TrapDiff';

interface LessonsViewProps {
  selectedModuleId: string;
  onSelectModule: (moduleId: string) => void;
  showFrenchTips: boolean;
  readLessons: Record<string, boolean>;
  onMarkLessonRead: (moduleId: string) => void;
  onOpenFiche: (moduleId: string) => void;
  onPracticeModule: (moduleId: string) => void;
}

/**
 * Breaks a paragraph into crisp, scannable bite-sized sentences so students never face a dense wall of text.
 */
function splitIntoBullets(text: string): string[] {
  return text
    .split(/(?<=[.!?:])\s+(?=[A-Z0-9«"(])/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

/**
 * Highlights quoted English examples ("...") in crisp emerald green pills
 * and ALL-CAPS grammar keywords in bold indigo so students scan visually.
 */
function renderColorCodedRule(sentence: string): React.ReactNode {
  const parts = sentence.split(/("[^"]+")/g);
  return parts.map((part, idx) => {
    if (part.startsWith('"') && part.endsWith('"')) {
      return (
        <span
          key={idx}
          className="inline-block px-2 py-0.5 mx-0.5 rounded-lg bg-emerald-100 text-emerald-950 font-extrabold border border-emerald-300"
        >
          {part}
        </span>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export const LessonsView: React.FC<LessonsViewProps> = ({
  selectedModuleId,
  onSelectModule,
  showFrenchTips,
  readLessons,
  onMarkLessonRead,
  onOpenFiche,
  onPracticeModule,
}) => {
  const mod = GRAMMAR_MODULES.find((m) => m.id === selectedModuleId) || GRAMMAR_MODULES[0];
  const accent = ACCENT_STYLES[mod.accent];
  const sticker = MODULE_STICKERS[mod.id] || { emoji: '✨', vibe: 'Lesson', shapeClass: 'rounded-3xl' };
  const isRead = Boolean(readLessons[mod.id]);

  const ruleBulletsEn = splitIntoBullets(mod.goldenRuleEn);
  const ruleBulletsFr = splitIntoBullets(mod.goldenRuleFr);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Illustrated Lessons Header Banner */}
      <div className="pop-card rounded-[28px] overflow-hidden bg-gradient-to-r from-sky-50 via-white to-indigo-50">
        <div className="grid grid-cols-1 md:grid-cols-12 items-center">
          <div className="md:col-span-8 p-5 sm:p-6 space-y-2">
            <span className="font-hand text-xl font-bold text-sky-700">
              Visual Grammar Lessons 📖
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1E1B4B] leading-tight">
              Mind maps, colour-coded bullets &amp; zero walls of text.
            </h1>
            {/* Visual Colour Legend */}
            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs font-extrabold">
              <span className="px-2.5 py-1 rounded-full bg-rose-100 text-rose-700 border border-rose-300">
                🔴 Red = Explanation / Why
              </span>
              <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300">
                🟢 Green = Correct Examples
              </span>
              <span className="px-2.5 py-1 rounded-full bg-[#FFE066] text-[#1E1B4B] border border-[#1E1B4B]/40">
                🟡 Yellow = Must Remember
              </span>
            </div>
          </div>
          <div className="md:col-span-4 h-36 md:h-full border-t-2 md:border-t-0 md:border-l-2 border-[#1E1B4B] bg-[#FFFBF5]">
            <img
              src="./images/banner-lessons.jpg"
              alt="Colorful sketchbook, Big Ben sticker, speech bubbles and yellow highlighter"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Module Selector */}
        <aside className="lg:col-span-4 xl:col-span-3 space-y-2">
          <div className="pop-card rounded-3xl p-3.5">
            <div className="px-2 py-1.5 font-hand text-lg font-bold text-[#FF5A5F]">
              Core Priority Modules ✨
            </div>
            <div className="space-y-1.5 mb-4">
              {GRAMMAR_MODULES.filter((m) => m.tier === 'core').map((item) => {
                const active = item.id === mod.id;
                const itemAccent = ACCENT_STYLES[item.accent];
                const st = MODULE_STICKERS[item.id];
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectModule(item.id)}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-2xl text-left text-sm font-bold border-2 transition-all cursor-pointer ${
                      active
                        ? `${itemAccent.tabBg} ${itemAccent.tabText} border-[#1E1B4B] shadow-[0_3px_0_#1E1B4B]`
                        : 'border-transparent text-[#1E1B4B]/80 hover:bg-amber-50 hover:border-[#1E1B4B]/20'
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <span className="text-base">{st?.emoji ?? '✨'}</span>
                      <span className="truncate">{item.shortTitle}</span>
                    </span>
                    {readLessons[item.id] && (
                      <CheckCircle2 className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-emerald-600'}`} />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="px-2 py-1.5 font-hand text-lg font-bold text-emerald-700 border-t-2 border-dashed border-[#1E1B4B]/15 pt-3">
              Expression Upgraders 🚀
            </div>
            <div className="space-y-1.5 mb-4">
              {GRAMMAR_MODULES.filter((m) => m.tier === 'level-up').map((item) => {
                const active = item.id === mod.id;
                const itemAccent = ACCENT_STYLES[item.accent];
                const st = MODULE_STICKERS[item.id];
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectModule(item.id)}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-2xl text-left text-sm font-bold border-2 transition-all cursor-pointer ${
                      active
                        ? `${itemAccent.tabBg} ${itemAccent.tabText} border-[#1E1B4B] shadow-[0_3px_0_#1E1B4B]`
                        : 'border-transparent text-[#1E1B4B]/80 hover:bg-amber-50 hover:border-[#1E1B4B]/20'
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <span className="text-base">{st?.emoji ?? '🚀'}</span>
                      <span className="truncate">{item.shortTitle}</span>
                    </span>
                    {readLessons[item.id] && (
                      <CheckCircle2 className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-emerald-600'}`} />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="px-2 py-1.5 font-hand text-lg font-bold text-purple-700 border-t-2 border-dashed border-[#1E1B4B]/15 pt-3">
              Methodology 🖼️
            </div>
            <div className="space-y-1.5">
              {GRAMMAR_MODULES.filter((m) => m.tier === 'methodology').map((item) => {
                const active = item.id === mod.id;
                const itemAccent = ACCENT_STYLES[item.accent];
                const st = MODULE_STICKERS[item.id];
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectModule(item.id)}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-2xl text-left text-sm font-bold border-2 transition-all cursor-pointer ${
                      active
                        ? `${itemAccent.tabBg} ${itemAccent.tabText} border-[#1E1B4B] shadow-[0_3px_0_#1E1B4B]`
                        : 'border-transparent text-[#1E1B4B]/80 hover:bg-amber-50 hover:border-[#1E1B4B]/20'
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <span className="text-base">{st?.emoji ?? '🖼️'}</span>
                      <span className="truncate">{item.shortTitle}</span>
                    </span>
                    {readLessons[item.id] && (
                      <CheckCircle2 className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-emerald-600'}`} />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Main Lesson Content */}
        <article className="lg:col-span-8 xl:col-span-9 space-y-6">
          {/* 1. Vibrant Title Banner + Instant 1-Line Formula */}
          <div className="pop-card rounded-[28px] overflow-hidden">
            <div className={`${accent.gradBg} px-6 py-4 border-b-2 border-[#1E1B4B] flex flex-wrap items-center justify-between gap-3`}>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-white border-2 border-[#1E1B4B] shadow-[0_3px_0_#1E1B4B] flex items-center justify-center text-2xl">
                  {sticker.emoji}
                </div>
                <div className="text-white">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#1E1B4B] text-white text-xs font-extrabold">
                      Lesson #{mod.number}
                    </span>
                    <span className="text-xs font-bold bg-white/25 px-2.5 py-0.5 rounded-full">
                      {mod.levelTag}
                    </span>
                  </div>
                  <div className="font-hand text-lg font-bold drop-shadow-[0_1px_1px_rgba(30,27,75,0.4)]">
                    {sticker.vibe}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onOpenFiche(mod.id)}
                  className="pop-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-extrabold bg-[#FFE066] text-[#1E1B4B] cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Fiche Bristol</span>
                </button>
                <button
                  type="button"
                  onClick={() => onPracticeModule(mod.id)}
                  className="pop-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-extrabold bg-white text-[#1E1B4B] cursor-pointer"
                >
                  <Dumbbell className="w-3.5 h-3.5 text-[#FF5A5F]" />
                  <span>Play Exercises!</span>
                </button>
              </div>
            </div>

            <div className="p-6 sm:p-7 space-y-5">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1E1B4B] mb-2">
                  {mod.title}
                </h2>
                {/* Super clear highlighted takeaway strip */}
                <div className="inline-block rounded-2xl bg-[#FFF4CC] border-2 border-[#1E1B4B] px-4 py-2.5 text-sm sm:text-base font-extrabold text-[#1E1B4B] shadow-[0_3px_0_#1E1B4B]">
                  ⭐ Must Remember: {mod.ficheSummaryEn}
                </div>
              </div>

              {/* Bite-Sized Explanation Bullets (RED for explanations!) */}
              <div className="rounded-3xl border-2 border-rose-300 bg-rose-50/75 p-5 space-y-3">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-rose-700">
                  <Lightbulb className="w-4 h-4 text-rose-600" />
                  <span>How It Works — Step-by-Step Explanation</span>
                </div>
                <ul className="space-y-2.5">
                  {ruleBulletsEn.map((sentence, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm sm:text-base leading-relaxed">
                      <span className="mt-1.5 w-2.5 h-2.5 rounded-full bg-rose-500 shrink-0" />
                      <span className="font-bold text-rose-800">{renderColorCodedRule(sentence)}</span>
                    </li>
                  ))}
                </ul>

                {showFrenchTips && (
                  <div className="mt-3 pt-3 border-t-2 border-dashed border-rose-300 space-y-2 bg-white/85 rounded-2xl p-4">
                    <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-indigo-800">
                      <Languages className="w-4 h-4 text-indigo-700" />
                      <span>Explication en français (Astuce Lycée)</span>
                    </div>
                    <ul className="space-y-1.5">
                      {ruleBulletsFr.map((frLine, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs sm:text-sm font-semibold text-indigo-950 leading-relaxed">
                          <span className="text-rose-600 font-extrabold">▸</span>
                          <span>{frLine}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Visual Image Position Map for Module #13 */}
              {mod.id === 'image-description-layout' && (
                <ImagePositionMap showFrenchTips={showFrenchTips} />
              )}
            </div>
          </div>

          {/* 2. Interactive Visual Mind Map */}
          <LessonMindMap mod={mod} showFrenchTips={showFrenchTips} />

          {/* 3. Pronunciation Spotlight (Kept prominent & joyful!) */}
          {mod.pronunciation && mod.pronunciation.length > 0 && (
            <div className="pop-card rounded-[28px] p-6 bg-gradient-to-br from-sky-50/80 via-white to-violet-50/70">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div>
                  <h3 className="font-display text-xl sm:text-2xl font-extrabold text-[#1E1B4B]">
                    🎧 Pronunciation Spotlight
                  </h3>
                  <p className="text-sm font-semibold text-slate-600">
                    Tap the audio buttons to train your ear and speak with confidence!
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {mod.pronunciation.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-3xl border-2 border-[#1E1B4B] bg-white p-4 shadow-[0_4px_0_#1E1B4B] flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display font-extrabold text-lg text-[#1E1B4B]">{item.word}</span>
                          <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-[#FFE066] text-[#1E1B4B] border border-[#1E1B4B]">
                            {item.ipa}
                          </span>
                        </div>
                        <AudioButton text={item.word.replace(/\s*\/\s*/g, '. ')} />
                      </div>
                      <p className="text-xs sm:text-sm font-bold text-rose-700 leading-relaxed">
                        • {item.noteEn}
                      </p>
                      {showFrenchTips && (
                        <p className="text-xs font-semibold text-indigo-800 bg-indigo-50/80 rounded-xl px-2.5 py-1.5">
                          FR : {item.noteFr}
                        </p>
                      )}
                    </div>
                    <div className="pt-2.5 border-t-2 border-dashed border-slate-200 flex items-center justify-between gap-2">
                      <span className="text-xs sm:text-sm font-bold text-emerald-900">
                        “{item.sampleSentence}”
                      </span>
                      <AudioButton text={item.sampleSentence} label="Play" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4. Colour-Coded Quick Reference Cheat-Sheet */}
          <div className="pop-card rounded-[28px] p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <h3 className="font-display text-xl font-extrabold text-[#1E1B4B]">
                ⚡ Quick Reference Table
              </h3>
              <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-3 py-1 rounded-full flex items-center gap-1">
                <Volume2 className="w-3.5 h-3.5" /> Tap Listen to hear every example
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b-2 border-[#1E1B4B] text-xs uppercase tracking-wider text-[#1E1B4B]">
                    <th className="py-2.5 pr-4 font-extrabold">{mod.tableHeaders[0]}</th>
                    <th className="py-2.5 pr-4 font-extrabold text-rose-700">{mod.tableHeaders[1]}</th>
                    <th className="py-2.5 pr-4 font-extrabold text-emerald-800">{mod.tableHeaders[2]}</th>
                    <th className="py-2.5 text-right font-extrabold">Audio</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/80">
                  {mod.patternRows.map((row, idx) => (
                    <tr key={idx} className="hover:bg-[#FFF8E6] transition-colors">
                      <td className="py-3.5 pr-4 whitespace-nowrap">
                        <span className={`inline-block px-2.5 py-1 rounded-xl text-xs font-extrabold border ${accent.badge}`}>
                          {row.col1}
                        </span>
                      </td>
                      <td className="py-3.5 pr-4 text-rose-700 font-bold">{row.col2}</td>
                      <td className="py-3.5 pr-4 text-emerald-950 font-bold">{row.col3}</td>
                      <td className="py-3.5 text-right">
                        {row.audio && <AudioButton text={row.audio} label="Listen" />}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 5. Classic High-School Traps (NO STRIKETHROUGH — clean boxed highlight on the exact error!) */}
          <div className="pop-card rounded-[28px] p-6">
            <div className="mb-4">
              <h3 className="font-display text-xl font-extrabold text-[#1E1B4B]">
                🚨 Spot the Classic Traps (Mistake Highlighted Clearly!)
              </h3>
              <p className="text-xs font-semibold text-slate-600 mt-0.5">
                Look at the <span className="px-1.5 py-0.5 rounded bg-rose-200 text-rose-950 font-extrabold">red box</span> to see the exact error, and the <span className="px-1.5 py-0.5 rounded bg-emerald-200 text-emerald-950 font-extrabold">green box</span> for the fix.
              </p>
            </div>
            <div className="space-y-4">
              {mod.traps.map((trap, idx) => (
                <div
                  key={idx}
                  className="rounded-3xl border-2 border-[#1E1B4B] overflow-hidden bg-white shadow-[0_3px_0_#1E1B4B]"
                >
                  <div className="px-4 py-2.5 bg-[#FFF4CC] border-b-2 border-[#1E1B4B] flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-[#1E1B4B]">
                      🚨 Trap #{idx + 1}: {trap.label}
                    </span>
                    <AudioButton text={trap.right} label="Hear correct" />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 divide-y-2 md:divide-y-0 md:divide-x-2 divide-[#1E1B4B]/15">
                    <div className="p-4 bg-rose-50/70">
                      <div className="flex items-center gap-1.5 text-xs font-extrabold text-rose-700 mb-2">
                        <XCircle className="w-4 h-4" /> Mistake (Don&apos;t write this)
                      </div>
                      <TrapSentenceHighlight wrong={trap.wrong} right={trap.right} variant="wrong" />
                    </div>
                    <div className="p-4 bg-emerald-50/70">
                      <div className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-700 mb-2">
                        <CheckCircle2 className="w-4 h-4" /> Clean English (Write this!)
                      </div>
                      <TrapSentenceHighlight wrong={trap.wrong} right={trap.right} variant="right" />
                    </div>
                  </div>
                  {/* RED Explanation Box */}
                  <div className="px-4 py-3.5 bg-white border-t-2 border-dashed border-rose-200 space-y-1.5">
                    <div className="flex items-start gap-2 text-xs sm:text-sm font-bold text-rose-700">
                      <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[11px] font-extrabold shrink-0">
                        WHY?
                      </span>
                      <span>{trap.whyEn}</span>
                    </div>
                    {showFrenchTips && (
                      <div className="flex items-start gap-2 text-xs sm:text-sm font-semibold text-indigo-900 pl-1">
                        <span className="text-rose-600 font-extrabold">▸</span>
                        <span>
                          <strong>FR :</strong> {trap.whyFr}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 6. Level Up Your Expression (A2 -> B1/B2) */}
          <div className="pop-card rounded-[28px] bg-gradient-to-br from-[#312E81] via-[#4F46E5] to-[#7C3AED] text-white p-6">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#FFE066] mb-1">
              <Sparkles className="w-4 h-4" />
              <span>Glow-Up Your Essays &amp; Oral Exams</span>
            </div>
            <h3 className="font-display text-2xl font-extrabold mb-4">
              Upgrade Basic A2 Sentences to Natural B1/B2 English 🚀
            </h3>
            <div className="space-y-3.5">
              {mod.expressionUpgrades.map((up, idx) => (
                <div key={idx} className="rounded-2xl bg-white/12 border-2 border-white/25 p-4 space-y-2.5 backdrop-blur-xs">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 text-sm">
                    <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-white/90 text-xs font-extrabold w-fit">
                      A2 Basic
                    </span>
                    <span className="text-white/85">{up.basic}</span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#FFE066] text-[#1E1B4B] text-xs font-extrabold w-fit">
                        B1/B2 Glow-Up ✨
                      </span>
                      <span className="font-bold text-white">{up.upgraded}</span>
                    </div>
                    <AudioButton
                      text={up.upgraded}
                      className="!bg-white !text-[#1E1B4B] !border-[#1E1B4B] shrink-0"
                    />
                  </div>
                  <ul className="text-xs text-white/95 pt-2 border-t border-white/20 space-y-1">
                    <li>• {up.tipEn}</li>
                    {showFrenchTips && <li className="text-[#FFE066] font-semibold">• FR : {up.tipFr}</li>}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {/* Lesson Footer Actions */}
          <div className="pop-card rounded-3xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => onMarkLessonRead(mod.id)}
              className={`pop-btn inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-extrabold cursor-pointer ${
                isRead ? 'bg-emerald-400 text-[#1E1B4B]' : 'bg-white text-[#1E1B4B]'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isRead ? 'Lesson Reviewed! ✅' : 'Mark Lesson as Read'}</span>
            </button>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onOpenFiche(mod.id)}
                className="pop-btn inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#FFE066] text-[#1E1B4B] text-sm font-extrabold cursor-pointer"
              >
                <FileText className="w-4 h-4" />
                <span>Notes on Fiche Bristol</span>
              </button>
              <button
                type="button"
                onClick={() => onPracticeModule(mod.id)}
                className={`pop-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-extrabold cursor-pointer ${accent.button}`}
              >
                <span>Play This Module</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
};
