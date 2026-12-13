import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navClass = ({ isActive }) =>
  `rounded-full px-3 py-1.5 text-sm transition ${
    isActive ? 'bg-ink text-paper' : 'text-ink/80 hover:bg-mist'
  }`;

export default function Layout() {
  const { user, isAdmin, logout } = useAuth();

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <div className="pointer-events-none absolute -left-24 top-0 h-72 w-72 rounded-full bg-clay/15 blur-3xl" />
      <div className="pointer-events-none absolute right-0 top-40 h-80 w-80 rounded-full bg-gold/20 blur-3xl" />

      <header className="sticky top-0 z-40 border-b border-ink/10 bg-linen/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link to="/" className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-clay text-sm font-semibold text-paper">
              L
            </span>
            <span className="font-display text-xl italic">Lumen</span>
          </Link>
          <nav className="hidden items-center gap-1 md:flex">
            <NavLink to="/" className={navClass} end>
              Events
            </NavLink>
            {user && (
              <NavLink to="/bookings" className={navClass}>
                My bookings
              </NavLink>
            )}
            {isAdmin && (
              <NavLink to="/admin" className={navClass}>
                Studio
              </NavLink>
            )}
          </nav>
          <div className="flex items-center gap-2">
            {user ? (
              <>
                <span className="hidden max-w-[10rem] truncate text-sm text-muted sm:inline">
                  {user.name}
                </span>
                <button
                  type="button"
                  onClick={logout}
                  className="rounded-full border border-ink/15 px-3 py-1.5 text-sm hover:border-clay hover:text-clay"
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-sm hover:text-clay">
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className="rounded-full bg-ink px-3 py-1.5 text-sm text-paper hover:bg-clay"
                >
                  Join
                </Link>
              </>
            )}
          </div>
        </div>
        <div className="flex gap-2 overflow-x-auto border-t border-ink/5 px-4 py-2 md:hidden">
          <NavLink to="/" className={navClass} end>
            Events
          </NavLink>
          {user && (
            <NavLink to="/bookings" className={navClass}>
              Bookings
            </NavLink>
          )}
          {isAdmin && (
            <NavLink to="/admin" className={navClass}>
              Studio
            </NavLink>
          )}
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <Outlet />
      </main>

      <footer className="border-t border-ink/10 px-4 py-8 text-center text-sm text-muted">
        Lumen tickets · linen paper, clay stamps, real seats.
      </footer>
    </div>
  );
}
