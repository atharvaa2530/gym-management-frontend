import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react';
import GymAtmosphereCanvas from '../components/GymAtmosphereCanvas';
import IntensitySwitcher from '../components/IntensitySwitcher';
import LiveFloorPulse from '../components/LiveFloorPulse';
import TrainingPathWidget from '../components/TrainingPathWidget';
import { useForgeData } from '../context/ForgeContext';
import { ROUTES } from '../utils/routes';

const MOTIVATIONAL_MANTRAS = [
  'DISCIPLINE OVER MOOD // 05:00 AM',
  'CHALK UP. LOCK IN. EARN EVERY REP.',
  'YOU VS YOU — NOTHING IS HANDED.',
  'OUTWORK YESTERDAY // ZERO EXCUSES.',
  'BUILT IN THE DARK. PROVEN IN IRON.',
];

const PAGE_PORTALS = [
  {
    code: '01 // TRAINING LAB',
    title: 'WORKOUTS, DIETS & PLATE LAB',
    summary:
      'Goal-driven training blocks, calibrated macro blueprints, and our Olympic barbell plate calculator.',
    photo: '/images/gym-17.jpeg',
    to: ROUTES.PROGRAMS,
    cta: 'Open Programs',
  },
  {
    code: '02 // COACHING ROSTER',
    title: 'MEET THE 6 SPECIALISTS',
    summary:
      'Powerlifting, combat conditioning, hypertrophy, and mobility coaches with full weekly shift dossiers.',
    photo: '/images/gym-10.jpg',
    to: ROUTES.TRAINERS,
    cta: 'View Roster',
  },
  {
    code: '03 // MEMBERSHIPS',
    title: 'PLANS & SIDE-BY-SIDE COMPARE',
    summary:
      'Transparent discounted tiers with an interactive 3-plan comparison matrix built for your schedule.',
    photo: '/images/gym-06.jpg',
    to: ROUTES.MEMBERSHIP,
    cta: 'Compare Tiers',
  },
  {
    code: '04 // FLOOR TIMETABLE',
    title: 'WEEKLY COACH SCHEDULE',
    summary:
      'See exactly which specialist coach owns the Barbell Pit, Turf, or Studio every day of the week.',
    photo: '/images/gym-07.jpg',
    to: ROUTES.SCHEDULE,
    cta: 'View Schedule',
  },
  {
    code: '05 // CLINICS & MEETS',
    title: 'CLUB EVENTS & 5AM ROWS',
    summary:
      'Check live seats remaining, lock your spot in seconds, and add upcoming meets to your calendar.',
    photo: '/images/gym-09.jpg',
    to: ROUTES.EVENTS,
    cta: 'Browse Events',
  },
  {
    code: '06 // IRON GALLERY',
    title: '6 ZONES & EQUIPMENT STATUS',
    summary:
      'Tour our industrial training zones in full-screen view and check live readiness across every station.',
    photo: '/images/gym-05.jpg',
    to: ROUTES.FACILITIES,
    cta: 'Tour Facilities',
  },
];

