import Navbar from '../User/Home/Navbar';
import Lettering from './Lettering';

const WIZARD_STEPS = ['Pick-up', 'Drop-off', 'Route', 'Schedule', 'Car'] as const;

interface Props {
  /** Zero-based index into WIZARD_STEPS. */
  step: number;
  title: string;
  intro?: React.ReactNode;
  children: React.ReactNode;
  /** Full-bleed content (maps) instead of the centred board. */
  wide?: boolean;
}

/** The publish-ride wizard frame: the step ladder, the question, then the step itself. */
export default function WizardBoard({ step, title, intro, children, wide }: Props) {
  return (
    <div className="flex min-h-screen flex-col bg-chalk">
      <Navbar />
      <header className="bg-enamel text-chalk">
        <div className="mx-auto max-w-board px-5 pb-8 pt-8 md:px-10">
          <ol className="flex flex-wrap gap-x-5 gap-y-1" aria-label="Publishing steps">
            {WIZARD_STEPS.map((name, i) => (
              <li
                key={name}
                aria-current={i === step ? 'step' : undefined}
                className={`letter flex items-center gap-2 text-letter-xs ${
                  i === step ? 'text-marigold' : i < step ? 'text-chalk' : 'text-chalk/70'
                }`}
              >
                <span
                  aria-hidden
                  className={`figures grid h-6 w-6 place-items-center border-2 pt-0.5 text-base leading-none ${
                    i === step
                      ? 'border-marigold bg-marigold text-tar'
                      : i < step
                        ? 'border-chalk bg-chalk text-enamel'
                        : 'border-chalk/70'
                  }`}
                >
                  {i + 1}
                </span>
                {name}
                {i < step && <span className="sr-only">(done)</span>}
              </li>
            ))}
          </ol>
          <Lettering
            as="h1"
            className="mt-6 max-w-4xl text-letter-lg md:text-[4rem] md:leading-[0.92]"
          >
            {title}
          </Lettering>
          {intro && <p className="mt-3 max-w-2xl text-lg text-chalk/85">{intro}</p>}
        </div>
        <div className="tape-strip" aria-hidden />
      </header>
      <main className={wide ? 'flex-1' : 'mx-auto w-full max-w-board flex-1 px-5 py-10 md:px-10'}>
        {children}
      </main>
    </div>
  );
}
