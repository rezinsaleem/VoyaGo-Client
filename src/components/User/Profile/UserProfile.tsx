import { useState } from 'react';
import { useAppSelector } from '../../../service/redux/hooks';
import { avatarUrl } from '../../../utils/avatar';
import Status from '../../ui/Status';
import Footer from '../Home/Footer';
import Navbar from '../Home/Navbar';
import ChangePassword from './ChangePassword';
import DefaultProfile from './DefaultProfile';
import EditProfile from './EditProfile';
import Trips from './Trips';
import VerifyID from './VerifyID';
import { idStatus } from './idStatus';

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'trips', label: 'Trips' },
  { id: 'edit', label: 'Edit profile' },
  { id: 'password', label: 'Password' },
  { id: 'id', label: 'ID check' },
] as const;
type Tab = (typeof TABS)[number]['id'];

const UserProfile = () => {
  const user = useAppSelector((state) => state.user);
  const [tab, setTab] = useState<Tab>('overview');
  const back = () => setTab('overview');

  // Arrow keys move between tabs, as in any tablist.
  const onTabKey = (e: React.KeyboardEvent, i: number) => {
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    const next = TABS[(i + step + TABS.length) % TABS.length].id;
    setTab(next);
    document.getElementById(`tab-${next}`)?.focus();
  };

  return (
    <div className="flex min-h-screen flex-col bg-chalk">
      <Navbar />
      <header className="bg-enamel text-chalk">
        <div className="mx-auto flex max-w-board items-center gap-5 px-5 pb-8 pt-10 md:gap-8 md:px-10">
          <img
            src={avatarUrl(user.image)}
            alt=""
            className="h-20 w-20 shrink-0 border-[4px] border-chalk object-cover md:h-28 md:w-28"
          />
          <div className="min-w-0">
            <h1 className="letter brush-in truncate text-letter-lg md:text-[4.5rem] md:leading-[0.9]">
              {user.user}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-chalk/85">
              <span>ID</span>
              <Status word={idStatus(user.isVerified)} className="bg-chalk" />
            </div>
          </div>
        </div>
        <div className="mx-auto max-w-board px-5 md:px-10">
          <div role="tablist" aria-label="Profile" className="flex flex-wrap gap-1">
            {TABS.map((t, i) => {
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  id={`tab-${t.id}`}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  aria-controls="profile-panel"
                  tabIndex={active ? 0 : -1}
                  onClick={() => setTab(t.id)}
                  onKeyDown={(e) => onTabKey(e, i)}
                  className={`letter shrink-0 border-[3px] border-b-0 px-4 pb-1.5 pt-2.5 text-letter-xs transition-colors ${
                    active
                      ? 'border-tar bg-chalk text-tar'
                      : 'border-transparent text-chalk/80 hover:text-marigold'
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>
        <div className="h-[3px] bg-tar" aria-hidden />
      </header>

      <main
        id="profile-panel"
        role="tabpanel"
        aria-labelledby={`tab-${tab}`}
        className="mx-auto w-full max-w-board flex-1 px-5 py-10 md:px-10"
      >
        {tab === 'overview' && (
          <DefaultProfile
            onEdit={() => setTab('edit')}
            onVerify={() => setTab('id')}
            onTrips={() => setTab('trips')}
          />
        )}
        {tab === 'trips' && <Trips />}
        {tab === 'edit' && <EditProfile onUpdate={back} />}
        {tab === 'password' && <ChangePassword onUpdate={back} />}
        {tab === 'id' && <VerifyID />}
      </main>
      <Footer />
    </div>
  );
};

export default UserProfile;