export default function HomePage() {
  const { trainers, workoutPlans, events } = useForgeData();
  const [mantraIdx, setMantraIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setMantraIdx((prev) => (prev + 1) % MOTIVATIONAL_MANTRAS.length);
    }, 3400);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="overflow-hidden">
      {/* CHAPTER 1: VIDEO HERO + LIVE FLOOR TELEMETRY CONSOLE */}
      <section className="relative flex min-h-[calc(100vh-5rem)] items-center border-b border-[var(--border)] bg-[#0E0F0D] py-10 lg:py-12">
        <div className="absolute inset-0 overflow-hidden">
          <video
            autoPlay
            loop
            muted
            playsInline
            poster="/images/gym-17.jpeg"
            className="h-full w-full object-cover object-center opacity-55"
          >
            <source src="/videos/forge-hero.mp4" type="video/mp4" />
          </video>

          <GymAtmosphereCanvas />

          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 72% 30%, rgba(212,255,63,0.16), transparent 48%), linear-gradient(180deg, rgba(14,15,13,0.55) 0%, rgba(14,15,13,0.82) 72%, var(--bg) 100%)',
            }}
          />
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-10 select-none text-center font-display text-[17vw] leading-[0.8] tracking-tight text-[#F4F1E8]/[0.045]"
        >
          FORGE HOUSE
        </div>

        <div className="relative mx-auto grid w-full max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            <div className="inline-flex min-h-[36px] items-center gap-2.5 rounded-full border border-[#F4F1E8]/25 bg-[#0E0F0D]/85 px-4 py-1.5 backdrop-blur-md">
              <span className="h-2 w-2 animate-ping rounded-full bg-[var(--accent)]" />
              <AnimatePresence mode="wait">
                <motion.span
                  key={mantraIdx}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.28 }}
                  className="font-mono text-xs uppercase tracking-[0.18em] text-[var(--accent)]"
                >
                  {MOTIVATIONAL_MANTRAS[mantraIdx]}
                </motion.span>
              </AnimatePresence>
            </div>

            <div className="relative mt-5">
              <svg
                viewBox="0 0 540 96"
                className="pointer-events-none -mb-4 hidden w-full max-w-lg sm:block"
                fill="none"
                aria-hidden="true"
              >
                <motion.path
                  d="M8 76 C 90 14, 175 84, 265 34 C 350 -6, 430 68, 520 16"
                  stroke="#D4FF3F"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 0.4 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 1.35, ease: 'easeInOut' }}
                />
                <circle cx="8" cy="76" r="5" fill="#D4FF3F" />
                <circle cx="265" cy="34" r="5" fill="#F4F1E8" />
                <circle cx="520" cy="16" r="6" fill="#D4FF3F" />
              </svg>

              <motion.h1
                initial={{ opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.1 }}
                className="font-display text-6xl uppercase leading-[0.88] tracking-tight text-[#F4F1E8] sm:text-8xl xl:text-[96px]"
              >
                IRON SHARPENS{' '}
                <span className="text-[var(--accent)]">IRON.</span>
                <span className="mt-1 block text-[#F4F1E8]/90">
                  BUILT IN THE DARK.
                </span>
              </motion.h1>
            </div>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.22 }}
              className="mt-5 max-w-xl text-base leading-relaxed text-[#F4F1E8]/85 sm:text-lg"
            >
              Calibrated Olympic steel, combat turf conditioning, tailored macro blueprints, and
              live floor coaching—built to turn raw discipline into measurable PRs.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.28 }}
              className="mt-7 flex flex-wrap items-center gap-3.5"
            >
              <Link
                to={ROUTES.FIND_MY_PATH}
                className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-7 py-3.5 font-mono text-xs font-bold uppercase tracking-wider text-[var(--accent-ink)] transition-transform hover:scale-[1.03]"
              >
                <span>Start Your Path</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to={ROUTES.PROGRAMS}
                className="inline-flex items-center gap-2 rounded-full border border-[#F4F1E8]/35 bg-[#0E0F0D]/80 px-6 py-3.5 font-mono text-xs uppercase tracking-wider text-[#F4F1E8] backdrop-blur transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <span>Explore Programs</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </motion.div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <div className="flex -space-x-3">
                {['/images/gym-10.jpg', '/images/gym-03.webp', '/images/gym-19.jpeg', '/images/gym-09.jpg'].map(
                  (src, idx) => (
                    <img
                      key={src}
                      src={src}
                      alt={`Forge House athlete ${idx + 1}`}
                      className="h-10 w-10 rounded-full border-2 border-[#0E0F0D] object-cover"
                    />
                  )
                )}
              </div>
              <div>
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
                  +420 ACTIVE LIFTERS
                </p>
                <p className="text-xs text-[#F4F1E8]/75">
                  {trainers.length} coaches on deck • {workoutPlans.length} structured programs •{' '}
                  {events.length} upcoming events
                </p>
              </div>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="lg:col-span-5"
          >
            <LiveFloorPulse />
          </motion.div>
        </div>
      </section>

      {/* KINETIC TICKER */}
      <div className="overflow-hidden border-b border-[var(--border)] bg-[var(--accent)] py-3 text-[var(--accent-ink)]">
        <div className="animate-forge-marquee flex w-max items-center gap-8 whitespace-nowrap font-mono text-xs font-bold uppercase tracking-[0.25em]">
          {Array.from({ length: 2 }).map((_, loopIdx) => (
            <div key={loopIdx} className="flex items-center gap-8">
              <span>OUTWORK YESTERDAY</span>
              <span>•</span>
              <span>NO SHORTCUTS. ONLY REPS.</span>
              <span>•</span>
              <span>DISCIPLINE OVER MOOD</span>
              <span>•</span>
              <span>YOU VS YOU</span>
              <span>•</span>
              <span>FORGE HOUSE ATHLETIC CLUB</span>
              <span>•</span>
            </div>
          ))}
        </div>
      </div>

      {/* CHAPTER 2: INTERACTIVE CLUB SIMULATOR + YOUR TRAINING PATH */}
      <section className="mx-auto max-w-7xl space-y-12 px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <IntensitySwitcher />
        <TrainingPathWidget />
      </section>

      {/* CHAPTER 3: PHOTO-BACKED MULTI-PAGE WING PORTALS */}
      <section className="border-t border-[var(--border)] bg-[var(--surface)] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="font-mono text-xs uppercase tracking-[0.22em] text-[var(--accent)]">
                INSIDE THE HOUSE // CLUB WINGS
              </span>
              <h2 className="mt-2 font-display text-5xl uppercase tracking-wide sm:text-6xl">
                TRAIN EVERY DISCIPLINE
              </h2>
            </div>
            <p className="max-w-md text-sm text-[var(--ink-muted)]">
              Every strength lab, coaching roster, live schedule, and athlete portal lives on
              its own dedicated page. Choose where to step in.
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {PAGE_PORTALS.map((portal, idx) => (
              <motion.div
                key={portal.to}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: idx * 0.05 }}
              >
                <Link
                  to={portal.to}
                  className="group relative flex h-80 flex-col justify-between overflow-hidden rounded-[2rem] border border-[var(--border-strong)] bg-[#0E0F0D] p-6 transition-all hover:-translate-y-1 hover:border-[var(--accent)]"
                >
                  <img
                    src={portal.photo}
                    alt={portal.title}
                    className="absolute inset-0 h-full w-full object-cover opacity-50 transition-transform duration-700 group-hover:scale-105 group-hover:opacity-65"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0E0F0D] via-[#0E0F0D]/55 to-[#0E0F0D]/30" />

                  <div className="relative flex items-center justify-between">
                    <span className="rounded-full border border-[#F4F1E8]/25 bg-[#0E0F0D]/80 px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-[var(--accent)] backdrop-blur">
                      {portal.code}
                    </span>
                    <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#F4F1E8]/30 bg-[#0E0F0D]/75 text-[#F4F1E8] transition-colors group-hover:border-[var(--accent)] group-hover:bg-[var(--accent)] group-hover:text-[var(--accent-ink)]">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>

                  <div className="relative">
                    <h3 className="font-display text-3xl uppercase tracking-wide text-[#F4F1E8]">
                      {portal.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#F4F1E8]/80">
                      {portal.summary}
                    </p>
                    <span className="mt-4 inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
                      <span>{portal.cta}</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Link
              to={ROUTES.JOIN}
              className="flex items-center justify-between rounded-2xl border border-[var(--accent)]/60 bg-[var(--accent)]/10 px-5 py-4 transition-colors hover:bg-[var(--accent)]/20"
            >
              <div>
                <p className="font-mono text-[11px] uppercase text-[var(--accent)]">ENROLLMENT</p>
                <p className="font-display text-2xl uppercase">JOIN THE HOUSE</p>
              </div>
              <ArrowUpRight className="h-5 w-5 text-[var(--accent)]" />
            </Link>

            <Link
              to={ROUTES.FIND_MY_PATH}
              className="flex items-center justify-between rounded-2xl border border-[var(--border-strong)] bg-[var(--bg)] px-5 py-4 transition-colors hover:border-[var(--accent)]"
            >
              <div>
                <p className="font-mono text-[11px] uppercase text-[var(--accent)]">DIAGNOSTIC</p>
                <p className="font-display text-2xl uppercase">FIND MY PATH</p>
              </div>
              <Sparkles className="h-5 w-5 text-[var(--accent)]" />
            </Link>

            <Link
              to={ROUTES.MEMBER_DASHBOARD}
              className="flex items-center justify-between rounded-2xl border border-[var(--border-strong)] bg-[var(--bg)] px-5 py-4 transition-colors hover:border-[var(--accent)]"
            >
              <div>
                <p className="font-mono text-[11px] uppercase text-[var(--accent)]">ATHLETE HUB</p>
                <p className="font-display text-2xl uppercase">MEMBER PORTAL</p>
              </div>
              <User className="h-5 w-5 text-[var(--accent)]" />
            </Link>

            <Link
              to={ROUTES.ADMIN_DASHBOARD}
              className="flex items-center justify-between rounded-2xl border border-[var(--border-strong)] bg-[var(--bg)] px-5 py-4 transition-colors hover:border-[var(--accent)]"
            >
              <div>
                <p className="font-mono text-[11px] uppercase text-[var(--accent)]">CLUB OPS</p>
                <p className="font-display text-2xl uppercase">ADMIN CONSOLE</p>
              </div>
              <ShieldCheck className="h-5 w-5 text-[var(--accent)]" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
