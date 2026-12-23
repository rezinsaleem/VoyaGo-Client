import { useEffect, useRef, useState } from 'react';
import { FaChevronDown, FaPlus } from 'react-icons/fa';
import { Link, NavLink } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAppDispatch, useAppSelector } from '../../../service/redux/hooks';
import { endUserSession } from '../../../service/redux/session';
import Plate from '../../ui/Plate';
import { paintClass } from '../../ui/paint';
import { avatarUrl } from '../../../utils/avatar';

/** The top board on every user page: the plate on the left, the trip actions on the right. */
/** `tape={false}` when a tape-framed board follows, so the reflector tape is never stacked. */
const Navbar: React.FC<{ tape?: boolean }> = ({ tape = true }) => {
  const dispatch = useAppDispatch();
  const { image, user, loggedIn } = useAppSelector((state) => state.user);
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const logout = () => {
    setOpen(false);
    dispatch(endUserSession());
    toast.success('Signed out');
  };

  const home = loggedIn ? '/ride-home' : '/';
  const linkClass = (active: boolean) =>
    `letter hidden pt-1 text-letter-sm transition-colors md:inline ${active ? 'text-marigold' : 'text-chalk hover:text-marigold'}`;

  return (
    <header className="sticky top-0 z-50">
      <nav aria-label="Main" className="bg-enamel text-chalk">
        <div className="mx-auto flex max-w-board items-center justify-between gap-6 px-5 py-3 md:px-10">
          <Plate to={home} />

          <div className="flex items-center gap-3 sm:gap-6 md:gap-8">
            <NavLink to={home} end className={({ isActive }) => linkClass(isActive)}>
              Find a ride
            </NavLink>
            <a href={`${home}#safety`} className={linkClass(false)}>
              How it's kept safe
            </a>

            {loggedIn ? (
              <>
                <Link
                  to="/publish-ride"
                  aria-label="Publish Ride"
                  className={paintClass('marigold', 'sm', 'whitespace-nowrap')}
                >
                  <FaPlus aria-hidden className="-mt-1 text-sm" />
                  <span className="hidden sm:inline">Publish Ride</span>
                  <span className="sm:hidden">Publish</span>
                </Link>
                <div className="relative" ref={menuRef}>
                  <button
                    type="button"
                    aria-haspopup="menu"
                    aria-expanded={open}
                    aria-label="Account menu"
                    onClick={() => setOpen((o) => !o)}
                    className="flex items-center gap-2"
                  >
                    <img
                      className="h-10 w-10 border-[3px] border-chalk object-cover"
                      src={avatarUrl(image)}
                      alt=""
                    />
                    <FaChevronDown
                      aria-hidden
                      className={`text-sm transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {open && (
                    <div role="menu" className="panel absolute right-0 top-[calc(100%+12px)] w-56">
                      <p className="border-b-[3px] border-tar px-4 pb-2 pt-3 text-sm text-tar/70">
                        Signed in as <span className="font-semibold text-tar">{user}</span>
                      </p>
                      {[
                        ['/profile', 'Profile'],
                        ['/inbox', 'Inbox'],
                      ].map(([to, label]) => (
                        <Link
                          key={to}
                          role="menuitem"
                          to={to}
                          onClick={() => setOpen(false)}
                          className="letter block px-4 pb-2 pt-3 text-letter-sm hover:bg-marigold"
                        >
                          {label}
                        </Link>
                      ))}
                      <button
                        type="button"
                        role="menuitem"
                        onClick={logout}
                        className="letter block w-full border-t-[3px] border-tar px-4 pb-2 pt-3 text-left text-letter-sm text-vermilion hover:bg-vermilion hover:text-chalk"
                      >
                        Logout
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <Link to="/signin" className={paintClass('outline-chalk', 'sm')}>
                Sign In
              </Link>
            )}
          </div>
        </div>
      </nav>
      {tape && <div className="tape-strip" aria-hidden />}
    </header>
  );
};

export default Navbar;
