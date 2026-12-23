import { motion, useReducedMotion, useScroll, useSpring } from 'framer-motion';
import { useRef } from 'react';
import { FaChevronDown } from 'react-icons/fa';
import { useAppSelector } from '../../../service/redux/hooks';
import { PaintedLink } from '../../ui/Button';
import Lettering from '../../ui/Lettering';
import Reveal from '../../ui/Reveal';
import Signature from '../../ui/Signature';
import Status from '../../ui/Status';
import SearchComponent from '../RideBooking/RideHome/SearchComponent';
import Footer from './Footer';
import Navbar from './Navbar';

/** The four things VoyaGo does to keep a ride safe, in the order a passenger meets them. */
const SAFEGUARDS = [
  {
    when: 'Before you look',
    title: 'Every driver’s ID is checked by a person',
    body: 'Drivers upload a government ID. An admin reviews it by hand before the profile reads Verified, and a rejection comes with the reason.',
    states: ['pending', 'verified', 'rejected'] as const,
  },
  {
    when: 'Before you book',
    title: 'You can talk to the driver first',
    body: 'Ask about the pickup point, luggage or a stop on the way. Messages arrive live, and you can see when they have been read.',
  },
  {
    when: 'When you pay',
    title: 'Payment is confirmed on our server',
    body: 'You pay through Razorpay. VoyaGo checks the payment’s signature on its own server before a seat is yours, so nothing is taken on trust from the browser.',
  },
  {
    when: 'On the day',
    title: 'A seat is never sold twice',
    body: 'If two people go for the last seat at the same moment, one booking goes through and the other is told straight away.',
    states: ['open', 'filling', 'full'] as const,
  },
];

const FAQ = [
  {
    q: 'How do I book a ride?',
    a: 'Search with where you are leaving from, where you are going and the day. Open a ride to see the route, the driver and the seats left, message the driver if you have questions, then pay for your seat through Razorpay.',
  },
  {
    q: 'Who sets the price?',
    a: 'The driver. When publishing, VoyaGo suggests a price per seat from the route distance (about ₹3 a kilometre) and the driver can raise or lower it before publishing.',
  },
  {
    q: 'How do I know the driver is real?',
    a: 'Drivers verify their identity with a government ID, reviewed by an admin. Their profile shows whether that check is pending, verified or rejected.',
  },
  {
    q: 'What if the driver cancels?',
    a: 'Drivers cancel from their ride plan, and the ride is marked cancelled for everyone. We ask drivers to message their passengers before they cancel.',
  },
];

