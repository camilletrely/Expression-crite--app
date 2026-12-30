import React, { useMemo, useState } from 'react';
import { FileText, Pin, Printer, Search } from 'lucide-react';
import { GRAMMAR_MODULES } from '../data/modules';
import { ACCENT_STYLES } from '../utils/theme';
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

type FilterMode = 'all' | 'core' | 'level-up' | 'pinned';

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
      {/* Header & Controls */}
      <div className="bg-white rounded-3xl border border-[#E5DFD3] p-5 sm:p-6 shadow-2xs no-print">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-800 mb-1">
              <FileText className="w-3.5 h-3.5" />
              <span>Revision Index Cards · Fiches Bristol</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1B2230]">
              Your Fiches Bristol Deck
            </h1>
            <p className="text-sm text-slate-600 mt-0.5">
              Jot down personal notes, pin tricky rules, jump back and forth to exercises, or print your deck as PDF revision sheets.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setViewMode('focus')}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  viewMode === 'focus' ? 'bg-white text-[#1B2230] shadow-2xs' : 'text-slate-600'
                }`}
              >
                Single Card
              </button>
              <button
                type="button"
                onClick={() => setViewMode('deck')}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  viewMode === 'deck' ? 'bg-white text-[#1B2230] shadow-2xs' : 'text-slate-600'
                }`}
              >
                All Cards ({filteredModules.length})
              </button>
            </div>

            <button
              type="button"
              onClick={handlePrintAll}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1B2230] text-white text-xs font-semibold hover:bg-indigo-700 transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print All Fiches (PDF)</span>
            </button>
          </div>
        </div>

        {/* Search & Filter Row */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search a rule, trap, or your personal notes (e.g. women, since, its, their)..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-[#FAF8F4] text-sm focus:outline-none focus:bg-white focus:border-indigo-400"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'all', label: `All (${GRAMMAR_MODULES.length})` },
                { id: 'core', label: `Core Priority (${GRAMMAR_MODULES.filter((m) => m.tier === 'core').length})` },
                { id: 'level-up', label: `Level-Up (${GRAMMAR_MODULES.filter((m) => m.tier === 'level-up').length})` },
                { id: 'pinned', label: `Pinned (${pinnedFiches.length})` },
              ] as { id: FilterMode; label: string }[]
            ).map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setFilter(btn.id)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                  filter === btn.id
                    ? 'bg-indigo-50 border-indigo-300 text-indigo-800'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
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
        <div className="bg-white rounded-2xl border border-[#E5DFD3] p-10 text-center text-slate-500">
          No Fiches Bristol match your filter. Try clearing the search or switching back to “All”.
        </div>
      ) : printAllMode || viewMode === 'deck' ? (
        <div className="space-y-6">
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
            <div className="bg-white rounded-2xl border border-[#E5DFD3] p-3 shadow-2xs space-y-1">
              {filteredModules.map((mod) => {
                const active = mod.id === activeModule.id;
                const accent = ACCENT_STYLES[mod.accent];
                const pinned = pinnedFiches.includes(mod.id);
                const hasNote = Boolean(personalNotes[mod.id]?.trim());
                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => onSelectModule(mod.id)}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-left text-sm font-semibold transition-all cursor-pointer ${
                      active
                        ? `${accent.tabBg} ${accent.tabText} shadow-xs`
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className={`text-xs font-mono ${active ? 'opacity-90' : 'text-slate-400'}`}>
                        #{mod.number}
                      </span>
                      <span className="truncate">{mod.shortTitle}</span>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {hasNote && (
                        <span
                          title="Has personal notes"
                          className={`w-2 h-2 rounded-full ${active ? 'bg-amber-300' : 'bg-indigo-500'}`}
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
