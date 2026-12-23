import { PaintedLink } from '../../ui/Button';
import Lettering from '../../ui/Lettering';
import Reveal from '../../ui/Reveal';
import Signature from '../../ui/Signature';
import Footer from '../Home/Footer';
import Navbar from '../Home/Navbar';

const STEPS = [
  ['Pick-up', 'Drop a pin where passengers meet you. An exact spot lets them see how far it is.'],
  ['Drop-off', 'Where they get out. It does not have to be where your trip ends.'],
  ['Route', 'Choose the road you will really drive, so people along it find you.'],
  ['Schedule', 'Day, departure time, how many seats, and the price per seat.'],
  ['Car', 'Make and model, plus anything passengers should know before they book.'],
] as const;

const FACTS = [
  [
    'A fair price, suggested',
    'We suggest about ₹3 a kilometre per seat (never under ₹250). You can go up or down.',
  ],
  ['Up to three seats', 'Two in the back and one in front, so everyone travels in comfort.'],
  [
    'Three hours ahead',
    'Rides go up at least three hours before they leave, so passengers can plan.',
  ],
  [
    'Paid when they book',
    'Passengers pay through Razorpay at booking. A seat counts only once VoyaGo verifies the payment.',
  ],
  [
    'You know who is coming',
    'Your ride plan lists every passenger with their phone number. They can message you first.',
  ],
  [
    'You can cancel',
    'From your ride plan. Message anyone booked first, so they can make other plans.',
  ],
] as const;

const PublishRide = () => (
  <div className="flex min-h-screen flex-col bg-chalk">
    <Navbar />
    <main className="flex-1">
      <section className="bg-tar p-2 md:p-4">
        <div className="tape bg-enamel px-5 py-14 text-chalk md:px-12 md:py-20">
          <div className="mx-auto grid max-w-board items-end gap-10 md:grid-cols-[1.2fr_1fr]">
            <div>
              <Lettering as="h1" className="text-letter-xl leading-[0.88]">
                Driving anyway?
                <br />
                <span className="text-marigold">Fill the empty seats</span>
              </Lettering>
              <p className="mt-5 max-w-xl text-lg text-chalk/85">
                Publish your trip and share the fuel and tolls with passengers going your way. Every
                passenger has an account, and you can see who they are before you set off.
              </p>
              <PaintedLink to="/ride-pickup" paint="marigold" size="md" className="mt-8">
                Publish a ride
              </PaintedLink>
            </div>
            <ol className="space-y-2" aria-label="The five steps">
              {STEPS.map(([name], i) => (
                <li key={name} className="flex items-center gap-4 border-b-2 border-chalk/25 pb-2">
                  <span className="figures letter w-8 text-letter-md leading-none text-marigold">
                    {i + 1}
                  </span>
                  <span className="letter text-letter-sm">{name}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="steps-title"
        className="mx-auto max-w-board px-5 py-16 md:px-10 md:py-24"
      >
        <Lettering id="steps-title" className="mb-10 text-letter-lg text-enamel">
          Five steps to publish
        </Lettering>
        <ol className="grid gap-5 md:grid-cols-5">
          {STEPS.map(([name, body], i) => (
            <Reveal key={name} as="li" delay={i * 0.06} className="panel flex flex-col p-5">
              <span className="figures letter text-[3.5rem] leading-none text-vermilion">
                {i + 1}
              </span>
              <h3 className="letter mt-3 text-letter-sm">{name}</h3>
              <p className="mt-2 text-tar/75">{body}</p>
            </Reveal>
          ))}
        </ol>
      </section>

      <section aria-labelledby="facts-title" className="bg-chalk-deep">
        <div className="tape-strip" aria-hidden />
        <div className="mx-auto grid max-w-board gap-10 px-5 py-16 md:grid-cols-[1fr_2fr] md:px-10 md:py-24">
          <div className="md:sticky md:top-32 md:self-start">
            <Lettering id="facts-title" className="text-letter-lg text-enamel">
              Good to know
            </Lettering>
            <p className="mt-3 max-w-sm text-tar/75">
              The rules every VoyaGo ride follows, for drivers and passengers alike.
            </p>
          </div>
          <dl className="grid gap-x-8 gap-y-8 sm:grid-cols-2">
            {FACTS.map(([title, body], i) => (
              <Reveal key={title} delay={(i % 2) * 0.06} className="border-t-[3px] border-tar pt-4">
                <dt className="text-lg font-semibold">{title}</dt>
                <dd className="mt-1 text-tar/75">{body}</dd>
              </Reveal>
            ))}
          </dl>
        </div>
      </section>

      <section className="mx-auto flex max-w-board flex-col items-start gap-6 px-5 py-16 md:flex-row md:items-center md:justify-between md:px-10">
        <p className="letter text-letter-md text-tar">Your next trip, a little lighter on fuel.</p>
        <PaintedLink to="/ride-pickup" paint="vermilion" size="md">
          Start with the pick-up
        </PaintedLink>
      </section>
      <div className="mx-auto max-w-board px-5 pb-10 md:px-10">
        <Signature />
      </div>
    </main>
    <Footer />
  </div>
);

export default PublishRide;
