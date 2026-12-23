import { Link } from 'react-router-dom';

/** The registration plate: the VoyaGo mark on a chalk plate, used as the home link. */
export default function Plate({ to = '/', dark = false }: { to?: string; dark?: boolean }) {
  return (
    <Link
      to={to}
      aria-label="VoyaGo home"
      className={`group inline-flex shrink-0 items-center gap-2 border-[3px] border-tar py-1 pl-1.5 pr-3 ${dark ? 'bg-marigold' : 'bg-chalk'}`}
    >
      <img src="/VOYAGO.png" alt="" className="h-8 w-8 bg-chalk" />
      <span className="letter pt-1 text-[1.75rem] leading-none tracking-[0.08em] text-tar">
        VoyaGo
      </span>
    </Link>
  );
}
