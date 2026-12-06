import { Link, useLocation } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { PRIMARY_NAV_ITEMS, ROUTES } from '../utils/routes';

const PAGE_DIRECTORY = [
  ...PRIMARY_NAV_ITEMS,
  { label: 'Join', to: ROUTES.JOIN },
  { label: 'Path Quiz', to: ROUTES.FIND_MY_PATH },
  { label: 'Member', to: ROUTES.MEMBER_DASHBOARD },
  { label: 'Admin', to: ROUTES.ADMIN_DASHBOARD },
];

export default function PageNavStrip() {
  const { pathname } = useLocation();
  if (pathname === ROUTES.HOME) return null;

  const current =
    PAGE_DIRECTORY.find((item) =>
      item.end ? pathname === item.to : pathname.startsWith(item.to)
    ) || { label: 'Club Page', to: pathname };

  return (
    <div className="border-b border-[var(--border)] bg-[var(--surface)]/75">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider">
          <Link to={ROUTES.HOME} className="text-[var(--ink-muted)] hover:text-[var(--accent)]">
            FORGE HOUSE
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-[var(--ink-muted)]" />
          <span className="font-bold text-[var(--accent)]">{current.label}</span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {PAGE_DIRECTORY.slice(1, 9).map((item) => {
            const active = pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider transition-colors ${
                  active
                    ? 'bg-[var(--accent)] font-bold text-[var(--accent-ink)]'
                    : 'text-[var(--ink-muted)] hover:bg-[var(--bg)] hover:text-[var(--ink)]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
