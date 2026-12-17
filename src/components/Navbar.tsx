import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Search, Clapperboard, Menu, X, LogIn, LogOut, User, Bookmark } from 'lucide-react';
import { useAuth } from '@/data/auth';

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'Movies', to: '/movies' },
  { label: 'TV Shows', to: '/tv' },
  { label: 'Discover', to: '/discover' },
  { label: 'Favorites', to: '/favorites' },
  { label: 'Watchlist', to: '/watchlist' },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { userId, profile, email, loading, signOut } = useAuth();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [menuOpen]);

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      isActive ? 'text-white' : 'text-neutral-400 hover:text-white'
    }`;

  const activeStyle = ({ isActive }: { isActive: boolean }) =>
    isActive ? { backgroundColor: 'rgba(229, 9, 20, 0.15)' } : undefined;

  const initial = (profile?.fullName || email || 'U').charAt(0).toUpperCase();

  const handleSignOut = async () => {
    setMenuOpen(false);
    await signOut();
    navigate('/');
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled || mobileOpen
          ? 'bg-surface/90 shadow-lg shadow-black/30 backdrop-blur-xl border-b border-white/5'
          : 'bg-gradient-to-b from-black/80 to-transparent'
      }`}
    >
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2" aria-label="CineFinder home">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent shadow-lg shadow-accent/30">
            <Clapperboard className="h-5 w-5 text-white" />
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-white">
            Cine<span className="text-accent">Finder</span>
          </span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.to} to={item.to} className={linkClass} style={activeStyle} end={item.to === '/'}>
              {item.label}
            </NavLink>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/search"
            className="flex items-center gap-2 rounded-full bg-surface-overlay/80 py-2 pl-3 pr-4 text-sm text-neutral-400 ring-1 ring-white/10 transition-all hover:ring-accent/50 hover:text-white"
          >
            <Search className="h-4 w-4" />
            <span className="hidden sm:inline">Search titles…</span>
          </Link>

          {/* Account menu */}
          {!loading && userId ? (
            <div ref={menuRef} className="relative">
              <button
                onClick={() => setMenuOpen((v) => !v)}
                aria-label="Account menu"
                aria-expanded={menuOpen}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/15 font-display text-sm font-bold text-accent ring-1 ring-accent/40 transition-transform hover:scale-105"
              >
                {profile?.avatarUrl ? (
                  <img
                    src={profile.avatarUrl}
                    alt="Your profile"
                    className="h-full w-full rounded-full object-cover"
                  />
                ) : (
                  initial
                )}
              </button>
              {menuOpen && (
                <div className="absolute right-0 top-12 w-56 overflow-hidden rounded-xl bg-surface-raised py-2 shadow-2xl shadow-black/50 ring-1 ring-white/10 animate-fade-in">
                  <div className="border-b border-white/5 px-4 pb-3 pt-1">
                    <p className="truncate text-sm font-semibold text-white">
                      {profile?.fullName || 'CineFinder user'}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-neutral-500">{email}</p>
                  </div>
                  <Link
                    to="/profile"
                    className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-neutral-200 transition-colors hover:bg-white/5"
                  >
                    <User className="h-4 w-4 text-neutral-400" /> My Profile
                  </Link>
                  <Link
                    to="/watchlist"
                    className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-neutral-200 transition-colors hover:bg-white/5"
                  >
                    <Bookmark className="h-4 w-4 text-neutral-400" /> Watchlist
                  </Link>
                  <button
                    onClick={handleSignOut}
                    className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm text-red-400 transition-colors hover:bg-red-500/10"
                  >
                    <LogOut className="h-4 w-4" /> Log Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            !loading && (
              <div className="hidden items-center gap-2 sm:flex">
                <Link
                  to="/login"
                  className="flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium text-neutral-200 ring-1 ring-white/15 transition-colors hover:bg-white/10 hover:text-white"
                >
                  <LogIn className="h-4 w-4" />
                  Log In
                </Link>
                <Link
                  to="/signup"
                  className="rounded-full bg-accent px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-accent/25 transition-colors hover:bg-accent-soft"
                >
                  Sign Up
                </Link>
              </div>
            )
          )}

          <button
            className="flex h-10 w-10 items-center justify-center rounded-lg text-neutral-300 hover:text-white md:hidden"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </nav>

      {mobileOpen && (
        <div className="border-t border-white/5 bg-surface/95 px-4 pb-4 pt-2 backdrop-blur-xl md:hidden animate-fade-in">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={linkClass}
              style={activeStyle}
            >
              {item.label}
            </NavLink>
          ))}
          {!loading && !userId && (
            <div className="mt-3 flex gap-3 border-t border-white/5 pt-4">
              <Link
                to="/login"
                className="flex flex-1 items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-medium text-neutral-200 ring-1 ring-white/15"
              >
                <LogIn className="h-4 w-4" /> Log In
              </Link>
              <Link
                to="/signup"
                className="flex-1 rounded-full bg-accent px-4 py-2.5 text-center text-sm font-semibold text-white"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
