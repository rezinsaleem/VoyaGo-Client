import { FaArrowRight } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { useAppSelector } from '../../../service/redux/hooks';
import Reveal from '../../ui/Reveal';
import { idStatus } from './idStatus';

interface Props {
  onEdit: () => void;
  onVerify: () => void;
}

/** The account at a glance, plus what to do next. */
const DefaultProfile = ({ onEdit, onVerify }: Props) => {
  const user = useAppSelector((state) => state.user);
  const publishedRideId = useAppSelector((state) => state.rideDraft.publishedRideId);
  const id = idStatus(user.isVerified);

  const action = 'mt-3 inline-flex items-center gap-2 font-semibold text-enamel underline';

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1fr]">
      <section aria-labelledby="account-title" className="panel self-start">
        <h2
          id="account-title"
          className="letter border-b-[3px] border-tar px-5 pb-1.5 pt-3 text-letter-sm text-enamel"
        >
          Account
        </h2>
        <dl className="divide-y-2 divide-tar/15">
          {[
            ['Name', user.user],
            ['Email', user.email],
            ['Mobile', user.phoneNumber || 'Not added'],
          ].map(([k, v]) => (
            <div key={k} className="grid grid-cols-[6rem_1fr] gap-4 px-5 py-3">
              <dt className="field-label pt-0.5">{k}</dt>
              <dd className="figures min-w-0 break-words font-semibold">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="border-t-[3px] border-tar px-5 py-3">
          <button type="button" onClick={onEdit} className={`${action} mt-0`}>
            Edit details <FaArrowRight aria-hidden className="text-sm" />
          </button>
        </div>
      </section>

      <div className="grid content-start gap-5">
        {id !== 'verified' && (
          <Reveal className="panel border-l-[10px] border-l-marigold p-5">
            <h3 className="text-lg font-semibold">
              {id === 'pending'
                ? 'Your ID is with an admin'
                : id === 'rejected'
                  ? 'Your ID was not accepted'
                  : 'Get your ID checked'}
            </h3>
            <p className="mt-1 text-tar/75">
              {id === 'pending'
                ? 'Once it is approved, "verified" shows next to your name on every ride.'
                : id === 'rejected'
                  ? 'Upload a clear photo of the document again and check the number matches.'
                  : 'Drivers and passengers look for "verified" before anything else.'}
            </p>
            {id !== 'pending' && (
              <button type="button" onClick={onVerify} className={action}>
                {id === 'rejected' ? 'Try again' : 'Upload your ID'}{' '}
                <FaArrowRight aria-hidden className="text-sm" />
              </button>
            )}
          </Reveal>
        )}
        <Reveal delay={0.06} className="panel p-5">
          <h3 className="text-lg font-semibold">Your rides</h3>
          <p className="mt-1 text-tar/75">
            {publishedRideId
              ? 'See who has booked your latest ride, or cancel it.'
              : 'Driving somewhere soon? Publish the trip and share the cost.'}
          </p>
          <Link to={publishedRideId ? '/ride-plan' : '/publish-ride'} className={action}>
            {publishedRideId ? 'Open your ride plan' : 'Publish a ride'}{' '}
            <FaArrowRight aria-hidden className="text-sm" />
          </Link>
        </Reveal>
        <Reveal delay={0.12} className="panel p-5">
          <h3 className="text-lg font-semibold">Messages</h3>
          <p className="mt-1 text-tar/75">Questions to drivers and from passengers.</p>
          <Link to="/inbox" className={action}>
            Open your inbox <FaArrowRight aria-hidden className="text-sm" />
          </Link>
        </Reveal>
      </div>
    </div>
  );
};

export default DefaultProfile;
