import React from 'react';
import {
  BookOpen,
  Dumbbell,
  FileText,
  Flame,
  Home,
  Languages,
  LineChart,
  Sparkles,
} from 'lucide-react';
import { NavSection } from '../types';

interface TopNavProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  showFrenchTips: boolean;
  onToggleFrenchTips: () => void;
  mistakeCount: number;
  streak: number;
}

export const TopNav: React.FC<TopNavProps> = ({
  activeSection,
  onNavigate,
  showFrenchTips,
  onToggleFrenchTips,
  mistakeCount,
  streak,
}) => {
  const navItems: {
    id: NavSection;
    label: string;
    activeBg: string;
    icon: React.ReactNode;
    badge?: number;
  }[] = [
    { id: 'home', label: 'Home', activeBg: 'bg-[#4F46E5] text-white', icon: <Home className="w-4 h-4" /> },
    { id: 'lessons', label: 'Lessons', activeBg: 'bg-[#0EA5E9] text-white', icon: <BookOpen className="w-4 h-4" /> },
    {
      id: 'exercises',
      label: 'Play & Drill',
      activeBg: 'bg-[#FF5A5F] text-white',
      icon: <Dumbbell className="w-4 h-4" />,
      badge: mistakeCount > 0 ? mistakeCount : undefined,
    },
    { id: 'fiches', label: 'Fiches Bristol', activeBg: 'bg-[#FFB703] text-[#1E1B4B]', icon: <FileText className="w-4 h-4" /> },
    { id: 'feedback', label: 'My Progress', activeBg: 'bg-[#10B981] text-white', icon: <LineChart className="w-4 h-4" /> },
  ];

  return (
    <header className="sticky top-0 z-30 border-b-2 border-[#1E1B4B] bg-[#FFFBF5]/95 backdrop-blur-md no-print">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between gap-3 h-[72px]">
          {/* Playful Brand */}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="flex items-center gap-3 text-left group cursor-pointer"
          >
            <div className="w-11 h-11 rounded-2xl bg-[#FFE066] border-2 border-[#1E1B4B] shadow-[0_3px_0_#1E1B4B] flex items-center justify-center group-hover:-rotate-6 transition-transform">
              <Sparkles className="w-5 h-5 text-[#1E1B4B]" />
            </div>
            <div className="leading-tight">
              <div className="font-display font-extrabold text-lg sm:text-xl text-[#1E1B4B] tracking-tight flex items-center gap-1.5">
                <span>Grammar Studio</span>
                <span className="hidden xl:inline-block text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#FF5A5F] text-white -rotate-2">
                  LYCÉE
                </span>
              </div>
              <div className="font-hand text-sm text-indigo-700 hidden sm:block -mt-0.5">
                Level up your English expression ✨
              </div>
            </div>
          </button>

          {/* Desktop Navigation Pills */}
          <nav className="hidden lg:flex items-center gap-1.5 bg-white p-1.5 rounded-full border-2 border-[#1E1B4B] shadow-[0_3px_0_#1E1B4B]">
            {navItems.map((item) => {
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`relative flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold transition-all cursor-pointer ${
                    active
                      ? `${item.activeBg} shadow-xs`
                      : 'text-[#1E1B4B]/75 hover:text-[#1E1B4B] hover:bg-amber-50'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                  {item.badge !== undefined && (
                    <span
                      title="Items in Mistake Lab"
                      className={`ml-0.5 px-1.5 py-0.2 rounded-full text-[11px] font-extrabold ${
                        active ? 'bg-white text-[#FF5A5F]' : 'bg-rose-500 text-white'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Controls: Streak + FR Tips Toggle */}
          <div className="flex items-center gap-2">
            {streak > 0 && (
              <div
                title="Current correct answer streak"
                className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#FFE066] border-2 border-[#1E1B4B] text-[#1E1B4B] text-xs font-extrabold shadow-[0_2px_0_#1E1B4B]"
              >
                <Flame className="w-4 h-4 text-[#FF5A5F] fill-[#FF5A5F]" />
                <span>{streak}</span>
              </div>
            )}

            <button
              type="button"
              onClick={onToggleFrenchTips}
              title="Toggle optional French hints & L1 trap explanations"
              className={`pop-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-extrabold cursor-pointer ${
                showFrenchTips
                  ? 'bg-indigo-100 text-indigo-950'
                  : 'bg-white text-slate-600'
              }`}
            >
              <Languages className="w-3.5 h-3.5 text-indigo-700" />
              <span>FR Tips: {showFrenchTips ? 'ON' : 'OFF'}</span>
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Navigation Bar */}
        <nav className="flex lg:hidden items-center gap-1.5 overflow-x-auto pb-3 pt-0.5 -mx-1 px-1">
          {navItems.map((item) => {
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap border-2 border-[#1E1B4B] transition-all cursor-pointer ${
                  active ? `${item.activeBg} shadow-[0_2px_0_#1E1B4B]` : 'bg-white text-[#1E1B4B]'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
                {item.badge !== undefined && (
                  <span
                    className={`px-1.5 rounded-full text-[10px] font-extrabold ${
                      active ? 'bg-white text-[#FF5A5F]' : 'bg-rose-500 text-white'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
