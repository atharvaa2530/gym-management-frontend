import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  ArrowUpRight,
  ChevronDown,
  Heart,
  Menu,
  Moon,
  Route,
  Search,
  ShieldCheck,
  Sun,
  User,
  WifiOff,
  X,
} from 'lucide-react';
import { useForgeData } from '../context/ForgeContext';
import { cn } from '../utils/cn';
import { PORTAL_NAV_ITEMS, PRIMARY_NAV_ITEMS, ROUTES } from '../utils/routes';
import CommandSearch from './CommandSearch';
import FavouritesDrawer from './FavouritesDrawer';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [portalMenuOpen, setPortalMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [favOpen, setFavOpen] = useState(false);
  const portalRef = useRef(null);
  const { pathname } = useLocation();
  const { theme, toggleTheme, isOnline, favourites } = useForgeData();

  const favCount = favourites.trainers.length + favourites.programs.length;

  useEffect(() => {
    setMobileOpen(false);
    setPortalMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setMobileOpen(false);
        setPortalMenuOpen(false);
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    }

    function handleClickOutside(event) {
      if (portalRef.current && !portalRef.current.contains(event.target)) {
        setPortalMenuOpen(false);
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg)]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-[1640px] items-center justify-between gap-2 px-6 sm:px-10 lg:px-14 xl:px-16">
          <Link
            to={ROUTES.HOME}
            className="group flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-lg py-1"
            aria-label="FORGE HOUSE home"
          >
            <span className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] transition-colors group-hover:border-[var(--accent)]">
              <svg viewBox="0 0 32 32" className="h-6 w-6" fill="none" aria-hidden="true">
                <path
                  d="M6 23L13 11L20 17L26 8"
                  stroke="var(--accent)"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="6" cy="23" r="2.2" fill="var(--accent)" />
                <circle cx="13" cy="11" r="2.2" fill="var(--ink)" />
                <circle cx="20" cy="17" r="2.2" fill="var(--ink)" />
                <circle cx="26" cy="8" r="2.6" fill="var(--accent)" />
              </svg>
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-display text-xl tracking-wide text-[var(--ink)] xl:text-2xl">
                FORGE HOUSE
              </span>
              <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-[var(--ink-muted)] xl:text-[10px]">
                Iron &amp; Discipline
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Primary navigation">
            {PRIMARY_NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'relative flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-1.5 py-2 text-[10.5px] font-medium uppercase tracking-[0.04em] transition-colors 2xl:px-2.5 2xl:text-[11px]',
                    isActive
                      ? 'bg-[var(--surface-elevated)] text-[var(--accent)]'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span
                        className="h-1.5 w-1.5 rounded-full bg-[var(--accent)] route-line-glow"
                        aria-hidden="true"
                      />
                    )}
                    <span>{item.label}</span>
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="hidden shrink-0 items-center gap-1.5 whitespace-nowrap lg:flex">
            {!isOnline && (
              <span
                className="inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-400/10 px-2 py-1 font-mono text-[10px] uppercase text-amber-300"
                title="Offline cached mode active"
              >
                <WifiOff className="h-3 w-3" aria-hidden="true" />
                <span>Offline</span>
              </span>
            )}

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Quick search (Ctrl+K)"
              title="Quick search (Ctrl+K)"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] transition-colors hover:border-[var(--accent)]/60 hover:text-[var(--accent)]"
            >
              <Search className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setFavOpen(true)}
              aria-label="Open saved coaches and programs"
              title="Saved list"
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] transition-colors hover:border-[var(--accent)]/60 hover:text-[var(--accent)]"
            >
              <Heart className="h-4 w-4" />
              {favCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[var(--accent)] font-mono text-[9px] font-bold text-[var(--accent-ink)]">
                  {favCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] transition-colors hover:border-[var(--accent)]/60 hover:text-[var(--accent)]"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <NavLink
              to={ROUTES.FIND_MY_PATH}
              aria-label="Find My Path Quiz"
              title="Find My Path Quiz"
              className={({ isActive }) =>
                cn(
                  'inline-flex h-9 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 font-mono text-[10.5px] uppercase tracking-wider transition-all xl:px-3 xl:text-[11px]',
                  isActive
                    ? 'border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--accent)]'
                    : 'border-[var(--border-strong)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--accent)]/70 hover:text-[var(--accent)]'
                )
              }
            >
              <Route className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
              <span className="hidden 2xl:inline">Quiz</span>
            </NavLink>

            <div className="relative" ref={portalRef}>
              <button
                type="button"
                onClick={() => setPortalMenuOpen((prev) => !prev)}
                aria-expanded={portalMenuOpen}
                aria-haspopup="menu"
                className="inline-flex items-center gap-1 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-2.5 py-2 font-mono text-[10.5px] uppercase tracking-wider text-[var(--ink)] transition-colors hover:border-[var(--accent)] xl:px-3 xl:text-[11px]"
              >
                <span>Logins</span>
                <ChevronDown
                  className={cn('h-3.5 w-3.5 transition-transform', portalMenuOpen && 'rotate-180')}
                  aria-hidden="true"
                />
              </button>

              {portalMenuOpen && (
                <div
                  role="menu"
                  aria-label="Member and Staff logins"
                  className="absolute right-0 mt-2 w-80 rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] p-2 shadow-2xl"
                >
                  {PORTAL_NAV_ITEMS.map((portal) => {
                    const Icon = portal.to === ROUTES.ADMIN_DASHBOARD ? ShieldCheck : User;
                    return (
                      <NavLink
                        key={portal.to}
                        to={portal.to}
                        role="menuitem"
                        className={({ isActive }) =>
                          cn(
                            'flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors',
                            isActive
                              ? 'bg-[var(--accent)]/15 text-[var(--accent)]'
                              : 'text-[var(--ink)] hover:bg-[var(--surface)]'
                          )
                        }
                      >
                        <span className="flex min-w-0 items-center gap-2.5">
                          <Icon className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                          <span className="min-w-0">
                            <span className="block font-medium">{portal.label}</span>
                            {portal.sub && (
                              <span className="block whitespace-normal text-[11px] leading-snug text-[var(--ink-muted)]">
                                {portal.sub}
                              </span>
                            )}
                          </span>
                        </span>
                        <span className="shrink-0 rounded-full border border-[var(--border)] px-2 py-0.5 font-mono text-[10px] tracking-widest text-[var(--ink-muted)]">
                          {portal.tag}
                        </span>
                      </NavLink>
                    );
                  })}
                </div>
              )}
            </div>

            <Link
              to={ROUTES.JOIN}
              className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-[var(--accent)] px-3.5 py-2 font-mono text-[10.5px] font-bold uppercase tracking-wider text-[var(--accent-ink)] transition-transform hover:scale-[1.02] active:scale-[0.98] 2xl:px-4 2xl:text-[11px]"
            >
              <span>Join</span>
              <span className="hidden 2xl:inline">Now</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="flex items-center gap-1.5 lg:hidden">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)]"
            >
              <Search className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setFavOpen(true)}
              aria-label="Saved list"
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)]"
            >
              <Heart className="h-4 w-4" />
              {favCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[var(--accent)] font-mono text-[9px] font-bold text-[var(--accent-ink)]">
                  {favCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)]"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--ink)]"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div
            id="mobile-navigation"
            className="border-t border-[var(--border)] bg-[var(--surface)] px-4 pb-6 pt-4 lg:hidden"
          >
            <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
              {PRIMARY_NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium uppercase tracking-[0.12em] transition-colors',
                      isActive
                        ? 'bg-[var(--surface-elevated)] text-[var(--accent)]'
                        : 'text-[var(--ink)] hover:bg-[var(--surface-elevated)]/60'
                    )
                  }
                >
                  <span>{item.label}</span>
                  <ArrowUpRight className="h-4 w-4 opacity-50" aria-hidden="true" />
                </NavLink>
              ))}

              <div className="my-3 h-px bg-[var(--border)]" />

              <NavLink
                to={ROUTES.FIND_MY_PATH}
                className={({ isActive }) =>
                  cn(
                    'flex items-center justify-between rounded-xl border px-4 py-3 font-mono text-xs uppercase tracking-wider',
                    isActive
                      ? 'border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--accent)]'
                      : 'border-[var(--border-strong)] bg-[var(--bg)] text-[var(--ink)]'
                  )
                }
              >
                <span className="flex items-center gap-2">
                  <Route className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                  <span>Find My Path Quiz</span>
                </span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </NavLink>

              <Link
                to={ROUTES.JOIN}
                className="mt-2 flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-3 font-mono text-xs font-bold uppercase tracking-wider text-[var(--accent-ink)]"
              >
                <span>Join Forge House</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>

              <div className="mt-2 grid grid-cols-2 gap-2">
                {PORTAL_NAV_ITEMS.map((portal) => (
                  <NavLink
                    key={portal.to}
                    to={portal.to}
                    className={({ isActive }) =>
                      cn(
                        'flex flex-col rounded-xl border px-3.5 py-2.5 transition-colors',
                        isActive
                          ? 'border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--accent)]'
                          : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink)]'
                      )
                    }
                  >
                    <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--ink-muted)]">
                      {portal.tag}
                    </span>
                    <span className="mt-0.5 text-sm font-medium">{portal.label}</span>
                  </NavLink>
                ))}
              </div>
            </nav>
          </div>
        )}
      </header>

      <CommandSearch open={searchOpen} onClose={() => setSearchOpen(false)} />
      <FavouritesDrawer open={favOpen} onClose={() => setFavOpen(false)} />
    </>
  );
}
