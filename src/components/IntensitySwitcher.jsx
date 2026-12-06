import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Flame, Gauge, Timer, Zap } from 'lucide-react';
import { useForgeData } from '../context/ForgeContext';
import { ROUTES } from '../utils/routes';

const TRAINING_MODES = [
  {
    id: 'power',
    code: 'MODE 01',
    name: 'POWER & BARBELL',
    headline: 'MAXIMAL FORCE. ZERO MOMENTUM.',
    description:
      'Calibrated IPF racks, heavy triples, and bar-speed coaching inside the Barbell Pit.',
    photo: '/images/gym-18.jpeg',
    rpe: 'RPE 8.5–9.5',
    duration: '65–75 MIN',
    burn: '520 KCAL',
    zone: 'Barbell Pit',
    trainerId: 1,
    goal: 'Strength',
    curvePath: 'M8 72 L78 58 L142 22 L212 44 L288 12 L360 32',
    to: ROUTES.PROGRAMS,
  },
  {
    id: 'combat',
    code: 'MODE 02',
    name: 'COMBAT & GRIT',
    headline: 'RELENTLESS ENGINE UNDER PRESSURE.',
    description:
      'Heavy-bag rounds, weighted turf sleds, and anaerobic intervals built to break plateaus.',
    photo: '/images/gym-09.jpg',
    rpe: 'ZONE 4–5 HR',
    duration: '45–55 MIN',
    burn: '740 KCAL',
    zone: 'Combat Zone',
    trainerId: 3,
    goal: 'Conditioning',
    curvePath: 'M8 76 L64 26 L112 64 L172 16 L232 58 L296 14 L360 28',
    to: ROUTES.EVENTS,
  },
  {
    id: 'hypertrophy',
    code: 'MODE 03',
    name: 'HYPERTROPHY LAB',
    headline: 'CONTROLLED TENSION. PURE SYMMETRY.',
    description:
      'Precision iso-lateral machine bays, cable drop sets, and volume periodization.',
    photo: '/images/gym-14.jpeg',
    rpe: '1–2 RIR',
    duration: '55–65 MIN',
    burn: '480 KCAL',
    zone: 'Machine Bay',
    trainerId: 2,
    goal: 'Hypertrophy',
    curvePath: 'M8 68 L84 44 L156 36 L228 24 L300 20 L360 16',
    to: ROUTES.PROGRAMS,
  },
  {
    id: 'engine',
    code: 'MODE 04',
    name: '5AM ENGINE & FLOW',
    headline: 'EARLY AIRRUNNER SPLITS & MOBILITY.',
    description:
      'Non-motorized curved sprint mechanics paired with Concept2 ergs and hip decompression.',
    photo: '/images/gym-07.jpg',
    rpe: 'ZONE 2–4',
    duration: '45–50 MIN',
    burn: '610 KCAL',
    zone: 'Cardio & Recovery',
    trainerId: 4,
    goal: 'Fat Loss',
    curvePath: 'M8 70 L90 48 L175 40 L260 36 L360 32',
    to: ROUTES.SCHEDULE,
  },
];

