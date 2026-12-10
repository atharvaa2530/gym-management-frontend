import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import {
  Activity,
  ArrowUpRight,
  Clock,
  Dumbbell,
  Flame,
  Maximize2,
  Radio,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { useForgeData } from '../context/ForgeContext';
import { FLOOR_GALLERY_ZONES } from '../data';
import { ROUTES } from '../utils/routes';

const GYM_CHECKPOINTS = [
  {
    id: 'barbell-pit',
    step: '01',
    shortLabel: 'BARBELL PIT',
    tag: '01 // POWERLIFTING FACILITY',
    title: 'THE BARBELL PIT',
    summary: 'Sunlit IPF half-racks, competition benches & calibrated kilogram steel.',
    photo: '/images/gym-05.jpg',
    route: ROUTES.FACILITIES,
    ctaLabel: 'TOUR BARBELL PIT',
    ctaSub: 'Zone 01 • 18 Lifters',
    coachId: 1,
    coachRole: 'Barbell Pit',
    metrics: [
      { label: 'CALIBRATED IPF RACKS', value: '8 / 8 Ready', pct: 100, color: '#D4FF3F' },
      { label: 'COMPETITION KG STEEL', value: '2,400 kg', pct: 88, color: '#FF5C39' },
      { label: 'DEADLIFT PLATFORMS', value: '11 / 18 active', pct: 61, color: '#F4F1E8' },
    ],
  },
  {
    id: 'combat-turf',
    step: '02',
    shortLabel: 'COMBAT TURF',
    tag: '02 // CONDITIONING FACILITY',
    title: 'COMBAT & DRIVE TURF',
    summary: '30m weighted drive sled tracks, 12oz boxing stations & concrete rig.',
    photo: '/images/gym-12.avif',
    route: ROUTES.PROGRAMS,
    ctaLabel: 'COMBAT PROGRAMS',
    ctaSub: 'Zone 02 & 05 • Turf & Rig',
    coachId: 3,
    coachRole: 'Combat Turf',
    metrics: [
      { label: '30M SLED DRIVE TRACK', value: '4 / 4 Lanes', pct: 100, color: '#D4FF3F' },
      { label: 'HEAVY BOXING STATIONS', value: '7 / 12 fighters', pct: 58, color: '#FF5C39' },
      { label: 'CONCRETE RIG & RINGS', value: '16 Athletes Cap', pct: 75, color: '#F4F1E8' },
    ],
  },
  {
    id: 'engine-macro',
    step: '03',
    shortLabel: 'ENGINE & DIET',
    tag: '03 // CARDIO & MACRO LAB',
    title: 'AIRRUNNER & MACRO LAB',
    summary: 'Non-motorized curved sprint mills, Concept2 rowers & custom macro plans.',
    photo: '/images/gym-07.jpg',
    route: ROUTES.FIND_MY_PATH,
    ctaLabel: 'FIND MY PATH',
    ctaSub: 'Zone 04 • Custom Blueprints',
    coachId: 7,
    coachRole: 'Sports Dietitian',
    metrics: [
      { label: 'AIRRUNNER SPRINT MILLS', value: '6 / 6 Decks', pct: 100, color: '#D4FF3F' },
      { label: 'CONCEPT2 ERG ROWERS', value: '8 / 8 Ready', pct: 86, color: '#FF5C39' },
      { label: 'MACRO ARCHITECTURE', value: 'Custom Meal Splits', pct: 94, color: '#F4F1E8' },
    ],
  },
  {
    id: 'recovery-club',
    step: '04',
    shortLabel: 'RECOVERY & CLUB',
    tag: '04 // RECOVERY & CLUB MEETS',
    title: 'MOBILITY & CLUB HOUSE',
    summary: 'Decompression floor, 05:00–23:00 daily access & live club competitions.',
    photo: '/images/gym-13.jpeg',
    route: ROUTES.MEMBERSHIP,
    ctaLabel: 'COMPARE PLANS',
    ctaSub: 'Zone 06 • Full Access',
    coachId: 4,
    coachRole: 'Mobility Studio',
    metrics: [
      { label: 'MOBILITY & CORE STUDIO', value: '4 / 12 mats', pct: 33, color: '#D4FF3F' },
      { label: 'DAILY FLOOR ACCESS', value: '05:00 – 23:00', pct: 100, color: '#F4F1E8' },
      { label: 'PLATE-LOADED HYPERTROPHY', value: '22 Stations', pct: 82, color: '#FF5C39' },
    ],
  },
];

export default function LiveFloorPulse({ activeStage = 0, onSelectStage }) {
  const { trainers, events, attendance, equipment } = useForgeData();
  const [radarOpen, setRadarOpen] = useState(false);
  const [clockStr, setClockStr] = useState(() => new Date().toTimeString().slice(0, 8));
  const [spotPos, setSpotPos] = useState({ x: 50, y: 20, active: false });

  const safeStage = Math.max(0, Math.min(GYM_CHECKPOINTS.length - 1, activeStage));
  const currentCheckpoint = GYM_CHECKPOINTS[safeStage];

  // Subtle 3D tilt on cursor move
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [3.5, -3.5]), {
    stiffness: 180,
    damping: 20,
  });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-4.5, 4.5]), {
    stiffness: 180,
    damping: 20,
  });

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    mouseX.set(px - 0.5);
    mouseY.set(py - 0.5);
    setSpotPos({ x: Math.round(px * 100), y: Math.round(py * 100), active: true });
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
    setSpotPos((prev) => ({ ...prev, active: false }));
  };

  useEffect(() => {
    const id = setInterval(() => {
      setClockStr(new Date().toTimeString().slice(0, 8));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!radarOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setRadarOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [radarOpen]);

  const totalOnFloor = useMemo(() => {
    return 22 + (attendance.length % 5);
  }, [attendance.length]);

  const stageCoach =
    trainers.find((t) => t.trainer_id === currentCheckpoint.coachId) || trainers[0];
  const nextEvent = events[0];
  const seatsLeft = nextEvent
    ? Math.max(0, nextEvent.max_people - nextEvent.registered_count)
    : 0;

  return (
    <>
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 28 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 250, damping: 20, mass: 0.85, delay: 0.12 }}
        style={{ perspective: 1100 }}
      >
        <motion.div
          key={currentCheckpoint.id}
          initial={{ scale: 0.985 }}
          animate={{ scale: 1, y: [0, -4, 0] }}
          transition={{
            scale: { type: 'spring', stiffness: 320, damping: 22 },
            y: { duration: 5.5, repeat: Infinity, ease: 'easeInOut' },
          }}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
          className="relative overflow-hidden rounded-[2rem] border border-[#D4FF3F]/30 bg-[#141612]/95 p-3 shadow-[0_24px_70px_-15px_rgba(212,255,63,0.24)] backdrop-blur-md"
        >
          {/* Magnetic Radial Spotlight Glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-300"
            style={{
              opacity: spotPos.active ? 1 : 0,
              background: `radial-gradient(360px circle at ${spotPos.x}% ${spotPos.y}%, rgba(212,255,63,0.16), transparent 65%)`,
            }}
          />

          {/* Zone Preview Image */}
          <div className="relative h-[clamp(10rem,25vh,16.5rem)] overflow-hidden rounded-[1.4rem]">
            <AnimatePresence mode="wait">
              <motion.img
                key={currentCheckpoint.id}
                initial={{ opacity: 0.35, scale: 1.07 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0.35 }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
                src={currentCheckpoint.photo}
                alt={currentCheckpoint.title}
                className="h-full w-full object-cover"
              />
            </AnimatePresence>
            <div className="absolute inset-0 bg-gradient-to-t from-[#0E0F0D] via-[#0E0F0D]/25 to-[#0E0F0D]/60" />

            {/* Live Telemetry Header Pill + Deck Pill */}
            <div className="absolute left-3 right-3 top-3 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setRadarOpen(true)}
                className="inline-flex items-center gap-2 rounded-full border border-[#F4F1E8]/25 bg-[#0E0F0D]/85 px-3 py-1 backdrop-blur transition-colors hover:border-[var(--accent)]"
                title="Open 6-Zone Live Floor Radar"
              >
                <Radio className="h-3.5 w-3.5 animate-pulse text-[var(--accent)]" />
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#F4F1E8]">
                  LIVE FLOOR // {clockStr}
                </span>
                <Maximize2 className="h-3 w-3 text-[var(--accent)]" />
              </button>

              <motion.button
                type="button"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => setRadarOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-3 py-1 font-mono text-[10px] font-bold uppercase text-[var(--accent-ink)]"
              >
                <Users className="h-3 w-3" />
                <span>{totalOnFloor} / 42 ON DECK</span>
              </motion.button>
            </div>

            {/* Bottom Caption inside Image */}
            <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-3">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentCheckpoint.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.24 }}
                  className="min-w-0"
                >
                  <p className="font-mono text-[10px] uppercase tracking-widest text-[var(--accent)]">
                    {currentCheckpoint.tag}
                  </p>
                  <p className="font-display text-xl uppercase tracking-wide text-[#F4F1E8] sm:text-2xl">
                    {currentCheckpoint.title}
                  </p>
                  <p className="line-clamp-1 text-xs text-[#F4F1E8]/80">
                    {currentCheckpoint.summary}
                  </p>
                </motion.div>
              </AnimatePresence>
              <Link
                to={currentCheckpoint.route}
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#F4F1E8]/30 bg-[#0E0F0D]/80 text-[#F4F1E8] transition-transform hover:scale-110 hover:border-[var(--accent)] hover:text-[var(--accent)]"
                aria-label={currentCheckpoint.ctaLabel}
              >
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* 4-Point Checkpoint Tabs */}
          <div className="relative mt-2 grid grid-cols-4 gap-1.5">
            {GYM_CHECKPOINTS.map((cp, idx) => {
              const selected = safeStage === idx;
              return (
                <button
                  key={cp.id}
                  type="button"
                  onClick={() => onSelectStage?.(idx)}
                  className={`rounded-xl border px-2 py-1.5 text-left font-mono text-[10px] uppercase tracking-wider transition-all ${
                    selected
                      ? 'border-[var(--accent)] bg-[var(--accent)]/15 font-bold text-[var(--accent)]'
                      : 'border-[#F4F1E8]/12 bg-[#0E0F0D]/75 text-[#B7B3A6] hover:border-[#F4F1E8]/30 hover:text-[#F4F1E8]'
                  }`}
                >
                  <span className="block text-[9px] opacity-75">PT {cp.step}</span>
                  <span className="block truncate">{cp.shortLabel}</span>
                </button>
              );
            })}
          </div>

          {/* Facility & Gym Specs for Active Checkpoint */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentCheckpoint.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22 }}
              className="relative mt-2 space-y-1 rounded-2xl border border-[#F4F1E8]/12 bg-[#0E0F0D]/90 p-2"
            >
              {currentCheckpoint.metrics.map((metric, idx) => (
                <div key={metric.label} className="rounded-xl bg-[#F4F1E8]/[0.03] px-2.5 py-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 font-mono text-[11px] text-[#F4F1E8]">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: metric.color }}
                      />
                      {metric.label}
                    </span>
                    <span className="font-mono text-[11px] text-[#B7B3A6]">{metric.value}</span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#F4F1E8]/10">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${metric.pct}%` }}
                      transition={{
                        type: 'spring',
                        stiffness: 140,
                        damping: 20,
                        delay: idx * 0.05,
                      }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: metric.color }}
                    />
                  </div>
                </div>
              ))}
            </motion.div>
          </AnimatePresence>

          {/* Bottom Micro Cards: Zone Coach / Event + Checkpoint Action */}
          <div className="relative mt-2 grid grid-cols-2 gap-2">
            {safeStage === 3 && nextEvent ? (
              <Link
                to={`/events/${nextEvent.event_id}`}
                className="flex h-full flex-col justify-between rounded-2xl border border-[#F4F1E8]/15 bg-[#0E0F0D]/90 p-2.5 transition-colors hover:border-[var(--accent)]"
              >
                <p className="flex items-center justify-between font-mono text-[10px] uppercase text-[var(--accent)]">
                  <span className="inline-flex items-center gap-1">
                    <Flame className="h-3 w-3" />
                    Next Meet
                  </span>
                  <span>{seatsLeft} left</span>
                </p>
                <p className="truncate font-display text-base uppercase leading-tight text-[#F4F1E8] sm:text-lg">
                  {nextEvent.title}
                </p>
                <p className="flex items-center gap-1 text-[11px] text-[#B7B3A6]">
                  <Clock className="h-3 w-3" />
                  <span>
                    {nextEvent.event_date} • {nextEvent.start_time}
                  </span>
                </p>
              </Link>
            ) : (
              stageCoach && (
                <Link
                  to={`/trainers/${stageCoach.trainer_id}`}
                  className="flex h-full items-center gap-2 rounded-2xl border border-[#F4F1E8]/15 bg-[#0E0F0D]/90 p-2.5 transition-colors hover:border-[var(--accent)]"
                >
                  <img
                    src={stageCoach.photo}
                    alt={stageCoach.trainer_name}
                    className="h-9 w-9 shrink-0 rounded-xl object-cover"
                  />
                  <div className="min-w-0">
                    <p className="flex items-center gap-1 font-mono text-[10px] uppercase text-[var(--accent)]">
                      <Activity className="h-3 w-3" />
                      <span>Zone Lead</span>
                    </p>
                    <p className="truncate text-xs font-semibold text-[#F4F1E8]">
                      {stageCoach.trainer_name}
                    </p>
                    <p className="truncate text-[11px] text-[#B7B3A6]">
                      {currentCheckpoint.coachRole}
                    </p>
                  </div>
                </Link>
              )
            )}

            <Link
              to={currentCheckpoint.route}
              className="flex h-full flex-col justify-between rounded-2xl border border-[var(--accent)]/35 bg-[var(--accent)]/10 p-2.5 transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)]/20"
            >
              <p className="flex items-center justify-between font-mono text-[10px] uppercase text-[var(--accent)]">
                <span className="inline-flex items-center gap-1">
                  {safeStage === 2 ? (
                    <Sparkles className="h-3 w-3" />
                  ) : (
                    <Dumbbell className="h-3 w-3" />
                  )}
                  Point {currentCheckpoint.step} / 04
                </span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </p>
              <p className="truncate font-display text-base uppercase leading-tight text-[#F4F1E8] sm:text-lg">
                {currentCheckpoint.ctaLabel}
              </p>
              <p className="truncate text-[11px] text-[#B7B3A6]">{currentCheckpoint.ctaSub}</p>
            </Link>
          </div>
        </motion.div>
      </motion.div>

      {/* Pop-Open 6-Zone Live Floor Radar Modal */}
      <AnimatePresence>
        {radarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
            aria-label="Live 6-Zone Gym Floor Radar"
            onClick={() => setRadarOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.88, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 16 }}
              transition={{ type: 'spring', stiffness: 280, damping: 22 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-4xl overflow-hidden rounded-[2rem] border border-[var(--accent)]/50 bg-[var(--surface)] p-6 shadow-2xl sm:p-8"
            >
              <div className="flex items-center justify-between border-b border-[var(--border)] pb-4">
                <div>
                  <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-[var(--accent)]">
                    <Radio className="h-4 w-4 animate-pulse" />
                    <span>FORGE HOUSE // 6-ZONE FLOOR RADAR ({clockStr})</span>
                  </span>
                  <h2 className="mt-1 font-display text-4xl uppercase">LIVE CLUB OCCUPANCY</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setRadarOpen(false)}
                  aria-label="Close floor radar"
                  className="rounded-full border border-[var(--border-strong)] p-2 text-[var(--ink-muted)] hover:text-[var(--ink)]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-6 grid max-h-[60vh] gap-4 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
                {FLOOR_GALLERY_ZONES.map((zone, idx) => {
                  const zoneGear = equipment.filter((e) =>
                    e.floor_area.toLowerCase().includes(zone.name.split(' ')[1]?.toLowerCase() || '')
                  );
                  const workingCount = zoneGear.filter((g) => g.status === 'working').length;
                  return (
                    <div
                      key={zone.id}
                      className="overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg)]"
                    >
                      <div className="relative h-32">
                        <img
                          src={zone.photo}
                          alt={zone.name}
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0E0F0D] via-transparent to-transparent" />
                        <span className="absolute left-3 top-3 rounded-full bg-[#0E0F0D]/80 px-2.5 py-0.5 font-mono text-[10px] text-[var(--accent)]">
                          {zone.capacity}
                        </span>
                      </div>
                      <div className="p-4">
                        <h3 className="font-display text-2xl uppercase">{zone.name}</h3>
                        <p className="mt-1 text-xs text-[var(--ink-muted)]">
                          {zoneGear.length > 0
                            ? `${workingCount}/${zoneGear.length} stations ready`
                            : `Zone 0${idx + 1} Active`}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 flex flex-wrap justify-end gap-3 border-t border-[var(--border)] pt-4">
                <Link
                  to={ROUTES.SCHEDULE}
                  onClick={() => setRadarOpen(false)}
                  className="rounded-full border border-[var(--border-strong)] px-5 py-2.5 font-mono text-xs uppercase hover:border-[var(--accent)]"
                >
                  Full Floor Schedule
                </Link>
                <Link
                  to={ROUTES.FACILITIES}
                  onClick={() => setRadarOpen(false)}
                  className="rounded-full bg-[var(--accent)] px-6 py-2.5 font-mono text-xs font-bold uppercase text-[var(--accent-ink)]"
                >
                  Tour All Facilities
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
