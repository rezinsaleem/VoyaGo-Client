import { Link } from 'react-router-dom';

/** The registration plate: the VoyaGo mark on a marigold plate, used as the home link. */
export default function Plate({ to = '/' }: { to?: string }) {
  return (
    <Link
      to={to}
      aria-label="VoyaGo home"
      className="group inline-flex shrink-0 items-center gap-2 border-[3px] border-tar bg-marigold py-1 pl-1 pr-3"
    >
      <span className="border-2 border-tar bg-chalk p-0.5">
        <img src="/VOYAGO.png" alt="" className="h-7 w-7" />
      </span>
      <span className="letter pt-1 text-[1.75rem] leading-none tracking-[0.08em] text-tar">
        VoyaGo
      </span>
    </Link>
  );
}