export default function IntensitySwitcher() {
  const { trainers } = useForgeData();
  const [selectedId, setSelectedId] = useState(TRAINING_MODES[0].id);

  const mode = TRAINING_MODES.find((m) => m.id === selectedId) || TRAINING_MODES[0];
  const coach = trainers.find((t) => t.trainer_id === mode.trainerId) || trainers[0];

  return (
    <div className="rounded-[2rem] border border-[var(--border-strong)] bg-[var(--surface)] p-5 sm:p-8">
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border)] pb-6 lg:flex-row lg:items-end">
        <div>
          <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-[var(--accent)]">
            <Zap className="h-3.5 w-3.5" />
            <span>INTERACTIVE CLUB SIMULATOR // TRAINING MODES</span>
          </span>
          <h2 className="mt-2 font-display text-4xl uppercase tracking-wide sm:text-5xl">
            DIAL IN YOUR SESSION INTENSITY
          </h2>
        </div>

        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Training modes">
          {TRAINING_MODES.map((item) => {
            const active = item.id === selectedId;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedId(item.id)}
                className={`rounded-full border px-4 py-2 font-mono text-xs uppercase tracking-wider transition-all ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent)] font-bold text-[var(--accent-ink)]'
                    : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink-muted)] hover:border-[var(--accent)]/60 hover:text-[var(--ink)]'
                }`}
              >
                {item.name}
              </button>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={mode.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.25 }}
          className="mt-8 grid items-center gap-8 lg:grid-cols-12"
        >
          {/* Left Visual Photo + Telemetry Curve */}
          <div className="relative overflow-hidden rounded-3xl border border-[var(--border-strong)] bg-[#0E0F0D] lg:col-span-6">
            <div className="aspect-[16/10] overflow-hidden">
              <img
                src={mode.photo}
                alt={mode.name}
                className="h-full w-full object-cover opacity-80"
              />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-[#0E0F0D] via-[#0E0F0D]/25 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-4">
              <div>
                <span className="rounded-full bg-[var(--accent)] px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-[var(--accent-ink)]">
                  {mode.code} // {mode.zone}
                </span>
                <p className="mt-2 font-display text-3xl uppercase text-[#F4F1E8]">
                  {mode.headline}
                </p>
              </div>
            </div>
          </div>

          {/* Right Metrics + SVG Intensity Profile + Coach Handoff */}
          <div className="space-y-6 lg:col-span-6">
            <p className="text-base leading-relaxed text-[var(--ink-muted)]">
              {mode.description}
            </p>

            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4">
                <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase text-[var(--ink-muted)]">
                  <Gauge className="h-3.5 w-3.5 text-[var(--accent)]" />
                  Target Load
                </p>
                <p className="mt-1 font-display text-2xl text-[var(--ink)]">{mode.rpe}</p>
              </div>
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4">
                <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase text-[var(--ink-muted)]">
                  <Timer className="h-3.5 w-3.5 text-[var(--accent)]" />
                  Block Time
                </p>
                <p className="mt-1 font-display text-2xl text-[var(--ink)]">{mode.duration}</p>
              </div>
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4">
                <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase text-[var(--ink-muted)]">
                  <Flame className="h-3.5 w-3.5 text-[var(--accent)]" />
                  Est. Output
                </p>
                <p className="mt-1 font-display text-2xl text-[var(--accent)]">{mode.burn}</p>
              </div>
            </div>

            {/* Animated SVG Effort Curve */}
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4">
              <div className="flex items-center justify-between font-mono text-[10px] uppercase text-[var(--ink-muted)]">
                <span>SESSION EFFORT WAVEFORM</span>
                <span className="text-[var(--accent)]">WARMUP → PEAK → FINISHER</span>
              </div>
              <svg viewBox="0 0 368 88" className="mt-2 h-16 w-full" fill="none">
                <motion.path
                  key={mode.curvePath}
                  d={mode.curvePath}
                  stroke="#D4FF3F"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.7, ease: 'easeOut' }}
                />
              </svg>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
              {coach && (
                <Link
                  to={`/trainers/${coach.trainer_id}`}
                  className="flex items-center gap-3 hover:text-[var(--accent)]"
                >
                  <img
                    src={coach.photo}
                    alt={coach.trainer_name}
                    className="h-11 w-11 rounded-full border border-[var(--border-strong)] object-cover"
                  />
                  <div>
                    <p className="font-mono text-[10px] uppercase text-[var(--accent)]">
                      Lead Specialist
                    </p>
                    <p className="text-sm font-semibold text-[var(--ink)]">
                      {coach.trainer_name}
                    </p>
                  </div>
                </Link>
              )}

              <div className="flex flex-wrap gap-2.5">
                <Link
                  to={mode.to}
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-3 font-mono text-xs font-bold uppercase tracking-wider text-[var(--accent-ink)]"
                >
                  <span>Enter This Wing</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                <Link
                  to={`${ROUTES.JOIN}?goal=${encodeURIComponent(mode.goal)}`}
                  className="rounded-full border border-[var(--border-strong)] bg-[var(--bg)] px-5 py-3 font-mono text-xs uppercase tracking-wider text-[var(--ink)] hover:border-[var(--accent)]"
                >
                  Start Block
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
