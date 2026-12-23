import type { ReactNode } from 'react';
import Navbar from '../User/Home/Navbar';
import Signature from './Signature';

interface Props {
  title: ReactNode;
  intro?: ReactNode;
  /** Short lettered lines under the intro, e.g. what happens next. */
  notes?: string[];
  children: ReactNode;
  /** Admin pages pass their own top bar. */
  nav?: ReactNode;
}

/**
 * The account screens: a tailboard on the left that says where you are, and a
 * chalk panel on the right holding the form.
 */
export default function AuthBoard({ title, intro, notes, children, nav }: Props) {
  return (
    <div className="min-h-screen bg-tar">
      {nav ?? <Navbar tape={false} />}
      <main className="p-2 md:p-4">
        <div className="tape bg-enamel text-chalk">
          <div className="mx-auto grid min-h-[calc(100svh-8rem)] max-w-board items-center gap-10 px-5 py-12 md:grid-cols-[1fr_minmax(0,30rem)] md:gap-16 md:px-10">
            <div>
              <h1 className="letter brush-in text-letter-lg md:text-[5rem] md:leading-[0.85]">
                {title}
              </h1>
              {intro && <p className="mt-6 max-w-lg text-lg text-chalk/85">{intro}</p>}
              {notes && (
                <ul className="letter mt-8 space-y-2 text-letter-sm">
                  {notes.map((n) => (
                    <li key={n} className="flex items-center gap-3">
                      <span aria-hidden className="-mt-1 h-3 w-3 rotate-45 bg-marigold" />
                      {n}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="panel p-6 md:p-8">
              {children}
              <Signature className="mt-8 text-enamel" />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
