import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
} from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, ChevronDown, ChevronUp, Expand } from 'lucide-react';
import { ROUTES } from '../utils/routes';

const clamp = (v, min, max) => Math.min(Math.max(v, min), max);

/**
 * Interactive curved arc list paired with a directional preview stage.
 * Supports smooth 60fps ref-driven continuous arc scrolling via setPosition(floatPos)
 * as well as direct clicks and keyboard/arrow navigation.
 */
const ArcList = forwardRef(function ArcList(
  {
    items = [],
    activeIndex = 0,
    direction = 1,
    onSelect,
    onInspect,
  },
  ref
) {
  const prefersReducedMotion = useReducedMotion();
  const count = items.length;
  const safeIndex = count > 0 ? clamp(activeIndex, 0, count - 1) : 0;
  const activeItem = items[safeIndex] || null;

  const itemRefs = useRef([]);
  const progressBarRef = useRef(null);
  const posRef = useRef(safeIndex);

  const applyArcLayout = useCallback(
    (rawPos) => {
      if (!count) return;
      const pos = clamp(rawPos, 0, count - 1);
      posRef.current = pos;

      if (progressBarRef.current) {
        const pct = count > 1 ? (pos / (count - 1)) * 100 : 100;
        progressBarRef.current.style.height = `${pct.toFixed(2)}%`;
      }

      for (let i = 0; i < count; i++) {
        const el = itemRefs.current[i];
        if (!el) continue;

        if (prefersReducedMotion) {
          const isCurrent = Math.round(pos) === i;
          el.style.transform = `translate3d(${isCurrent ? 14 : 0}px, ${(i - pos) * 68}px, 0)`;
          el.style.opacity = Math.abs(i - pos) <= 2.4 ? (isCurrent ? '1' : '0.45') : '0';
          el.style.pointerEvents = Math.abs(i - pos) <= 2.4 ? 'auto' : 'none';
          continue;
        }

        // Linear signed distance along the arc so scrolling down smoothly shifts items upward
        const offset = i - pos;
        const absOffset = Math.abs(offset);
        const isVisible = absOffset <= 2.55;

        const angleRad = offset * 0.44;
        const y = offset * 74;
        const arcRadius = 210;
        const x = 48 - arcRadius * (1 - Math.cos(angleRad));
        const rotateDeg = offset * 6.5;
        const focusFactor = Math.max(0, 1 - absOffset);
        const scale = 0.78 + focusFactor * 0.26;
        const opacity = !isVisible
          ? 0
          : absOffset <= 0.35
            ? 1
            : clamp(1 - (absOffset - 0.15) * 0.34, 0, 0.92);

        el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${rotateDeg.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = String(Math.round(30 - absOffset * 8));
        el.style.pointerEvents = isVisible && opacity > 0.06 ? 'auto' : 'none';
      }
    },
    [count, prefersReducedMotion]
  );

  useImperativeHandle(
    ref,
    () => ({
      setPosition(floatPos) {
        applyArcLayout(floatPos);
      },
      snapTo(idx) {
        applyArcLayout(idx);
      },
    }),
    [applyArcLayout]
  );

  // Keep layout synced on mount / resize / reduced-motion changes / controlled index jumps
  useEffect(() => {
    applyArcLayout(posRef.current);
  }, [applyArcLayout, count]);

  useEffect(() => {
    // Only jump directly via activeIndex when reducedMotion is active or position is far off on click
    if (prefersReducedMotion) {
      applyArcLayout(safeIndex);
    }
  }, [applyArcLayout, prefersReducedMotion, safeIndex]);

  const stepBy = useCallback(
    (delta) => {
      if (!count || !onSelect) return;
      const next = clamp(safeIndex + delta, 0, count - 1);
      onSelect(next);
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

  const slideYIn = prefersReducedMotion ? 0 : direction >= 0 ? 34 : -34;
  const slideYOut = prefersReducedMotion ? 0 : direction >= 0 ? -28 : 28;

  return (
    <div
      className="relative overflow-hidden rounded-[2rem] border border-[var(--border)] bg-[var(--surface)]/80 p-4 shadow-2xl shadow-black/25 backdrop-blur-sm sm:p-6 lg:p-7"
      onKeyDown={handleKeyDown}
    >
      {/* Subtle ambient lime glow */}
      <div
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full opacity-15 blur-3xl"
        style={{ background: 'var(--accent)' }}
        aria-hidden="true"
      />

      <div className="relative z-10 grid items-center gap-6 lg:grid-cols-12 lg:gap-8">
        {/* Left: Curved Scroll-Driven Arc List */}
        <div className="flex flex-col lg:col-span-5">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="h-2 w-2 rounded-full bg-[var(--accent)]" aria-hidden="true" />
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--accent)]">
                ZONE {String(safeIndex + 1).padStart(2, '0')} OF{' '}
                {String(count).padStart(2, '0')}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => stepBy(-1)}
                disabled={safeIndex <= 0}
                aria-label="Previous training zone"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-[var(--ink-muted)] transition hover:border-[var(--accent)] hover:text-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              >
                <ChevronUp className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => stepBy(1)}
                disabled={safeIndex >= count - 1}
                aria-label="Next training zone"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-[var(--ink-muted)] transition hover:border-[var(--accent)] hover:text-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              >
                <ChevronDown className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Desktop curved arc track */}
          <div
            className="relative hidden h-[360px] select-none items-center lg:flex"
            role="tablist"
            aria-label="Training floor zones"
          >
            {/* Slim vertical progress track on far left */}
            <div
              className="relative mr-2 h-[280px] w-[2px] shrink-0 overflow-hidden rounded-full bg-[var(--border)]"
              aria-hidden="true"
            >
              <div
                ref={progressBarRef}
                className="w-full rounded-full bg-[var(--accent)]"
                style={{ height: '0%' }}
              />
            </div>

            {/* Subtle dashed SVG arc guide */}
            <svg
              className="pointer-events-none absolute inset-y-0 left-3 h-full w-36 opacity-25"
              viewBox="0 0 144 360"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M 14 20 Q 104 180 14 340"
                stroke="var(--border-strong)"
                strokeWidth="1.25"
                strokeDasharray="4 6"
              />
            </svg>

            <div className="relative h-full flex-1">
              {items.map((zone, idx) => {
                const isActive = idx === safeIndex;

                return (
                  <button
                    key={zone.id}
                    ref={(el) => {
                      itemRefs.current[idx] = el;
                    }}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => onSelect?.(idx)}
                    style={{
                      top: '50%',
                      marginTop: '-33px',
                      transformOrigin: 'left center',
                      willChange: 'transform, opacity',
                    }}
                    className={`group absolute left-0 flex h-[66px] w-[calc(100%-28px)] items-center gap-3.5 rounded-2xl border px-4 text-left transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                      isActive
                        ? 'border-[var(--accent)] bg-[var(--surface-elevated)] shadow-lg shadow-black/30'
                        : 'border-transparent bg-transparent hover:border-[var(--border)] hover:bg-[var(--surface-elevated)]/40'
                    }`}
                  >
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border font-mono text-xs transition-colors duration-200 ${
                        isActive
                          ? 'border-[var(--accent)] bg-[var(--accent)] font-bold text-[var(--accent-ink)]'
                          : 'border-[var(--border-strong)] bg-[var(--surface)] text-[var(--ink-muted)] group-hover:border-[var(--accent)]/60 group-hover:text-[var(--ink)]'
                      }`}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </span>

                    <div className="min-w-0 flex-1">
                      <p
                        className={`truncate font-mono text-[10px] uppercase tracking-[0.18em] transition-colors duration-200 ${
                          isActive ? 'text-[var(--accent)]' : 'text-[var(--ink-muted)]'
                        }`}
                      >
                        {zone.tag}
                      </p>
                      <h2
                        className={`truncate font-display text-2xl uppercase tracking-wide transition-colors duration-200 ${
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
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mobile / Tablet zone selector (< lg) */}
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
        </div>

        {/* Right: Active Facility Preview Stage with directional vertical motion */}
        <div className="lg:col-span-7">
          <div className="overflow-hidden rounded-[1.5rem] border border-[var(--border-strong)] bg-[var(--surface-elevated)] shadow-2xl shadow-black/35">
            <div className="relative h-64 overflow-hidden bg-black sm:h-80 lg:h-[310px]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeItem.id}
                  initial={{ opacity: 0, y: slideYIn, scale: prefersReducedMotion ? 1 : 1.04 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: slideYOut, scale: prefersReducedMotion ? 1 : 0.98 }}
                  transition={{
                    duration: prefersReducedMotion ? 0.14 : 0.34,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="absolute inset-0"
                >
                  <img
                    src={activeItem.photo}
                    alt={activeItem.name}
                    className="h-full w-full object-cover"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                </motion.div>
              </AnimatePresence>

              {/* Top badges & lightbox trigger */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 p-4">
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

              {/* Bottom image heading with smooth vertical title swap */}
              <div className="pointer-events-none absolute inset-x-4 bottom-4 z-10 overflow-hidden sm:inset-x-6">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={activeItem.id}
                    initial={{ opacity: 0, y: prefersReducedMotion ? 0 : direction >= 0 ? 18 : -18 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: prefersReducedMotion ? 0 : direction >= 0 ? -16 : 16 }}
                    transition={{
                      duration: prefersReducedMotion ? 0.12 : 0.28,
                      ease: 'easeOut',
                    }}
                  >
                    <h3 className="font-display text-3xl uppercase tracking-wide text-white sm:text-4xl">
                      {activeItem.name}
                    </h3>
                    {activeItem.stationSummary && (
                      <p className="mt-0.5 font-mono text-[11px] uppercase tracking-wider text-[var(--accent)]">
                        {activeItem.stationSummary}
                      </p>
                    )}
                  </motion.div>
                </AnimatePresence>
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
});

export default ArcList;
