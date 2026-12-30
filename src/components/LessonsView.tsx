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

interface LessonsViewProps {
  selectedModuleId: string;
  onSelectModule: (moduleId: string) => void;
  showFrenchTips: boolean;
  readLessons: Record<string, boolean>;
  onMarkLessonRead: (moduleId: string) => void;
  onOpenFiche: (moduleId: string) => void;
  onPracticeModule: (moduleId: string) => void;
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

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Illustrated Lessons Header Banner */}
      <div className="pop-card rounded-[28px] overflow-hidden bg-gradient-to-r from-sky-50 via-white to-indigo-50">
        <div className="grid grid-cols-1 md:grid-cols-12 items-center">
          <div className="md:col-span-8 p-5 sm:p-6">
            <span className="font-hand text-xl font-bold text-sky-700">
              Visual Grammar Lessons 📖
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1E1B4B] leading-tight">
              Clear rules, real traps &amp; B1/B2 upgrades — zero boring textbook jargon.
            </h1>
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
          {/* Header Card */}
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

            <div className="p-6 sm:p-7 space-y-6">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1E1B4B] mb-1.5">
                  {mod.title}
                </h2>
                <p className="text-slate-600 text-base font-medium">{mod.tagline}</p>
              </div>

              {/* The Golden Rule */}
              <div className={`rounded-3xl border-2 border-[#1E1B4B] p-5 ${accent.softBg} shadow-[0_4px_0_#1E1B4B]`}>
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider mb-2 text-[#1E1B4B]">
                  <Lightbulb className={`w-4 h-4 ${accent.text}`} />
                  <span className="marker-highlight">The Golden Rule</span>
                </div>
                <p className="text-[#1E1B4B] text-sm sm:text-base leading-relaxed font-semibold">
                  {mod.goldenRuleEn}
                </p>

                {showFrenchTips && (
                  <div className="mt-4 pt-3.5 border-t-2 border-dashed border-[#1E1B4B]/20 flex items-start gap-2.5 text-sm text-indigo-950 leading-relaxed bg-white/70 rounded-2xl p-3.5">
                    <Languages className="w-4 h-4 text-indigo-700 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-extrabold text-indigo-800">Astuce FR : </span>
                      {mod.goldenRuleFr}
                    </div>
                  </div>
                )}
              </div>

              {/* Visual Image Position Map for Image Description Module */}
              {mod.id === 'image-description-layout' && (
                <ImagePositionMap showFrenchTips={showFrenchTips} />
              )}

              {/* Essential Takeaways */}
              <div>
                <h3 className="font-display text-xl font-extrabold text-[#1E1B4B] mb-3">
                  Key Rules to Remember 📌
                </h3>
                <ul className="space-y-3">
                  {mod.keyPointsEn.map((point, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-sm bg-[#FFFBF5] rounded-2xl p-3.5 border-2 border-[#1E1B4B]/10">
                      <span className={`mt-0.5 w-6 h-6 rounded-full flex items-center justify-center text-xs font-extrabold text-white shrink-0 ${accent.tabBg}`}>
                        {idx + 1}
                      </span>
                      <div>
                        <p className="font-bold text-[#1E1B4B]">{point}</p>
                        {showFrenchTips && mod.keyPointsFr[idx] && (
                          <p className="text-xs text-indigo-800 font-medium mt-1">FR : {mod.keyPointsFr[idx]}</p>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Visual Pattern Table */}
          <div className="pop-card rounded-[28px] p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <h3 className="font-display text-xl font-extrabold text-[#1E1B4B]">
                Quick Reference Cheat-Sheet ⚡
              </h3>
              <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-3 py-1 rounded-full flex items-center gap-1">
                <Volume2 className="w-3.5 h-3.5" /> Tap Listen to hear native pronunciation
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b-2 border-[#1E1B4B] text-xs uppercase tracking-wider text-[#1E1B4B]">
                    {mod.tableHeaders.map((h, i) => (
                      <th key={i} className="py-2.5 pr-4 font-extrabold">
                        {h}
                      </th>
                    ))}
                    <th className="py-2.5 text-right font-extrabold">Audio</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/80">
                  {mod.patternRows.map((row, idx) => (
                    <tr key={idx} className="hover:bg-[#FFF8E6] transition-colors">
                      <td className="py-3.5 pr-4 font-extrabold text-[#1E1B4B] whitespace-nowrap">{row.col1}</td>
                      <td className="py-3.5 pr-4 text-slate-700 font-medium">{row.col2}</td>
                      <td className="py-3.5 pr-4 text-[#1E1B4B] font-semibold">{row.col3}</td>
                      <td className="py-3.5 text-right">
                        {row.audio && <AudioButton text={row.audio} label="Listen" />}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pronunciation Lab */}
          {mod.pronunciation && mod.pronunciation.length > 0 && (
            <div className="pop-card rounded-[28px] p-6 bg-gradient-to-br from-sky-50/70 via-white to-violet-50/60">
              <h3 className="font-display text-xl font-extrabold text-[#1E1B4B] mb-1">
                🎧 Pronunciation Spotlight
              </h3>
              <p className="text-sm font-medium text-slate-600 mb-4">
                Train your ear so speaking &amp; spelling click together!
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {mod.pronunciation.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-3xl border-2 border-[#1E1B4B] bg-white p-4 shadow-[0_4px_0_#1E1B4B] flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <div>
                          <span className="font-display font-extrabold text-lg text-[#1E1B4B]">{item.word}</span>
                          <span className="ml-2 text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-[#FFE066] text-[#1E1B4B] border border-[#1E1B4B]">
                            {item.ipa}
                          </span>
                        </div>
                        <AudioButton text={item.word.replace(/\s*\/\s*/g, '. ')} />
                      </div>
                      <p className="text-xs font-medium text-slate-700 leading-relaxed">{item.noteEn}</p>
                      {showFrenchTips && (
                        <p className="text-xs font-semibold text-indigo-800 mt-1">FR : {item.noteFr}</p>
                      )}
                    </div>
                    <div className="pt-2.5 border-t-2 border-dashed border-slate-200 flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold italic text-[#1E1B4B]">“{item.sampleSentence}”</span>
                      <AudioButton text={item.sampleSentence} label="Play" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Common Trap vs. Correct English */}
          <div className="pop-card rounded-[28px] p-6">
            <h3 className="font-display text-xl font-extrabold text-[#1E1B4B] mb-4">
              Classic High-School Traps vs. Clean English 🎯
            </h3>
            <div className="space-y-4">
              {mod.traps.map((trap, idx) => (
                <div
                  key={idx}
                  className="rounded-3xl border-2 border-[#1E1B4B] overflow-hidden bg-white shadow-[0_3px_0_#1E1B4B]"
                >
                  <div className="px-4 py-2.5 bg-[#FFF4CC] border-b-2 border-[#1E1B4B] flex items-center justify-between">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-[#1E1B4B]">
                      🚨 Trap #{idx + 1}: {trap.label}
                    </span>
                    <AudioButton text={trap.right} label="Hear correct" />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 divide-y-2 md:divide-y-0 md:divide-x-2 divide-[#1E1B4B]/15">
                    <div className="p-4 bg-rose-50/75">
                      <div className="flex items-center gap-1.5 text-xs font-extrabold text-rose-700 mb-1">
                        <XCircle className="w-4 h-4" /> Don&apos;t write this
                      </div>
                      <p className="text-sm font-bold text-rose-950 line-through decoration-rose-500 decoration-2">
                        {trap.wrong}
                      </p>
                    </div>
                    <div className="p-4 bg-emerald-50/75">
                      <div className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-700 mb-1">
                        <CheckCircle2 className="w-4 h-4" /> Write this instead!
                      </div>
                      <p className="text-sm font-extrabold text-emerald-950">{trap.right}</p>
                    </div>
                  </div>
                  <div className="px-4 py-3 bg-white border-t border-slate-200 text-xs sm:text-sm text-slate-700 space-y-1">
                    <p>
                      <strong className="text-[#1E1B4B]">Why?</strong> {trap.whyEn}
                    </p>
                    {showFrenchTips && (
                      <p className="text-indigo-800 font-medium">
                        <strong>FR :</strong> {trap.whyFr}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Level Up Your Expression (A2 -> B1/B2) */}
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
                  <p className="text-xs text-white/90 pt-2 border-t border-white/20">
                    {up.tipEn}
                    {showFrenchTips && <span className="block text-[#FFE066] font-semibold mt-0.5">FR : {up.tipFr}</span>}
                  </p>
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
