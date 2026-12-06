import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { ROUTES } from '../utils/routes';

export default function NotFoundPage() {
  return (
    <section className="mx-auto flex max-w-4xl flex-col items-start px-4 py-24 sm:px-6 lg:px-8">
      <span className="rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 py-1 font-mono text-xs uppercase tracking-[0.2em] text-[var(--accent)]">
        404 // ROUTE NOT FOUND
      </span>
      <h1 className="mt-6 font-display text-6xl uppercase leading-none sm:text-8xl">
        OFF THE ROUTE
      </h1>
      <p className="mt-4 max-w-lg text-base text-[var(--ink-muted)]">
        The page you requested is outside the Forge House floor map. Head back to the main club
        hub or chart your training path.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          to={ROUTES.HOME}
          className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-3 font-mono text-xs font-bold uppercase tracking-wider text-[var(--accent-ink)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Home</span>
        </Link>
        <Link
          to={ROUTES.FIND_MY_PATH}
          className="rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-5 py-3 font-mono text-xs uppercase tracking-wider text-[var(--ink)]"
        >
          Find My Path
        </Link>
      </div>
    </section>
  );
}
