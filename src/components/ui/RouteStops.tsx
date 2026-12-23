import { splitPlace } from '../../utils/place';

interface StopProps {
  time: string;
  address: string;
  note?: string;
  last?: boolean;
}

/** One stop on a trip timeline: time, place, full address and an optional note. */
export function Stop({ time, address, note, last }: StopProps) {
  const place = splitPlace(address);
  return (
    <li className="relative grid grid-cols-[4.5rem_1fr] gap-4 pb-8 last:pb-0">
      <p className="figures text-2xl font-semibold">{time || '—'}</p>
      <div className="relative pl-6">
        <span
          aria-hidden
          className="absolute left-0 top-2 h-3.5 w-3.5 rotate-45 border-2 border-tar bg-marigold"
        />
        {!last && (
          <span
            aria-hidden
            className="absolute left-[5px] top-6 h-[calc(100%+0.5rem)] w-[3px] bg-enamel"
          />
        )}
        <p className="text-lg font-semibold">{place.name}</p>
        <p className="text-sm text-tar/70">{address}</p>
        {note && <p className="mt-1 text-sm text-tar/70">{note}</p>}
      </div>
    </li>
  );
}

/** A two-stop trip in a panel. */
export default function RouteStops({ children }: { children: React.ReactNode }) {
  return <ol className="panel p-6">{children}</ol>;
}
