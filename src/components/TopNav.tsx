import React from 'react';
import {
  BookOpen,
  Dumbbell,
  FileText,
  Flame,
  GraduationCap,
  Home,
  Languages,
  LineChart,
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
  const navItems: { id: NavSection; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'home', label: 'Overview', icon: <Home className="w-4 h-4" /> },
    { id: 'lessons', label: 'Lessons', icon: <BookOpen className="w-4 h-4" /> },
    {
      id: 'exercises',
      label: 'Exercises',
      icon: <Dumbbell className="w-4 h-4" />,
      badge: mistakeCount > 0 ? mistakeCount : undefined,
    },
    { id: 'fiches', label: 'Fiches Bristol', icon: <FileText className="w-4 h-4" /> },
    { id: 'feedback', label: 'Feedback & Report', icon: <LineChart className="w-4 h-4" /> },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-[#E5DFD3] bg-[#F7F4EE]/92 backdrop-blur-md no-print">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between gap-3 h-16">
          {/* Brand */}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="flex items-center gap-2.5 text-left group cursor-pointer"
          >
            <div className="w-9 h-9 rounded-xl bg-[#1B2230] text-[#F7F4EE] flex items-center justify-center shadow-sm group-hover:bg-indigo-700 transition-colors">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div className="leading-tight">
              <div className="font-display font-bold text-base sm:text-lg text-[#1B2230] tracking-tight">
                Grammar Studio
              </div>
              <div className="text-[11px] font-medium text-slate-500 hidden sm:block">
                High School English Expression Lab
              </div>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1 bg-white/80 p-1 rounded-xl border border-[#E5DFD3] shadow-2xs">
            {navItems.map((item) => {
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`relative flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#1B2230] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                  {item.badge !== undefined && (
                    <span
                      title="Items in Mistake Lab"
                      className={`ml-0.5 px-1.5 py-0.2 rounded-full text-[11px] font-bold font-mono ${
                        active ? 'bg-rose-500 text-white' : 'bg-rose-100 text-rose-700'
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
                className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold font-mono"
              >
                <Flame className="w-3.5 h-3.5 text-amber-600 fill-amber-500" />
                <span>{streak}</span>
              </div>
            )}

            <button
              type="button"
              onClick={onToggleFrenchTips}
              title="Toggle optional French hints & L1 trap explanations"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all cursor-pointer ${
                showFrenchTips
                  ? 'bg-indigo-50 border-indigo-300 text-indigo-800 shadow-2xs'
                  : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              <Languages className="w-3.5 h-3.5" />
              <span>FR Tips: {showFrenchTips ? 'ON' : 'OFF'}</span>
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Navigation Bar */}
        <nav className="flex lg:hidden items-center gap-1 overflow-x-auto pb-2.5 pt-0.5 -mx-1 px-1">
          {navItems.map((item) => {
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  active
                    ? 'bg-[#1B2230] text-white'
                    : 'bg-white/80 text-slate-600 border border-[#E5DFD3]'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
                {item.badge !== undefined && (
                  <span
                    className={`px-1.5 rounded-full text-[10px] font-bold font-mono ${
                      active ? 'bg-rose-500 text-white' : 'bg-rose-100 text-rose-700'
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
