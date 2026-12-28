import React, { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { isSpeechSupported, speakEnglish } from '../utils/speech';

interface AudioButtonProps {
  text: string;
  label?: string;
  size?: 'sm' | 'md';
  className?: string;
}

export const AudioButton: React.FC<AudioButtonProps> = ({
  text,
  label,
  size = 'sm',
  className = '',
}) => {
  const [playing, setPlaying] = useState(false);

  if (!isSpeechSupported()) return null;

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPlaying(true);
    speakEnglish(text);
    window.setTimeout(() => setPlaying(false), 1200);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      title={`Listen: "${text}"`}
      className={`inline-flex items-center gap-1.5 rounded-full border transition-all cursor-pointer select-none ${
        size === 'sm' ? 'px-2.5 py-1 text-xs font-medium' : 'px-3.5 py-1.5 text-sm font-medium'
      } ${
        playing
          ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
          : 'bg-white/90 text-slate-700 border-slate-200 hover:border-indigo-300 hover:text-indigo-700 hover:bg-indigo-50/60'
      } ${className}`}
    >
      <Volume2 className={size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
      {label && <span>{label}</span>}
    </button>
  );
};
