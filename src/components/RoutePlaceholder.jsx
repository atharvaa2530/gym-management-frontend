import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { PATH_NODES, PRIMARY_NAV_ITEMS, ROUTES } from '../utils/routes';

export default function RoutePlaceholder({
  badge,
  title,
  subtitle,
  stageLabel,
  plannedFeatures = [],
}) {
  return (
    <section className="forge-grid-bg relative overflow-hidden py-16 sm:py-24">
      <div
        className="pointer-events-none absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-[var(--accent)]/10 blur-[110px]"
        aria-hidden="true"
      />
      <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--accent)]">
          <span className="h-2 w-2 rounded-full bg-[var(--accent)] route-line-glow" />
          <span>{badge}</span>
          <span className="text-[var(--ink-muted)]">// {stageLabel}</span>
        </div>

        <h1 className="mt-6 font-display text-5xl uppercase leading-[0.95] tracking-wide text-[var(--ink)] sm:text-7xl">
          {title}
        </h1>

        <p className="mt-5 max-w-2xl text-base leading-relaxed text-[var(--ink-muted)] sm:text-lg">
          {subtitle}
        </p>

        {/* Mini Training Path line preview */}
        <div className="mt-8 flex flex-wrap items-center gap-2">
          {PATH_NODES.map((node, index) => (
            <div key={node.key} className="flex items-center gap-2">
              <span className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                {node.code} {node.label}
              </span>
              {index < PATH_NODES.length - 1 && (
                <span className="h-px w-4 bg-[var(--accent)]/50" aria-hidden="true" />
              )}
            </div>
          ))}
        </div>

        {plannedFeatures.length > 0 && (
          <div className="mt-10 rounded-3xl border border-[var(--border-strong)] bg-[var(--surface)] p-6 sm:p-8">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--ink-muted)]">
              Planned Scope for This Route
            </p>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {plannedFeatures.map((feature) => (
                <li
                  key={feature}
                  className="flex items-start gap-2.5 text-sm text-[var(--ink)]/90"
                >
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]"
                    aria-hidden="true"
                  />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-10 flex flex-wrap items-center gap-3">
          <Link
            to={ROUTES.FIND_MY_PATH}
            className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-[var(--accent-ink)]"
          >
            <span>Find My Path</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          {PRIMARY_NAV_ITEMS.slice(0, 4).map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2 font-mono text-xs uppercase tracking-wider text-[var(--ink-muted)] transition-colors hover:border-[var(--accent)]/60 hover:text-[var(--ink)]"
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
