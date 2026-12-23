import { Link } from 'react-router-dom';
import { useAppSelector } from '../../../service/redux/hooks';

/** The closing board: where to go next, on the same enamel as the tailboard. */
const Footer: React.FC = () => {
  const loggedIn = useAppSelector((state) => state.user.loggedIn);
  const home = loggedIn ? '/ride-home' : '/';
  const links: [string, string][] = loggedIn
    ? [
        [home, 'Find a ride'],
        ['/publish-ride', 'Publish a ride'],
        ['/inbox', 'Inbox'],
        ['/profile', 'Profile'],
      ]
    : [
        [home, 'Find a ride'],
        ['/signup', 'Sign up'],
        ['/signin', 'Sign in'],
      ];

  return (
    <footer className="bg-enamel text-chalk">
      <div className="tape-strip" aria-hidden />
      <div className="mx-auto max-w-board px-5 pb-10 pt-16 md:px-10">
        <p className="letter text-letter-xl text-chalk/95">
          Share the <span className="text-marigold">long road</span>
        </p>
        <nav aria-label="Footer" className="mt-10 flex flex-wrap gap-x-10 gap-y-3">
          {links.map(([to, label]) => (
            <Link
              key={label}
              to={to}
              className="letter text-letter-sm text-chalk hover:text-marigold"
            >
              {label}
            </Link>
          ))}
          <a
            href={`${home}#safety`}
            className="letter text-letter-sm text-chalk hover:text-marigold"
          >
            Safety
          </a>
        </nav>
        <p className="mt-12 border-t-2 border-chalk/25 pt-6 text-sm text-chalk/70">
          © {new Date().getFullYear()} VoyaGo · Intercity carpooling in India
        </p>
      </div>
    </footer>
  );
};

export default Footer;
