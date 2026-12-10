import { Component } from 'react';
import { AlertTriangle, Home, RotateCcw } from 'lucide-react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected rendering error occurred.',
    };
  }

  componentDidCatch(error, info) {
    if (import.meta.env.DEV) {
      console.error('Forge House ErrorBoundary caught error:', error, info);
    }
  }

  handleReload = () => {
    window.location.reload();
  };

  handleGoHome = () => {
    this.setState({ hasError: false, errorMessage: '' });
    window.location.assign('/');
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[var(--bg,#0e0f0d)] px-4 py-16 text-[var(--ink,#f4f1e8)]">
          <div className="w-full max-w-xl rounded-[2rem] border border-rose-500/40 bg-[var(--surface,#161814)] p-8 text-center shadow-2xl">
            <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full border border-rose-500/40 bg-rose-500/15 text-rose-400">
              <AlertTriangle className="h-7 w-7" aria-hidden="true" />
            </span>
            <p className="mt-5 font-mono text-xs uppercase tracking-[0.22em] text-rose-400">
              APPLICATION RECOVERY
            </p>
            <h1 className="mt-2 font-display text-4xl uppercase tracking-wide sm:text-5xl">
              SOMETHING WENT OFF TRACK
            </h1>
            <p className="mt-3 text-sm text-[var(--ink-muted,#b7b3a6)]">
              {this.state.errorMessage}
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={this.handleReload}
                className="inline-flex items-center gap-2 rounded-full bg-[var(--accent,#d4ff3f)] px-6 py-3 font-mono text-xs font-bold uppercase tracking-wider text-[var(--accent-ink,#0e0f0d)]"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Reload Page</span>
              </button>
              <button
                type="button"
                onClick={this.handleGoHome}
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong,rgba(244,241,232,0.25))] px-6 py-3 font-mono text-xs uppercase tracking-wider"
              >
                <Home className="h-4 w-4" aria-hidden="true" />
                <span>Back to Home</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
