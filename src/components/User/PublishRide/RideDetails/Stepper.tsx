import { FaMinus, FaPlus } from 'react-icons/fa';

/** A big number between minus and plus buttons, for seats and price. */
export default function Stepper({
  label,
  unit,
  onDown,
  onUp,
  downDisabled,
  upDisabled,
  children,
}: {
  label: string;
  /** Read after the number by screen readers, e.g. "seats". */
  unit?: string;
  onDown: () => void;
  onUp: () => void;
  downDisabled?: boolean;
  upDisabled?: boolean;
  children: React.ReactNode;
}) {
  const btn =
    'grid h-12 w-12 shrink-0 place-items-center border-[3px] border-tar bg-chalk transition-colors hover:bg-marigold disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-chalk';
  return (
    <div className="flex items-center justify-between gap-3">
      <button
        type="button"
        className={btn}
        onClick={onDown}
        disabled={downDisabled}
        aria-label={`Fewer ${label}`}
      >
        <FaMinus aria-hidden />
      </button>
      <output
        aria-live="polite"
        aria-label={label}
        className="figures letter text-[4.5rem] leading-none text-enamel"
      >
        {children}
        {unit && <span className="sr-only"> {unit}</span>}
      </output>
      <button
        type="button"
        className={btn}
        onClick={onUp}
        disabled={upDisabled}
        aria-label={`More ${label}`}
      >
        <FaPlus aria-hidden />
      </button>
    </div>
  );
}
