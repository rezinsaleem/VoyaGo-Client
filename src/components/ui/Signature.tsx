/** The painter's signature: the mark appears once per screen, lettered small. */
export default function Signature({ className = '' }: { className?: string }) {
  return (
    <span className={`letter inline-flex items-center gap-2 text-letter-xs ${className}`}>
      <span aria-hidden className="h-2.5 w-2.5 rotate-45 bg-marigold" />
      Painted by VoyaGo
    </span>
  );
}
