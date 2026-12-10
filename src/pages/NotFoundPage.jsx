import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Compass, Home } from 'lucide-react';
import { ROUTES } from '../utils/routes';

export default function NotFoundPage() {
  const navigate = useNavigate();

  const handleGoBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate(ROUTES.HOME);
    }
  };

  return (
    <section className="mx-auto flex min-h-[65vh] max-w-4xl flex-col items-start justify-center px-4 py-20 sm:px-6 lg:px-8">
      <span className="rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 py-1 font-mono text-xs uppercase tracking-[0.2em] text-[var(--accent)]">
        404 // ROUTE NOT FOUND
      </span>
      <h1 className="mt-6 font-display text-6xl uppercase leading-none tracking-tight sm:text-8xl">
        OFF THE ROUTE
      </h1>
      <p className="mt-4 max-w-lg text-base leading-relaxed text-[var(--ink-muted)]">
        The page you requested is outside the Forge House floor map or may have moved. Head back
        to the previous screen, return to the main club hub, or chart your training path.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          to={ROUTES.HOME}
          className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-6 py-3 font-mono text-xs font-bold uppercase tracking-wider text-[var(--accent-ink)] transition-transform hover:scale-[1.02]"
        >
          <Home className="h-4 w-4" aria-hidden="true" />
          <span>Return to Homepage</span>
        </Link>
        <button
          type="button"
          onClick={handleGoBack}
          className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-5 py-3 font-mono text-xs uppercase tracking-wider text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Go Back</span>
        </button>
        <Link
          to={ROUTES.FIND_MY_PATH}
          className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--bg)] px-5 py-3 font-mono text-xs uppercase tracking-wider text-[var(--ink-muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--ink)]"
        >
          <Compass className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
          <span>Find My Path</span>
        </Link>
      </div>
    </section>
  );
}
