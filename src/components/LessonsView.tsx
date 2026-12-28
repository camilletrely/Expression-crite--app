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
import { ACCENT_STYLES } from '../utils/theme';
import { AudioButton } from './AudioButton';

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
  const isRead = Boolean(readLessons[mod.id]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in">
      {/* Left Module Selector */}
      <aside className="lg:col-span-4 xl:col-span-3 space-y-2">
        <div className="bg-white rounded-2xl border border-[#E5DFD3] p-3 shadow-2xs">
          <div className="px-2 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Core Priority Modules
          </div>
          <div className="space-y-1 mb-3">
            {GRAMMAR_MODULES.filter((m) => m.tier === 'core').map((item) => {
              const active = item.id === mod.id;
              const itemAccent = ACCENT_STYLES[item.accent];
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectModule(item.id)}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-left text-sm font-semibold transition-all cursor-pointer ${
                    active
                      ? `${itemAccent.tabBg} ${itemAccent.tabText} shadow-xs`
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <span className={`text-xs font-mono ${active ? 'opacity-90' : 'text-slate-400'}`}>
                      {item.number}
                    </span>
                    <span className="truncate">{item.shortTitle}</span>
                  </span>
                  {readLessons[item.id] && (
                    <CheckCircle2 className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-emerald-600'}`} />
                  )}
                </button>
              );
            })}
          </div>

          <div className="px-2 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-t border-slate-100 pt-3">
            Expression Upgraders
          </div>
          <div className="space-y-1">
            {GRAMMAR_MODULES.filter((m) => m.tier === 'level-up').map((item) => {
              const active = item.id === mod.id;
              const itemAccent = ACCENT_STYLES[item.accent];
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectModule(item.id)}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-left text-sm font-semibold transition-all cursor-pointer ${
                    active
                      ? `${itemAccent.tabBg} ${itemAccent.tabText} shadow-xs`
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <span className={`text-xs font-mono ${active ? 'opacity-90' : 'text-slate-400'}`}>
                      {item.number}
                    </span>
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
        <div className="bg-white rounded-3xl border border-[#E5DFD3] p-6 sm:p-7 shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2">
              <span className={`px-2.5 py-1 rounded-lg text-xs font-bold font-mono border ${accent.badge}`}>
                Lesson #{mod.number}
              </span>
              <span className="text-xs font-semibold text-slate-500">{mod.levelTag}</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onOpenFiche(mod.id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100 cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Open Fiche Bristol</span>
              </button>
              <button
                type="button"
                onClick={() => onPracticeModule(mod.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${accent.button}`}
              >
                <Dumbbell className="w-3.5 h-3.5" />
                <span>Practice Now</span>
              </button>
            </div>
          </div>

          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1B2230] mb-2">
            {mod.title}
          </h1>
          <p className="text-slate-600 text-base mb-5">{mod.tagline}</p>

          {/* The Golden Rule */}
          <div className={`rounded-2xl border p-5 ${accent.softBg} ${accent.softBorder}`}>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider mb-2 text-slate-800">
              <Lightbulb className={`w-4 h-4 ${accent.text}`} />
              <span>The Golden Rule</span>
            </div>
            <p className="text-slate-800 text-sm sm:text-base leading-relaxed font-medium">
              {mod.goldenRuleEn}
            </p>

            {showFrenchTips && (
              <div className="mt-3.5 pt-3.5 border-t border-black/10 flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed">
                <Languages className="w-4 h-4 text-indigo-700 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-indigo-900">Astuce FR : </span>
                  {mod.goldenRuleFr}
                </div>
              </div>
            )}
          </div>

          {/* Essential Takeaways */}
          <div className="mt-6">
            <h2 className="font-display text-lg font-bold text-[#1B2230] mb-3">
              Key Rules to Remember
            </h2>
            <ul className="space-y-2.5">
              {mod.keyPointsEn.map((point, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <span className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${accent.bar}`} />
                  <div>
                    <p className="font-medium text-slate-800">{point}</p>
                    {showFrenchTips && mod.keyPointsFr[idx] && (
                      <p className="text-xs text-slate-500 mt-0.5">FR : {mod.keyPointsFr[idx]}</p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Visual Pattern Table */}
        <div className="bg-white rounded-3xl border border-[#E5DFD3] p-6 shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-xl font-bold text-[#1B2230]">
              Quick Reference Chart
            </h2>
            <span className="text-xs text-slate-500 flex items-center gap-1">
              <Volume2 className="w-3.5 h-3.5" /> Click speaker buttons to hear natural pronunciation
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b-2 border-[#E5DFD3] text-xs uppercase tracking-wider text-slate-500">
                  {mod.tableHeaders.map((h, i) => (
                    <th key={i} className="py-2.5 pr-4 font-bold">
                      {h}
                    </th>
                  ))}
                  <th className="py-2.5 text-right font-bold">Audio</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {mod.patternRows.map((row, idx) => (
                  <tr key={idx} className="hover:bg-[#FAF8F4] transition-colors">
                    <td className="py-3 pr-4 font-bold text-[#1B2230] whitespace-nowrap">{row.col1}</td>
                    <td className="py-3 pr-4 text-slate-700">{row.col2}</td>
                    <td className="py-3 pr-4 text-slate-800 font-medium">{row.col3}</td>
                    <td className="py-3 text-right">
                      {row.audio && <AudioButton text={row.audio} label="Listen" />}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pronunciation Lab (when available) */}
        {mod.pronunciation && mod.pronunciation.length > 0 && (
          <div className="bg-white rounded-3xl border border-[#E5DFD3] p-6 shadow-2xs">
            <h2 className="font-display text-xl font-bold text-[#1B2230] mb-1">
              Pronunciation Spotlight
            </h2>
            <p className="text-sm text-slate-500 mb-4">
              Train your ear so spelling and speaking reinforce each other.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {mod.pronunciation.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-[#E5DFD3] bg-[#FAF8F4] p-4 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <div>
                        <span className="font-bold text-base text-[#1B2230]">{item.word}</span>
                        <span className="ml-2 font-mono text-xs px-2 py-0.5 rounded bg-white border border-slate-200 text-indigo-700">
                          {item.ipa}
                        </span>
                      </div>
                      <AudioButton text={item.word.replace(/\s*\/\s*/g, '. ')} />
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">{item.noteEn}</p>
                    {showFrenchTips && (
                      <p className="text-xs text-indigo-800/90 mt-1">FR : {item.noteFr}</p>
                    )}
                  </div>
                  <div className="pt-2.5 border-t border-[#E5DFD3] flex items-center justify-between gap-2">
                    <span className="text-xs italic text-slate-700">“{item.sampleSentence}”</span>
                    <AudioButton text={item.sampleSentence} label="Sentence" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Common Trap vs. Correct English */}
        <div className="bg-white rounded-3xl border border-[#E5DFD3] p-6 shadow-2xs">
          <h2 className="font-display text-xl font-bold text-[#1B2230] mb-4">
            Common High-School Traps vs. Correct English
          </h2>
          <div className="space-y-3.5">
            {mod.traps.map((trap, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-[#E5DFD3] overflow-hidden bg-[#FAF8F4]"
              >
                <div className="px-4 py-2 bg-slate-100/80 border-b border-[#E5DFD3] flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                    Trap #{idx + 1}: {trap.label}
                  </span>
                  <AudioButton text={trap.right} label="Hear correct form" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#E5DFD3]">
                  <div className="p-4 bg-rose-50/50">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-rose-700 mb-1">
                      <XCircle className="w-4 h-4" /> Don’t write
                    </div>
                    <p className="text-sm font-medium text-rose-950 line-through decoration-rose-400">
                      {trap.wrong}
                    </p>
                  </div>
                  <div className="p-4 bg-emerald-50/50">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 mb-1">
                      <CheckCircle2 className="w-4 h-4" /> Write instead
                    </div>
                    <p className="text-sm font-semibold text-emerald-950">{trap.right}</p>
                  </div>
                </div>
                <div className="px-4 py-3 bg-white border-t border-[#E5DFD3] text-xs text-slate-700 space-y-1">
                  <p>
                    <strong className="text-slate-900">Why?</strong> {trap.whyEn}
                  </p>
                  {showFrenchTips && (
                    <p className="text-indigo-800">
                      <strong>FR :</strong> {trap.whyFr}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Level Up Your Expression (A2 -> B1/B2) */}
        <div className="bg-[#1B2230] text-white rounded-3xl p-6 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300 mb-2">
            <Sparkles className="w-4 h-4" />
            <span>Level Up Your Expression (Essays & Oral Exams)</span>
          </div>
          <h2 className="font-display text-xl font-bold mb-4">
            Turn Basic Sentences into Confident B1/B2 English
          </h2>
          <div className="space-y-3.5">
            {mod.expressionUpgrades.map((up, idx) => (
              <div key={idx} className="rounded-2xl bg-white/8 border border-white/15 p-4 space-y-2.5">
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 text-sm">
                  <span className="px-2 py-0.5 rounded bg-white/10 text-slate-300 text-xs font-bold w-fit">
                    A2 Basic
                  </span>
                  <span className="text-slate-300">{up.basic}</span>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-xs font-bold w-fit">
                      B1/B2 Upgrade
                    </span>
                    <span className="font-semibold text-white">{up.upgraded}</span>
                  </div>
                  <AudioButton
                    text={up.upgraded}
                    className="!bg-white/15 !text-white !border-white/25 hover:!bg-white/25 shrink-0"
                  />
                </div>
                <p className="text-xs text-slate-300 pt-1 border-t border-white/10">
                  {up.tipEn}
                  {showFrenchTips && <span className="block text-amber-200/90 mt-0.5">FR : {up.tipFr}</span>}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Lesson Footer Actions */}
        <div className="bg-white rounded-2xl border border-[#E5DFD3] p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onMarkLessonRead(mod.id)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border transition-all cursor-pointer ${
              isRead
                ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                : 'bg-slate-50 border-slate-300 text-slate-700 hover:bg-emerald-50 hover:border-emerald-300'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{isRead ? 'Lesson Marked as Reviewed' : 'Mark Lesson as Reviewed'}</span>
          </button>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onOpenFiche(mod.id)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 text-sm font-semibold hover:bg-amber-100 transition-colors cursor-pointer"
            >
              <FileText className="w-4 h-4" />
              <span>Take Notes on Fiche Bristol</span>
            </button>
            <button
              type="button"
              onClick={() => onPracticeModule(mod.id)}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${accent.button}`}
            >
              <span>Practice This Module</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </article>
    </div>
  );
};
