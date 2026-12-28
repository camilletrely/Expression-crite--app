import { ModuleAccent } from '../types';

export interface AccentStyles {
  tabBg: string;
  tabText: string;
  softBg: string;
  softBorder: string;
  text: string;
  badge: string;
  ring: string;
  button: string;
  bar: string;
  hex: string;
}

export const ACCENT_STYLES: Record<ModuleAccent, AccentStyles> = {
  indigo: {
    tabBg: 'bg-indigo-600',
    tabText: 'text-white',
    softBg: 'bg-indigo-50/90',
    softBorder: 'border-indigo-200',
    text: 'text-indigo-700',
    badge: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    ring: 'stroke-indigo-600',
    button: 'bg-indigo-600 hover:bg-indigo-700 text-white',
    bar: 'bg-indigo-600',
    hex: '#4F46E5',
  },
  amber: {
    tabBg: 'bg-amber-600',
    tabText: 'text-white',
    softBg: 'bg-amber-50/90',
    softBorder: 'border-amber-200',
    text: 'text-amber-800',
    badge: 'bg-amber-100 text-amber-900 border-amber-200',
    ring: 'stroke-amber-600',
    button: 'bg-amber-600 hover:bg-amber-700 text-white',
    bar: 'bg-amber-500',
    hex: '#D97706',
  },
  teal: {
    tabBg: 'bg-teal-600',
    tabText: 'text-white',
    softBg: 'bg-teal-50/90',
    softBorder: 'border-teal-200',
    text: 'text-teal-800',
    badge: 'bg-teal-100 text-teal-900 border-teal-200',
    ring: 'stroke-teal-600',
    button: 'bg-teal-600 hover:bg-teal-700 text-white',
    bar: 'bg-teal-600',
    hex: '#0D9488',
  },
  rose: {
    tabBg: 'bg-rose-600',
    tabText: 'text-white',
    softBg: 'bg-rose-50/90',
    softBorder: 'border-rose-200',
    text: 'text-rose-800',
    badge: 'bg-rose-100 text-rose-900 border-rose-200',
    ring: 'stroke-rose-600',
    button: 'bg-rose-600 hover:bg-rose-700 text-white',
    bar: 'bg-rose-600',
    hex: '#E11D48',
  },
  violet: {
    tabBg: 'bg-violet-600',
    tabText: 'text-white',
    softBg: 'bg-violet-50/90',
    softBorder: 'border-violet-200',
    text: 'text-violet-800',
    badge: 'bg-violet-100 text-violet-900 border-violet-200',
    ring: 'stroke-violet-600',
    button: 'bg-violet-600 hover:bg-violet-700 text-white',
    bar: 'bg-violet-600',
    hex: '#7C3AED',
  },
  sky: {
    tabBg: 'bg-sky-600',
    tabText: 'text-white',
    softBg: 'bg-sky-50/90',
    softBorder: 'border-sky-200',
    text: 'text-sky-800',
    badge: 'bg-sky-100 text-sky-900 border-sky-200',
    ring: 'stroke-sky-600',
    button: 'bg-sky-600 hover:bg-sky-700 text-white',
    bar: 'bg-sky-600',
    hex: '#0284C7',
  },
  emerald: {
    tabBg: 'bg-emerald-600',
    tabText: 'text-white',
    softBg: 'bg-emerald-50/90',
    softBorder: 'border-emerald-200',
    text: 'text-emerald-800',
    badge: 'bg-emerald-100 text-emerald-900 border-emerald-200',
    ring: 'stroke-emerald-600',
    button: 'bg-emerald-600 hover:bg-emerald-700 text-white',
    bar: 'bg-emerald-600',
    hex: '#059669',
  },
  orange: {
    tabBg: 'bg-orange-600',
    tabText: 'text-white',
    softBg: 'bg-orange-50/90',
    softBorder: 'border-orange-200',
    text: 'text-orange-800',
    badge: 'bg-orange-100 text-orange-900 border-orange-200',
    ring: 'stroke-orange-600',
    button: 'bg-orange-600 hover:bg-orange-700 text-white',
    bar: 'bg-orange-600',
    hex: '#EA580C',
  },
};
