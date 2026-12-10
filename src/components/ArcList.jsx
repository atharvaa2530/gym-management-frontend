import { useCallback } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, ChevronDown, ChevronUp, Expand } from 'lucide-react';
import { ROUTES } from '../utils/routes';

/**
 * Interactive curved arc list paired with an animated facility preview panel.
 * Items revolve smoothly around a virtual arc on selection without hijacking page scroll.
 */
export default function ArcList({
  items = [],
  activeIndex = 0,
  onSelect,
  onInspect,
}) {
  const prefersReducedMotion = useReducedMotion();
  const count = items.length;
  const safeIndex = count > 0 ? ((activeIndex % count) + count) % count : 0;
  const activeItem = items[safeIndex] || null;

  const stepBy = useCallback(
    (delta) => {
      if (!count || !onSelect) return;
      onSelect((safeIndex + delta + count) % count);
    },
    [count, onSelect, safeIndex]
  );

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault();
        stepBy(1);
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault();
        stepBy(-1);
      }
    },
    [stepBy]
  );

  if (!count || !activeItem) return null;

  return (
    <div
      className="relative overflow-hidden rounded-[2rem] border border-[var(--border)] bg-[var(--surface)]/75 p-4 sm:p-6 lg:p-8"
      onKeyDown={handleKeyDown}
    >
      {/* Subtle ambient accent glow behind preview */}
      <div
        className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full opacity-20 blur-3xl"
        style={{ background: 'var(--accent)' }}
        aria-hidden="true"
      />

      <div className="relative z-10 grid items-center gap-6 lg:grid-cols-12 lg:gap-8">
        {/* Left: Arc List selector column */}
        <div className="flex flex-col lg:col-span-5">
          <div className="mb-3 flex items-center justify-between gap-3">
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--accent)]">
              ZONE ARC // {String(safeIndex + 1).padStart(2, '0')} OF{' '}
              {String(count).padStart(2, '0')}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => stepBy(-1)}
                aria-label="Previous training zone"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-[var(--ink-muted)] transition hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              >
                <ChevronUp className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => stepBy(1)}
                aria-label="Next training zone"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-[var(--ink-muted)] transition hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              >
                <ChevronDown className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Desktop curved arc list */}
          <div
            className="relative hidden h-[400px] select-none items-center lg:flex"
            role="tablist"
            aria-label="Training floor zones"
          >
            {/* Subtle SVG arc guide curve */}
            <svg
              className="pointer-events-none absolute inset-y-0 left-0 h-full w-40 opacity-25"
              viewBox="0 0 160 400"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M 18 24 Q 112 200 18 376"
                stroke="var(--border-strong)"
                strokeWidth="1.25"
                strokeDasharray="4 6"
              />
            </svg>

            <div className="relative h-full w-full">
              {items.map((zone, idx) => {
                // Shortest signed circular distance from activeIndex
                let offset = idx - safeIndex;
                if (offset > count / 2) offset -= count;
                if (offset < -count / 2) offset += count;

                const absOffset = Math.abs(offset);
                const isActive = offset === 0;
                const isVisible = absOffset <= 2.5;

                // Polar arc geometry: active item sits at the apex (x = 56px, y = 0),
                // adjacent items sweep back along an arc toward the left edge
                const angleRad = offset * 0.42;
                const y = offset * 76;
                const arcRadius = 210;
                const x = 56 - arcRadius * (1 - Math.cos(angleRad));
                const rotateDeg = offset * 7;
                const scale = isActive ? 1.04 : Math.max(0.76, 1 - absOffset * 0.11);
                const opacity = !isVisible ? 0 : isActive ? 1 : Math.max(0.32, 1 - absOffset * 0.3);

                return (
                  <motion.button
                    key={zone.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => onSelect?.(idx)}
                    initial={false}
                    animate={{
                      x: prefersReducedMotion ? (isActive ? 16 : 0) : x,
                      y,
                      rotate: prefersReducedMotion ? 0 : rotateDeg,
                      scale: prefersReducedMotion ? 1 : scale,
                      opacity,
                    }}
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.15 }
                        : { type: 'spring', stiffness: 260, damping: 26, mass: 0.85 }
                    }
                    style={{
                      top: '50%',
                      marginTop: '-34px',
                      transformOrigin: 'left center',
                      pointerEvents: isVisible ? 'auto' : 'none',
                      zIndex: isActive ? 20 : 10 - Math.round(absOffset),
                    }}
                    className={`group absolute left-0 flex h-[68px] w-[calc(100%-24px)] items-center gap-3.5 rounded-2xl border px-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                      isActive
                        ? 'border-[var(--accent)] bg-[var(--surface-elevated)] shadow-lg shadow-black/25'
                        : 'border-transparent bg-transparent hover:border-[var(--border)] hover:bg-[var(--surface-elevated)]/45'
                    }`}
                  >
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border font-mono text-xs transition-colors ${
                        isActive
                          ? 'border-[var(--accent)] bg-[var(--accent)] font-bold text-[var(--accent-ink)]'
                          : 'border-[var(--border-strong)] bg-[var(--surface)] text-[var(--ink-muted)] group-hover:border-[var(--accent)]/60 group-hover:text-[var(--ink)]'
                      }`}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </span>

                    <div className="min-w-0 flex-1">
                      <p
                        className={`truncate font-mono text-[10px] uppercase tracking-[0.18em] ${
                          isActive ? 'text-[var(--accent)]' : 'text-[var(--ink-muted)]'
                        }`}
                      >
                        {zone.tag}
                      </p>
                      <h2
                        className={`truncate font-display text-2xl uppercase tracking-wide transition-colors ${
                          isActive
                            ? 'text-[var(--ink)]'
                            : 'text-[var(--ink-muted)] group-hover:text-[var(--ink)]'
                        }`}
                      >
                        {zone.name}
                      </h2>
                    </div>

                    {isActive && (
                      <span
                        className="h-2 w-2 shrink-0 rounded-full bg-[var(--accent)]"
                        aria-hidden="true"
                      />
                    )}
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Mobile / Tablet zone pills (< lg) */}
          <div
            className="flex gap-2 overflow-x-auto pb-2 lg:hidden"
            role="tablist"
            aria-label="Training floor zones"
          >
            {items.map((zone, idx) => {
              const isActive = idx === safeIndex;
              return (
                <button
                  key={zone.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onSelect?.(idx)}
                  className={`flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 font-mono text-[11px] uppercase tracking-wider transition ${
                    isActive
                      ? 'border-[var(--accent)] bg-[var(--accent)] font-bold text-[var(--accent-ink)]'
                      : 'border-[var(--border)] bg-[var(--surface-elevated)] text-[var(--ink-muted)] hover:border-[var(--accent)]/60 hover:text-[var(--ink)]'
                  }`}
                >
                  <span>{String(idx + 1).padStart(2, '0')}</span>
                  <span>{zone.name}</span>
                </button>
              );
            })}
          </div>

          <p className="mt-2 hidden font-mono text-[11px] text-[var(--ink-muted)] lg:block">
            Click any zone along the arc or use ↑ / ↓ keys to rotate facilities.
          </p>
        </div>

        {/* Right: Active Facility Preview Stage */}
        <div className="lg:col-span-7">
          <div className="overflow-hidden rounded-[1.5rem] border border-[var(--border-strong)] bg-[var(--surface-elevated)] shadow-2xl shadow-black/30">
            <div className="relative h-64 overflow-hidden sm:h-80 lg:h-[330px]">
              <AnimatePresence mode="wait">
                <motion.img
                  key={activeItem.id}
                  src={activeItem.photo}
                  alt={activeItem.name}
                  initial={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, scale: 1.04 }
                  }
                  animate={{ opacity: 1, scale: 1 }}
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, scale: 0.98 }
                  }
                  transition={{ duration: prefersReducedMotion ? 0.15 : 0.35, ease: 'easeOut' }}
                  className="h-full w-full object-cover"
                />
              </AnimatePresence>

              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />

              {/* Top badges & lightbox trigger */}
              <div className="absolute inset-x-4 top-4 flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full bg-black/75 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-[var(--accent)] backdrop-blur">
                  {activeItem.tag}
                </span>

                <div className="flex items-center gap-2">
                  <span className="rounded-full border border-white/15 bg-black/65 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-white/90 backdrop-blur">
                    Cap: {activeItem.capacity}
                  </span>
                  {onInspect && (
                    <button
                      type="button"
                      onClick={() => onInspect(activeItem)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/75 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-white backdrop-blur transition hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                    >
                      <Expand className="h-3 w-3" /> Inspect
                    </button>
                  )}
                </div>
              </div>

              {/* Bottom image caption */}
              <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-4 sm:inset-x-6">
                <div>
                  <h3 className="font-display text-3xl uppercase tracking-wide text-white sm:text-4xl">
                    {activeItem.name}
                  </h3>
                  {activeItem.stationSummary && (
                    <p className="mt-0.5 font-mono text-[11px] uppercase tracking-wider text-[var(--accent)]">
                      {activeItem.stationSummary}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Active Zone Details Footer */}
            <div className="flex flex-col gap-4 border-t border-[var(--border)] bg-[var(--surface)]/95 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <p className="max-w-xl text-sm leading-relaxed text-[var(--ink-muted)]">
                {activeItem.description}
              </p>

              <Link
                to={ROUTES.SCHEDULE}
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-[var(--accent-ink)] transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              >
                Book Zone Slot <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
