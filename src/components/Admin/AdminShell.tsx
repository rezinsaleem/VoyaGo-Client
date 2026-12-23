import { FaCar, FaChartBar, FaIdCard, FaSignOutAlt, FaUsers } from 'react-icons/fa';
import { NavLink } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../service/redux/hooks';
import { endAdminSession } from '../../service/redux/session';

const LINKS = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: FaChartBar },
  { to: '/admin/user-management', label: 'Users', icon: FaUsers },
  { to: '/admin/ride-management', label: 'Rides', icon: FaCar },
  { to: '/admin/ID-approval', label: 'ID checks', icon: FaIdCard },
];

interface Props {
  title: string;
  intro?: React.ReactNode;
  actions?: React.ReactNode;
  children: React.ReactNode;
}

/** The admin desk: a tar rail of sections, then the page. */
export default function AdminShell({ title, intro, actions, children }: Props) {
  const dispatch = useAppDispatch();
  const adminName = useAppSelector((state) => state.admin.name);

  return (
    <div className="min-h-screen bg-chalk md:grid md:grid-cols-[15rem_1fr]">
      <aside className="bg-tar text-chalk md:sticky md:top-0 md:flex md:h-screen md:flex-col">
        <div className="flex items-center justify-between gap-3 px-5 py-4 md:block md:py-6">
          <p className="flex items-center gap-2">
            <img src="/VOYAGO.png" alt="" className="h-8 w-8 border-2 border-chalk bg-chalk" />
            <span className="letter pt-1 text-letter-sm leading-none tracking-[0.08em]">
              VoyaGo
            </span>
            <span className="letter ml-1 bg-marigold px-1.5 pt-0.5 text-letter-xs leading-tight text-tar">
              Admin
            </span>
          </p>
          <button
            type="button"
            onClick={() => dispatch(endAdminSession())}
            className="letter flex items-center gap-2 text-letter-xs text-chalk/80 hover:text-marigold md:hidden"
          >
            <FaSignOutAlt aria-hidden className="-mt-1" /> Logout
          </button>
        </div>
        <div className="tape-strip" aria-hidden />
        <nav
          aria-label="Admin"
          className="flex overflow-x-auto md:mt-4 md:flex-1 md:flex-col md:overflow-visible"
        >
          {LINKS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `letter flex shrink-0 items-center gap-3 border-b-[4px] px-5 pb-2 pt-3 text-letter-xs transition-colors md:border-b-0 md:border-l-[6px] md:py-3 md:text-letter-sm ${
                  isActive
                    ? 'border-marigold text-marigold'
                    : 'border-transparent text-chalk/80 hover:text-chalk'
                }`
              }
            >
              <Icon aria-hidden className="-mt-1 shrink-0 text-base" />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="hidden border-t-2 border-chalk/15 px-5 py-4 md:block">
          {adminName && (
            <p className="mb-2 truncate text-sm text-chalk/70">Signed in as {adminName}</p>
          )}
          <button
            type="button"
            onClick={() => dispatch(endAdminSession())}
            className="letter flex items-center gap-2 text-letter-xs text-chalk/80 hover:text-marigold"
          >
            <FaSignOutAlt aria-hidden className="-mt-1" /> Logout
          </button>
        </div>
      </aside>

      <main className="min-w-0 px-5 py-8 md:px-10 md:py-10">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="letter text-letter-lg leading-none text-enamel">{title}</h1>
            {intro && <p className="mt-2 max-w-2xl text-tar/75">{intro}</p>}
          </div>
          {actions}
        </div>
        {children}
      </main>
    </div>
  );
}
