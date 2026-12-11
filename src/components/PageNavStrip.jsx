import { Link, useLocation } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useForgeData } from '../context/ForgeContext';
import { PRIMARY_NAV_ITEMS, ROUTES } from '../utils/routes';

const ROLE_BREADCRUMB_LABELS = {
  trainer: 'Trainer',
  dietitian: 'Dietitian',
  reception: 'Staff',
  staff: 'Staff',
  admin: 'Staff',
};

const WING_ORDER = [
  ...PRIMARY_NAV_ITEMS,
  { label: 'Payments', to: ROUTES.PAYMENTS },
  { label: 'Join', to: ROUTES.JOIN },
  { label: 'Find My Path', to: ROUTES.FIND_MY_PATH },
  { label: 'Member Portal', to: ROUTES.MEMBER_DASHBOARD },
  { label: 'Trainer Portal', to: ROUTES.ADMIN_DASHBOARD },
];

export default function PageNavStrip() {
  const { pathname } = useLocation();
  const { demoAuth } = useForgeData();

  if (pathname === ROUTES.HOME) return null;

  const hidePrevNext =
    pathname === ROUTES.MEMBER_DASHBOARD ||
    pathname === ROUTES.AUTH ||
    pathname === ROUTES.ADMIN_DASHBOARD ||
    pathname === ROUTES.MEMBERSHIP ||
    pathname === ROUTES.SCHEDULE ||
    pathname.startsWith(ROUTES.EVENTS);

  const currentIdx = WING_ORDER.findIndex((item) =>
    item.end ? pathname === item.to : pathname.startsWith(item.to)
  );
  const current = WING_ORDER[currentIdx] || { label: 'Club Page', to: pathname };
  const staffRole = demoAuth?.staffUser?.role;
  const displayLabel =
    pathname.startsWith(ROUTES.ADMIN_DASHBOARD) && demoAuth?.staffUser
      ? ROLE_BREADCRUMB_LABELS[staffRole] || 'Staff'
      : current.label;
  const prevWing = currentIdx > 0 ? WING_ORDER[currentIdx - 1] : WING_ORDER[0];
  const nextWing =
    currentIdx >= 0 && currentIdx < WING_ORDER.length - 1
      ? WING_ORDER[currentIdx + 1]
      : WING_ORDER[0];

  return (
    <div className="border-b border-[var(--border)] bg-[var(--surface)]/65">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider">
          <Link to={ROUTES.HOME} className="text-[var(--ink-muted)] hover:text-[var(--accent)]">
            FORGE HOUSE
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-[var(--ink-muted)]" />
          <span className="font-bold text-[var(--accent)]">{displayLabel}</span>
        </div>

        {!hidePrevNext && (
        <div className="flex items-center gap-2 font-mono text-[11px] uppercase">
          <Link
            to={prevWing.to}
            className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1 text-[var(--ink-muted)] transition-colors hover:border-[var(--accent)]/60 hover:text-[var(--ink)]"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span>{prevWing.label}</span>
          </Link>
          <Link
            to={nextWing.to}
            className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1 text-[var(--ink-muted)] transition-colors hover:border-[var(--accent)]/60 hover:text-[var(--accent)]"
          >
            <span>{nextWing.label}</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        )}
      </div>
    </div>
  );
}
