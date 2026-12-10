import { Link } from 'react-router-dom';
import { AlertCircle, Database, RefreshCw, ShieldAlert, WifiOff } from 'lucide-react';
import { ROUTES } from '../utils/routes';

export function LoadingState({ label = 'Loading club data...' }) {
  return (
    <div
      className="flex min-h-[220px] flex-col items-center justify-center rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center"
      role="status"
      aria-live="polite"
    >
      <span className="h-3 w-3 animate-ping rounded-full bg-[var(--accent)]" />
      <p className="mt-4 font-mono text-xs uppercase tracking-[0.2em] text-[var(--accent)]">
        {label}
      </p>
    </div>
  );
}

export function EmptyState({
  title = 'No Records Available',
  description = 'No matching entries were returned.',
  actionLabel,
  onAction,
  actionTo,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-[var(--border-strong)] bg-[var(--surface)] px-6 py-12 text-center">
      <span className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg)] text-[var(--ink-muted)]">
        <Database className="h-5 w-5" aria-hidden="true" />
      </span>
      <h2 className="mt-4 font-display text-3xl uppercase tracking-wide text-[var(--ink)]">
        {title}
      </h2>
      <p className="mt-2 max-w-md text-sm text-[var(--ink-muted)]">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-[var(--accent-ink)]"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{actionLabel}</span>
        </button>
      )}
      {actionLabel && !onAction && actionTo && (
        <Link
          to={actionTo}
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-[var(--accent-ink)]"
        >
          <span>{actionLabel}</span>
        </Link>
      )}
    </div>
  );
}

export function ApiStatusBanner({
  loading,
  error,
  sessionExpired,
  isSeedMode,
  onRetry,
  onDismissSession,
}) {
  if (isSeedMode) return null;
  if (!loading && !error && !sessionExpired) return null;

  return (
    <div className="border-b border-[var(--border)] bg-[var(--surface)]/95 px-4 py-2.5 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-[1640px] flex-wrap items-center justify-between gap-3">
        {loading && (
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[var(--accent)]">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[var(--accent)]" />
            <span>Syncing live data from backend API...</span>
          </div>
        )}

        {!loading && error && (
          <div className="flex flex-1 flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-rose-300">
              {error.isNetworkError || error.isCorsError ? (
                <WifiOff className="h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
              )}
              <span>
                <strong className="font-mono uppercase">Backend Unavailable:</strong>{' '}
                {error.message}
              </span>
            </div>
            {onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/50 bg-rose-500/10 px-3.5 py-1 font-mono text-[11px] uppercase text-rose-200 hover:bg-rose-500/20"
              >
                <RefreshCw className="h-3 w-3" aria-hidden="true" />
                <span>Retry</span>
              </button>
            )}
          </div>
        )}

        {sessionExpired && (
          <div className="flex flex-1 flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-amber-200">
              <ShieldAlert className="h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
              <span>Your session expired or is unauthorized. Please sign in again.</span>
            </div>
            <div className="flex items-center gap-2">
              <Link
                to={ROUTES.AUTH}
                onClick={onDismissSession}
                className="rounded-full bg-[var(--accent)] px-3.5 py-1 font-mono text-[11px] font-bold uppercase text-[var(--accent-ink)]"
              >
                Sign In
              </Link>
              {onDismissSession && (
                <button
                  type="button"
                  onClick={onDismissSession}
                  className="rounded-full border border-[var(--border-strong)] px-3 py-1 font-mono text-[11px] uppercase text-[var(--ink-muted)]"
                >
                  Dismiss
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