function SafetyRoad() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 75%', 'end 60%'] });
  const drawn = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.4 });

  return (
    <div ref={ref} className="relative">
      {/* The road: tar, with the centre line painted down it as you scroll. */}
      <div aria-hidden className="absolute bottom-0 left-[1.15rem] top-0 w-4 bg-tar md:left-8">
        <motion.div
          className="absolute inset-x-[5px] top-0 h-full origin-top bg-[repeating-linear-gradient(to_bottom,theme(colors.marigold.DEFAULT)_0_22px,transparent_22px_40px)]"
          style={{ scaleY: reduce ? 1 : drawn }}
        />
      </div>

      <ol className="space-y-14 md:space-y-20">
        {SAFEGUARDS.map((item, i) => (
          <li key={item.title} className="relative pl-14 md:pl-24">
            <span
              aria-hidden
              className="absolute left-[0.4rem] top-3 h-7 w-7 rotate-45 border-[3px] border-tar bg-marigold md:left-[1.4rem]"
            />
            <Reveal delay={i * 0.04}>
              <p className="letter text-letter-xs text-vermilion">{item.when}</p>
              <h3 className="letter mt-2 max-w-xl text-letter-md text-enamel">{item.title}</h3>
              <p className="mt-3 max-w-xl text-tar/80">{item.body}</p>
              {item.states && (
                <p
                  className="mt-4 flex flex-wrap items-center gap-2"
                  aria-label="Statuses you will see"
                >
                  {item.states.map((s) => (
                    <Status key={s} word={s} />
                  ))}
                </p>
              )}
            </Reveal>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** A vermilion brush stroke pointing down the road; drawn once after the headline. */
function BrushArrow() {
  return (
    <span aria-hidden className="brush-arrow hidden min-w-0 flex-1 items-center sm:flex">
      <span className="h-[0.14em] flex-1 bg-vermilion" />
      <svg viewBox="0 0 40 48" className="-ml-px h-[0.5em] shrink-0 fill-vermilion">
        <path d="M0 0 L40 24 L0 48 Z" />
      </svg>
    </span>
  );
}

/** An example of a published ride, as passengers see it. Synthetic, and labelled so. */
function ExampleRidePlate() {
  return (
    <figure className="panel relative max-w-md shadow-panel">
      <figcaption className="letter absolute -top-4 right-4 border-[3px] border-tar bg-chalk px-2 pt-1 text-letter-xs">
        Example ride
      </figcaption>
      <div className="flex items-baseline justify-between border-b-[3px] border-tar px-5 pb-3 pt-5">
        <p className="letter text-letter-md text-enamel">Kannur → Kochi</p>
        <Status word="open" />
      </div>
      <dl className="figures grid grid-cols-3 divide-x-[3px] divide-tar">
        {[
          ['Leaves', '14:15'],
          ['Arrives', '20:17'],
          ['Per seat', '₹790'],
        ].map(([k, v]) => (
          <div key={k} className="px-5 py-4">
            <dt className="letter text-letter-xs text-vermilion">{k}</dt>
            <dd className="text-2xl font-semibold">{v}</dd>
          </div>
        ))}
      </dl>
      <p className="border-t-[3px] border-tar px-5 py-3 text-sm text-tar/75">
        262 km by NH66 · 2 seats · Maruti Swift
      </p>
    </figure>
  );
}

const Landing: React.FC = () => {
  const { loggedIn, user } = useAppSelector((state) => state.user);
  const firstName = user?.split(' ')[0];

  return (
    <div className="bg-chalk">
      <Navbar />

      <main>
        {/* The tailboard: headline and the working search, framed in reflector tape. */}
        <section aria-labelledby="hero-title" className="bg-tar p-2 md:p-4">
          <div className="tape bg-enamel text-chalk">
            <div className="mx-auto flex min-h-[calc(100svh-7.5rem)] max-w-board flex-col gap-10 px-5 pb-8 pt-10 md:px-10 md:pt-12">
              <div className="my-auto flex flex-col gap-10 md:gap-12">
                <div>
                  <h1 id="hero-title" className="letter text-letter-xl">
                    <span className="brush-in block">
                      {loggedIn && firstName ? 'Where to,' : 'Share the'}
                    </span>
                    <span className="flex items-center gap-6">
                      <span className="brush-in block text-marigold [animation-delay:150ms]">
                        {loggedIn && firstName ? `${firstName}?` : 'long road'}
                      </span>
                      <BrushArrow />
                    </span>
                  </h1>
                  <p className="mt-6 max-w-2xl text-xl text-chalk/85">
                    Intercity rides with drivers whose ID we have checked. Talk to them before you
                    book, pay securely, and travel together.
                  </p>
                </div>
                <SearchComponent />
              </div>

              <div className="flex flex-wrap items-end justify-between gap-4">
                <p className="letter flex flex-wrap gap-x-8 gap-y-2 text-letter-sm">
                  {['ID checked', 'Chat first', 'Pay safe'].map((t) => (
                    <span key={t} className="inline-flex items-center gap-3">
                      <span aria-hidden className="-mt-1 h-3 w-3 rotate-45 bg-marigold" />
                      {t}
                    </span>
                  ))}
                </p>
                <a
                  href="#safety"
                  className="letter inline-flex items-center gap-2 text-letter-xs text-marigold hover:text-chalk"
                >
                  How we keep rides safe <FaChevronDown aria-hidden className="-mt-1" />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Safety: the road paints itself down the page as each safeguard arrives. */}
        <section id="safety" aria-labelledby="safety-title" className="scroll-mt-24 py-24 md:py-32">
          <div className="mx-auto grid max-w-board gap-14 px-5 md:grid-cols-[0.9fr_1.1fr] md:gap-20 md:px-10">
            <div className="md:sticky md:top-32 md:self-start">
              <Lettering id="safety-title" className="text-letter-lg text-enamel md:text-[4.5rem]">
                How a ride is kept safe
              </Lettering>
              <p className="mt-6 max-w-md text-lg text-tar/80">
                A lorry paints its permit on the back for every car behind it to read. VoyaGo puts
                its safeguards just as plainly, in the order you meet them.
              </p>
            </div>
            <SafetyRoad />
          </div>
        </section>

        {/* For drivers: a marigold board with an example of a published ride. */}
        <section
          aria-labelledby="drive-title"
          className="border-y-[3px] border-tar bg-marigold py-24"
        >
          <div className="mx-auto grid max-w-board items-center gap-14 px-5 md:grid-cols-2 md:px-10">
            <div>
              <Lettering id="drive-title" className="text-letter-lg text-tar md:text-[4.5rem]">
                Driving anyway? Fill the empty seats
              </Lettering>
              <p className="mt-6 max-w-lg text-lg text-tar/85">
                Pick your pickup and drop-off, choose the route on the map, and set a price per
                seat. VoyaGo suggests a fair one from the distance, and passengers share your fuel
                cost.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <PaintedLink to={loggedIn ? '/publish-ride' : '/signup'} paint="enamel" size="md">
                  {loggedIn ? 'Publish a ride' : 'Sign up to drive'}
                </PaintedLink>
              </div>
            </div>
            <Reveal className="md:justify-self-end">
              <ExampleRidePlate />
            </Reveal>
          </div>
        </section>

        <section aria-labelledby="faq-title" className="py-24">
          <div className="mx-auto max-w-board px-5 md:px-10">
            <Lettering id="faq-title" className="text-letter-lg text-enamel">
              Questions people ask
            </Lettering>
            <div className="mt-10 grid gap-x-12 md:grid-cols-2">
              {FAQ.map((item) => (
                <details key={item.q} className="group border-t-[3px] border-tar py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-xl font-semibold [&::-webkit-details-marker]:hidden">
                    {item.q}
                    <FaChevronDown
                      aria-hidden
                      className="shrink-0 text-vermilion transition-transform duration-300 ease-brush group-open:rotate-180"
                    />
                  </summary>
                  <p className="mt-3 max-w-prose text-tar/80">{item.a}</p>
                </details>
              ))}
            </div>
            <Signature className="mt-16 text-enamel" />
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Landing;
