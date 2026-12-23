import { MAPS_UNAVAILABLE } from './availability';

/** Shown where a map would be when Maps isn't configured. */
export default function MapUnavailable({ className = '' }: { className?: string }) {
  return (
    <div
      role="note"
      className={`flex h-full min-h-[300px] flex-col items-center justify-center gap-2 border-[3px] border-dashed border-tar/40 bg-chalk-deep p-6 text-center ${className}`}
    >
      <span className="letter text-letter-sm text-enamel">Map not available</span>
      <span className="max-w-sm text-sm text-tar/70">{MAPS_UNAVAILABLE}</span>
    </div>
  );
}
