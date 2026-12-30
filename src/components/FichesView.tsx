import React, { useMemo, useState } from 'react';
import { Pin, Printer, Search } from 'lucide-react';
import { GRAMMAR_MODULES } from '../data/modules';
import { ACCENT_STYLES, MODULE_STICKERS } from '../utils/theme';
import { FicheBristolCard } from './FicheBristolCard';

interface FichesViewProps {
  selectedModuleId: string;
  onSelectModule: (moduleId: string) => void;
  showFrenchTips: boolean;
  personalNotes: Record<string, string>;
  onUpdateNote: (moduleId: string, note: string) => void;
  pinnedFiches: string[];
  onTogglePin: (moduleId: string) => void;
  onOpenLesson: (moduleId: string) => void;
  onPracticeModule: (moduleId: string) => void;
}

type FilterMode = 'all' | 'core' | 'level-up' | 'methodology' | 'pinned';

export const FichesView: React.FC<FichesViewProps> = ({
  selectedModuleId,
  onSelectModule,
  showFrenchTips,
  personalNotes,
  onUpdateNote,
  pinnedFiches,
  onTogglePin,
  onOpenLesson,
  onPracticeModule,
}) => {
  const [filter, setFilter] = useState<FilterMode>('all');
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'focus' | 'deck'>('focus');
  const [printAllMode, setPrintAllMode] = useState(false);

  const filteredModules = useMemo(() => {
    const q = search.trim().toLowerCase();
    return GRAMMAR_MODULES.filter((m) => {
      if (filter === 'core' && m.tier !== 'core') return false;
      if (filter === 'level-up' && m.tier !== 'level-up') return false;
      if (filter === 'methodology' && m.tier !== 'methodology') return false;
      if (filter === 'pinned' && !pinnedFiches.includes(m.id)) return false;
      if (!q) return true;
      const haystack = [
        m.title,
        m.tagline,
        m.ficheSummaryEn,
        m.ficheSummaryFr,
        m.ficheWatchOutEn,
        personalNotes[m.id] || '',
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [filter, search, pinnedFiches, personalNotes]);

  const activeModule =
    filteredModules.find((m) => m.id === selectedModuleId) ||
    filteredModules[0] ||
    GRAMMAR_MODULES[0];

  const handlePrintAll = () => {
    setPrintAllMode(true);
    window.setTimeout(() => {
      window.print();
      window.setTimeout(() => setPrintAllMode(false), 400);
    }, 80);
  };

  const handlePrintSingle = () => {
    setPrintAllMode(false);
    window.setTimeout(() => window.print(), 60);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Illustrated Fiches Bristol Header & Controls */}
      <div className="pop-card rounded-[28px] overflow-hidden bg-gradient-to-r from-[#FFF8E1] via-white to-rose-50/60 no-print">
        <div className="grid grid-cols-1 md:grid-cols-12 items-center border-b-2 border-[#1E1B4B]/15">
          <div className="md:col-span-8 p-5 sm:p-6 space-y-2">
            <span className="font-hand text-xl font-bold text-amber-800">
              Your Aesthetic Study Deck 🗂️✨
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1E1B4B]">
              Fiches Bristol &amp; Personal Notes
            </h1>
            <p className="text-sm font-medium text-slate-600">
              Pin your trickiest rules, jot down your own examples directly on the cards, and print your deck as PDF sheets before a test!
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <div className="inline-flex rounded-full bg-white p-1 border-2 border-[#1E1B4B] text-xs font-extrabold">
                <button
                  type="button"
                  onClick={() => setViewMode('focus')}
                  className={`px-3.5 py-1.5 rounded-full transition-all cursor-pointer ${
                    viewMode === 'focus' ? 'bg-[#4F46E5] text-white' : 'text-[#1E1B4B]'
                  }`}
                >
                  Single Card
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('deck')}
                  className={`px-3.5 py-1.5 rounded-full transition-all cursor-pointer ${
                    viewMode === 'deck' ? 'bg-[#4F46E5] text-white' : 'text-[#1E1B4B]'
                  }`}
                >
                  All Cards ({filteredModules.length})
                </button>
              </div>

              <button
                type="button"
                onClick={handlePrintAll}
                className="pop-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FFE066] text-[#1E1B4B] text-xs font-extrabold cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print All Fiches (PDF)</span>
              </button>
            </div>
          </div>

          <div className="md:col-span-4 h-40 md:h-full border-t-2 md:border-t-0 md:border-l-2 border-[#1E1B4B] bg-[#FFFBF5]">
            <img
              src="./images/banner-fiches.jpg"
              alt="Colorful pastel Bristol index cards with highlighters and washi tape"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Search & Filter Row */}
        <div className="p-4 sm:px-6 bg-white/80 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search a rule, trap, or your notes (e.g. women, passive, since, would like)..."
              className="w-full pl-10 pr-4 py-2 rounded-full border-2 border-[#1E1B4B]/20 bg-[#FFFBF5] text-sm font-medium focus:outline-none focus:bg-white focus:border-[#4F46E5]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'all', label: `All (${GRAMMAR_MODULES.length})` },
                { id: 'core', label: `Core (${GRAMMAR_MODULES.filter((m) => m.tier === 'core').length})` },
                { id: 'level-up', label: `Level-Up (${GRAMMAR_MODULES.filter((m) => m.tier === 'level-up').length})` },
                { id: 'methodology', label: `Methodology (${GRAMMAR_MODULES.filter((m) => m.tier === 'methodology').length})` },
                { id: 'pinned', label: `Pinned (${pinnedFiches.length})` },
              ] as { id: FilterMode; label: string }[]
            ).map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setFilter(btn.id)}
                className={`px-3.5 py-2 rounded-full text-xs font-extrabold border-2 transition-all cursor-pointer ${
                  filter === btn.id
                    ? 'bg-[#4F46E5] border-[#1E1B4B] text-white shadow-[0_2px_0_#1E1B4B]'
                    : 'bg-white border-[#1E1B4B]/20 text-[#1E1B4B] hover:border-[#1E1B4B]'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      {filteredModules.length === 0 ? (
        <div className="pop-card rounded-3xl p-10 text-center text-slate-600 font-semibold">
          No Fiches Bristol match your search! Try clearing the filter.
        </div>
      ) : printAllMode || viewMode === 'deck' ? (
        <div className="space-y-8">
          {(printAllMode ? GRAMMAR_MODULES : filteredModules).map((mod) => (
            <div key={mod.id} className={printAllMode ? 'print-break-after' : ''}>
              <FicheBristolCard
                mod={mod}
                showFrenchTips={showFrenchTips}
                personalNote={personalNotes[mod.id] || ''}
                onChangeNote={(val) => onUpdateNote(mod.id, val)}
                isPinned={pinnedFiches.includes(mod.id)}
                onTogglePin={() => onTogglePin(mod.id)}
                onOpenLesson={() => onOpenLesson(mod.id)}
                onPracticeModule={() => onPracticeModule(mod.id)}
              />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Index Card Tabs Rail */}
          <aside className="lg:col-span-4 xl:col-span-3 space-y-1.5 no-print">
            <div className="pop-card rounded-3xl p-3 space-y-1.5">
              {filteredModules.map((mod) => {
                const active = mod.id === activeModule.id;
                const accent = ACCENT_STYLES[mod.accent];
                const st = MODULE_STICKERS[mod.id];
                const pinned = pinnedFiches.includes(mod.id);
                const hasNote = Boolean(personalNotes[mod.id]?.trim());
                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => onSelectModule(mod.id)}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-2xl text-left text-sm font-bold border-2 transition-all cursor-pointer ${
                      active
                        ? `${accent.tabBg} ${accent.tabText} border-[#1E1B4B] shadow-[0_3px_0_#1E1B4B]`
                        : 'border-transparent text-[#1E1B4B]/80 hover:bg-amber-50 hover:border-[#1E1B4B]/20'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-base">{st?.emoji ?? '✨'}</span>
                      <span className="truncate">{mod.shortTitle}</span>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {hasNote && (
                        <span
                          title="Has personal notes"
                          className={`w-2.5 h-2.5 rounded-full ${active ? 'bg-[#FFE066]' : 'bg-indigo-500'}`}
                        />
                      )}
                      {pinned && (
                        <Pin className={`w-3.5 h-3.5 ${active ? 'text-white' : 'text-amber-600'}`} />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Focused Fiche Bristol */}
          <div className="lg:col-span-8 xl:col-span-9">
            <FicheBristolCard
              mod={activeModule}
              showFrenchTips={showFrenchTips}
              personalNote={personalNotes[activeModule.id] || ''}
              onChangeNote={(val) => onUpdateNote(activeModule.id, val)}
              isPinned={pinnedFiches.includes(activeModule.id)}
              onTogglePin={() => onTogglePin(activeModule.id)}
              onOpenLesson={() => onOpenLesson(activeModule.id)}
              onPracticeModule={() => onPracticeModule(activeModule.id)}
              onPrintSingle={handlePrintSingle}
            />
          </div>
        </div>
      )}
    </div>
  );
};
