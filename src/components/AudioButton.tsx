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
      className={`inline-flex items-center gap-1.5 rounded-full border-2 transition-all cursor-pointer select-none ${
        size === 'sm' ? 'px-2.5 py-1 text-xs font-bold' : 'px-3.5 py-1.5 text-sm font-bold'
      } ${
        playing
          ? 'bg-[#4F46E5] text-white border-[#1E1B4B] shadow-[0_2px_0_#1E1B4B]'
          : 'bg-white text-[#1E1B4B] border-[#1E1B4B]/25 hover:border-[#1E1B4B] hover:bg-[#FFE066]'
      } ${className}`}
    >
      <Volume2 className={size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
      {label && <span>{label}</span>}
    </button>
  );
};
