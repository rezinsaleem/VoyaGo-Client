import { MAPS_UNAVAILABLE } from './availability';

/** Shown where a map would be when Maps isn't configured. */
export default function MapUnavailable({ className = '' }: { className?: string }) {
  return (
    <div
      role="note"
      className={`flex h-full min-h-[300px] items-center justify-center rounded-lg border border-dashed border-gray-300 bg-gray-50 p-6 text-center text-gray-600 ${className}`}
    >
      {MAPS_UNAVAILABLE}
    </div>
  );
}
