import React from 'react';

interface TrapSentenceHighlightProps {
  wrong: string;
  right: string;
  variant: 'wrong' | 'right';
}

function cleanToken(w: string): string {
  return w.toLowerCase().replace(/^[^a-z0-9']+|[^a-z0-9']+$/gi, '');
}

/**
 * Highlights ONLY the differing words between `wrong` and `right` cleanly with NO strikethrough,
 * so high-school students immediately spot the exact mistake and its correction.
 */
export const TrapSentenceHighlight: React.FC<TrapSentenceHighlightProps> = ({
  wrong,
  right,
  variant,
}) => {
  const wrongWords = wrong.split(/\s+/);
  const rightWords = right.split(/\s+/);

  const wrongSet = new Set(wrongWords.map(cleanToken));
  const rightSet = new Set(rightWords.map(cleanToken));

  const targetWords = variant === 'wrong' ? wrongWords : rightWords;
  const compareSet = variant === 'wrong' ? rightSet : wrongSet;

  return (
    <p className="text-sm sm:text-base font-semibold leading-relaxed text-[#1E1B4B]">
      {targetWords.map((word, idx) => {
        const cleaned = cleanToken(word);
        const isDiff = cleaned.length > 0 && !compareSet.has(cleaned);

        if (!isDiff) {
          return (
            <React.Fragment key={idx}>
              {word}
              {idx < targetWords.length - 1 ? ' ' : ''}
            </React.Fragment>
          );
        }

        const pillClass =
          variant === 'wrong'
            ? 'bg-rose-200 text-rose-950 font-extrabold px-1.5 py-0.5 rounded-md border border-rose-400'
            : 'bg-emerald-200 text-emerald-950 font-extrabold px-1.5 py-0.5 rounded-md border border-emerald-400';

        return (
          <React.Fragment key={idx}>
            <span className={pillClass}>{word}</span>
            {idx < targetWords.length - 1 ? ' ' : ''}
          </React.Fragment>
        );
      })}
    </p>
  );
};
