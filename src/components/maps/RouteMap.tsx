import { FaExternalLinkAlt } from 'react-icons/fa';
import MapUnavailable from './MapUnavailable';

const API_KEY: string | undefined = import.meta.env.VITE_GOOGLE_API;

interface Props {
  from: string;
  to: string;
  routeName?: string;
}

/** The driving route between two addresses, embedded when a Maps key is set. */
export default function RouteMap({ from, to, routeName }: Props) {
  const q = (s: string) => encodeURIComponent(s);
  const directions = `https://www.google.com/maps/dir/?api=1&origin=${q(from)}&destination=${q(to)}&travelmode=driving`;
  return (
    <div className="panel">
      {API_KEY ? (
        <iframe
          title={`Driving route from ${from} to ${to}`}
          src={`https://www.google.com/maps/embed/v1/directions?key=${API_KEY}&origin=${q(from)}&destination=${q(to)}&mode=driving`}
          className="block aspect-[16/9] w-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      ) : (
        <MapUnavailable className="min-h-[220px] border-0" />
      )}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t-[3px] border-tar px-4 py-3">
        <p className="text-sm text-tar/75">
          {routeName ? (
            <>
              Via <span className="font-semibold text-tar">{routeName}</span>
            </>
          ) : (
            'Driving route'
          )}
        </p>
        <a
          href={directions}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 text-sm font-semibold text-enamel underline"
        >
          Open in Google Maps <FaExternalLinkAlt aria-hidden className="text-xs" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      </div>
    </div>
  );
}
