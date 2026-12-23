import { FaArrowRight } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { useAppSelector } from '../../../../service/redux/hooks';
import { avatarUrl } from '../../../../utils/avatar';
import { PaintedLink } from '../../../ui/Button';
import Lettering from '../../../ui/Lettering';
import Reveal from '../../../ui/Reveal';
import Signature from '../../../ui/Signature';
import Status from '../../../ui/Status';
import Navbar from '../../Home/Navbar';

const RideComplete = () => {
  const user = useAppSelector((state) => state.user);
  const idWord =
    user.isVerified === 'true'
      ? 'verified'
      : user.isVerified === 'pending'
        ? 'pending'
        : 'unverified';

  // What still makes passengers hesitate to book with this driver.
  const todo = [
    idWord !== 'verified' && {
      key: 'id',
      title: idWord === 'pending' ? 'Your ID is being checked' : 'Get your ID checked',
      body:
        idWord === 'pending'
          ? 'An admin reviews it soon. Passengers see the result next to your name.'
          : 'Passengers see "verified" next to your name. It is the first thing they look for.',
      action: idWord === 'pending' ? null : 'Upload your ID',
    },
    !user.image && {
      key: 'photo',
      title: 'Add a profile photo',
      body: 'A real face makes it easier for passengers to say yes, and to find you at pick-up.',
      action: 'Add a photo',
    },
  ].filter(Boolean) as { key: string; title: string; body: string; action: string | null }[];

  return (
    <div className="flex min-h-screen flex-col bg-chalk">
      <Navbar />
      <main className="flex-1">
        <section className="bg-tar p-2 md:p-4">
          <div className="tape bg-marigold px-5 py-12 md:px-12 md:py-16">
            <div className="mx-auto flex max-w-board flex-col gap-8 md:flex-row md:items-center md:justify-between">
              <div>
                <Lettering as="h1" className="text-letter-xl leading-[0.88] text-tar">
                  Your ride
                  <br />
                  <span className="text-enamel">is up</span>
                </Lettering>
                <p className="mt-4 max-w-xl text-lg text-tar/85">
                  Passengers searching along your route can find it and book a seat now. You'll get
                  their messages in your inbox.
                </p>
              </div>
              <img
                src={avatarUrl(user.image)}
                alt=""
                className="h-28 w-28 shrink-0 border-[4px] border-tar object-cover shadow-panel md:h-36 md:w-36"
              />
            </div>
          </div>
        </section>

        <div className="mx-auto max-w-board px-5 py-12 md:px-10">
          {todo.length > 0 && (
            <section aria-labelledby="todo-title" className="mb-12">
              <Lettering id="todo-title" className="mb-2 text-letter-md text-enamel">
                Fill your seats faster
              </Lettering>
              <div className="mb-6 flex items-center gap-3 text-tar/75">
                Your ID: <Status word={idWord} />
              </div>
              <ul className="grid gap-4 md:grid-cols-2">
                {todo.map((item, i) => (
                  <Reveal key={item.key} as="li" delay={i * 0.08} className="panel p-5">
                    <h3 className="text-lg font-semibold">{item.title}</h3>
                    <p className="mt-1 text-tar/75">{item.body}</p>
                    {item.action && (
                      <Link
                        to="/profile"
                        className="mt-3 inline-flex items-center gap-2 font-semibold text-enamel underline"
                      >
                        {item.action} <FaArrowRight aria-hidden className="text-sm" />
                      </Link>
                    )}
                  </Reveal>
                ))}
              </ul>
            </section>
          )}

          <div className="flex flex-wrap gap-4">
            <PaintedLink to="/ride-plan" paint="enamel" size="md">
              See My Ride Offer
            </PaintedLink>
            <PaintedLink to="/ride-pickup" paint="outline-tar" size="md">
              Publish the return ride
            </PaintedLink>
          </div>
          <Signature className="mt-12" />
        </div>
      </main>
    </div>
  );
};

export default RideComplete;
