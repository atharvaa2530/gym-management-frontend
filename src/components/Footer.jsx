import { Link, useLocation } from 'react-router-dom';
import { ArrowUpRight, Clock, MapPin } from 'lucide-react';
import { PATH_NODES, PORTAL_NAV_ITEMS, PRIMARY_NAV_ITEMS, ROUTES } from '../utils/routes';

export default function Footer() {
  const { pathname } = useLocation();
  const isMembershipPage = pathname === ROUTES.MEMBERSHIP;
  const isFacilitiesPage = pathname === ROUTES.FACILITIES;
  const isMemberPortal =
    pathname === ROUTES.MEMBER_DASHBOARD || pathname === ROUTES.AUTH;
  const isStaffPortal = pathname === ROUTES.ADMIN_DASHBOARD;
  const isJoinPage = pathname === ROUTES.JOIN;
  const isProgramsPage = pathname === ROUTES.PROGRAMS;
  const isSchedulePage = pathname === ROUTES.SCHEDULE;
  const hidePathBanner =
    isMembershipPage ||
    isFacilitiesPage ||
    isMemberPortal ||
    isStaffPortal ||
    isJoinPage ||
    isSchedulePage ||
    pathname.startsWith(ROUTES.TRAINERS);
  const hideWordmark =
    isMembershipPage ||
    isFacilitiesPage ||
    isMemberPortal ||
    isStaffPortal ||
    isJoinPage ||
    isProgramsPage ||
    isSchedulePage ||
    pathname.startsWith(ROUTES.EVENTS) ||
    pathname.startsWith(ROUTES.TRAINERS);

  return (
    <footer className="relative overflow-hidden border-t border-[var(--border)] bg-[var(--surface)] pt-14 text-[var(--ink)]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Signature Training Path Banner */}
        {!hidePathBanner && (
        <div className="mb-14 flex flex-col justify-between gap-6 rounded-3xl border border-[var(--border-strong)] bg-[var(--bg)] p-6 sm:p-8 lg:flex-row lg:items-center">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[var(--accent)]">
              Signature System // Your Training Path
            </p>
            <h2 className="mt-2 font-display text-3xl tracking-wide sm:text-4xl">
              CHART YOUR ROUTE BEFORE DAY ONE
            </h2>
            <div
              className="mt-5 flex flex-wrap items-center gap-2 sm:gap-3"
              aria-label="Training path sequence"
            >
              {PATH_NODES.map((node, index) => (
                <div key={node.key} className="flex items-center gap-2 sm:gap-3">
                  <div className="flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-1.5">
                    <span className="h-2 w-2 rounded-full bg-[var(--accent)] route-line-glow" />
                    <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--ink)]">
                      {node.code}. {node.label}
                    </span>
                  </div>
                  {index < PATH_NODES.length - 1 && (
                    <span
                      className="hidden h-[2px] w-6 bg-[var(--accent)]/60 sm:inline-block"
                      aria-hidden="true"
                    />
                  )}
                </div>
              ))}
            </div>
          </div>

          <Link
            to={ROUTES.FIND_MY_PATH}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-6 py-3.5 font-mono text-xs font-bold uppercase tracking-wider text-[var(--accent-ink)] transition-transform hover:scale-[1.02]"
          >
            <span>Build Your Path</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        )}

        {/* Navigation Grid */}
        <div className="grid gap-10 pb-12 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="font-display text-2xl tracking-wide">FORGE HOUSE</p>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-[var(--ink-muted)]">
              Performance strength house built around structured coaching, transparent plans, and
              precision floor scheduling.
            </p>
            <div className="mt-5 space-y-2 font-mono text-xs text-[var(--ink-muted)]">
              <p className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                <span>410 Foundry District, Ironworks</span>
              </p>
              <p className="flex items-center gap-2">
                <Clock className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                <span>05:00 – 23:00 // Mon – Sun</span>
              </p>
            </div>
          </div>

          <div>
            <h3 className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[var(--ink-muted)]">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {PRIMARY_NAV_ITEMS.slice(0, 4).map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="text-[var(--ink)]/85 transition-colors hover:text-[var(--accent)]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[var(--ink-muted)]">
              Club Floor
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {PRIMARY_NAV_ITEMS.slice(4).map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="text-[var(--ink)]/85 transition-colors hover:text-[var(--accent)]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  to={ROUTES.JOIN}
                  className="text-[var(--accent)] transition-opacity hover:opacity-80"
                >
                  Join Forge House
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[var(--ink-muted)]">
              Systems &amp; Portals
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link
                  to={ROUTES.FIND_MY_PATH}
                  className="text-[var(--ink)]/85 transition-colors hover:text-[var(--accent)]"
                >
                  Find My Path Quiz
                </Link>
              </li>
              <li>
                <Link
                  to={ROUTES.PAYMENTS}
                  className="text-[var(--ink)]/85 transition-colors hover:text-[var(--accent)]"
                >
                  Payments &amp; Receipts
                </Link>
              </li>
              {PORTAL_NAV_ITEMS.map((portal) => (
                <li key={portal.to}>
                  <Link
                    to={portal.to}
                    className="inline-flex items-center gap-2 text-[var(--ink)]/85 transition-colors hover:text-[var(--accent)]"
                  >
                    <span>{portal.label}</span>
                    <span className="font-mono text-[10px] uppercase text-[var(--ink-muted)]">
                      [{portal.tag}]
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Massive Editorial Wordmark */}
      <div className={`border-t border-[var(--border)] bg-[var(--bg)] ${hideWordmark ? '' : 'pt-10'}`}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {!hideWordmark && (
          <div
            className="select-none overflow-hidden pb-6 text-center font-display text-[15vw] leading-[0.88] tracking-tight sm:text-[13vw] xl:text-[172px]"
            aria-hidden="true"
          >
            <span className="bg-gradient-to-b from-[var(--ink)] via-[var(--ink)]/75 to-[var(--ink)]/15 bg-clip-text text-transparent">
              FORGE{' '}
            </span>
            <span className="bg-gradient-to-b from-[var(--accent)] via-[var(--accent)]/75 to-[var(--accent)]/15 bg-clip-text text-transparent">
              HOUSE
            </span>
          </div>
          )}
          <div className="flex flex-col items-center justify-between gap-3 border-t border-[var(--border)] py-5 font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--ink-muted)] md:flex-row">
            <span>&copy; {new Date().getFullYear()} FORGE HOUSE ATHLETIC CLUB</span>
            <span className="text-center text-[var(--ink)]/90">
              Developed by Atharva Nilesh Parab
            </span>
            <span className="text-[var(--accent)]">BUILT IN THE DARK • PROVEN IN IRON</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
