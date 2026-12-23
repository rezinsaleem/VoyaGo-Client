/**
 * Statuses are lettered words from a fixed ladder, never coloured pills.
 * Each word gets one paint; the word itself carries the meaning.
 */
const PAINT = {
  open: 'bg-marigold text-tar',
  filling: 'bg-chalk text-tar',
  full: 'bg-tar text-chalk',
  cancelled: 'bg-vermilion text-chalk',
  verified: 'bg-marigold text-tar',
  pending: 'bg-chalk text-tar',
  rejected: 'bg-vermilion text-chalk',
  unverified: 'bg-chalk text-tar',
  blocked: 'bg-vermilion text-chalk',
  active: 'bg-marigold text-tar',
} as const;

export type StatusWord = keyof typeof PAINT;

export default function Status({ word, className = '' }: { word: StatusWord; className?: string }) {
  return (
    <span
      className={`letter inline-block border-2 border-tar px-2 pb-0.5 pt-1 text-letter-xs ${PAINT[word]} ${className}`}
    >
      {word}
    </span>
  );
}
