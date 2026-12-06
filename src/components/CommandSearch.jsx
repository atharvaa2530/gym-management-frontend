import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Calendar, Dumbbell, Search, User, Wrench, X } from 'lucide-react';
import { useForgeData } from '../context/ForgeContext';
import { ROUTES } from '../utils/routes';

export default function CommandSearch({ open, onClose }) {
  const navigate = useNavigate();
  const { trainers, workoutPlans, dietPlans, events, equipment } = useForgeData();
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) setQuery('');
  }, [open]);

  useEffect(() => {
    function handleKeyDown(e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (open) onClose();
      }
      if (e.key === 'Escape' && open) {
        onClose();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const items = [
      ...trainers.map((t) => ({
        id: `t-${t.trainer_id}`,
        group: 'Coach',
        title: t.trainer_name,
        sub: t.specialization,
        to: `/trainers/${t.trainer_id}`,
        icon: User,
      })),
      ...workoutPlans.map((w) => ({
        id: `w-${w.wplan_id}`,
        group: 'Workout',
        title: w.title,
        sub: `${w.goal} • ${w.Level}`,
        to: ROUTES.PROGRAMS,
        icon: Dumbbell,
      })),
      ...dietPlans.map((d) => ({
        id: `d-${d.dplan_id}`,
        group: 'Diet',
        title: d.plan_name,
        sub: `${d.calories} kcal • ${d.protein}g protein`,
        to: ROUTES.PROGRAMS,
        icon: Dumbbell,
      })),
      ...events.map((ev) => ({
        id: `e-${ev.event_id}`,
        group: 'Event',
        title: ev.title,
        sub: `${ev.event_date} • ${ev.floor_area}`,
        to: `/events/${ev.event_id}`,
        icon: Calendar,
      })),
      ...equipment.map((eq) => ({
        id: `eq-${eq.equip_id}`,
        group: 'Equipment',
        title: eq.equip_name,
        sub: `${eq.type} • ${eq.floor_area}`,
        to: ROUTES.FACILITIES,
        icon: Wrench,
      })),
    ];

    if (!q) return items.slice(0, 8);
    return items
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.sub.toLowerCase().includes(q) ||
          item.group.toLowerCase().includes(q)
      )
      .slice(0, 10);
  }, [query, trainers, workoutPlans, dietPlans, events, equipment]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 p-4 pt-20 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Quick search across Forge House"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-3xl border border-[var(--border-strong)] bg-[var(--surface)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[var(--border)] px-5 py-4">
          <Search className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search coaches, workouts, diets, events, or equipment..."
            className="flex-1 bg-transparent text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="rounded-full border border-[var(--border)] p-1.5 text-[var(--ink-muted)] hover:text-[var(--ink)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto p-3">
          {results.length > 0 ? (
            <ul className="space-y-1">
              {results.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => {
                        navigate(item.to);
                        onClose();
                      }}
                      className="flex w-full items-center justify-between rounded-2xl px-4 py-3 text-left transition-colors hover:bg-[var(--bg)]"
                    >
                      <div className="flex items-center gap-3">
                        <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg)] text-[var(--accent)]">
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <div>
                          <p className="text-sm font-medium text-[var(--ink)]">{item.title}</p>
                          <p className="font-mono text-[11px] text-[var(--ink-muted)]">
                            {item.group} • {item.sub}
                          </p>
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 text-[var(--ink-muted)]" />
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="py-10 text-center font-mono text-xs text-[var(--ink-muted)]">
              No matches for “{query}”.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
