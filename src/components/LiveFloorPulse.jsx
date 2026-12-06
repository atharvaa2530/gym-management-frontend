import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Activity, ArrowUpRight, Clock, Flame, Radio, Users } from 'lucide-react';
import { useForgeData } from '../context/ForgeContext';
import { ROUTES } from '../utils/routes';

const ZONE_TELEMETRY = [
  {
    id: 'barbell',
    label: 'HARD // BARBELL PIT',
    color: '#FF5C39',
    active: 11,
    capacity: 18,
    photo: '/images/gym-18.jpeg',
    caption: 'Calibrated IPF Racks & Deadlifts',
  },
  {
    id: 'turf',
    label: 'MEDIUM // TURF ENGINE',
    color: '#D4FF3F',
    active: 7,
    capacity: 12,
    photo: '/images/gym-09.jpg',
    caption: 'Heavy Bags, Sleds & Intervals',
  },
  {
    id: 'mobility',
    label: 'BASE // MOBILITY LAB',
    color: '#F4F1E8',
    active: 4,
    capacity: 12,
    photo: '/images/gym-11.avif',
    caption: 'Core Decompression & Joint Flow',
  },
];

export default function LiveFloorPulse() {
  const { trainers, trainerSchedule, events, attendance } = useForgeData();
  const [activeZone, setActiveZone] = useState(ZONE_TELEMETRY[0]);
  const [clockStr, setClockStr] = useState(() => new Date().toTimeString().slice(0, 8));

  useEffect(() => {
    const id = setInterval(() => {
      setClockStr(new Date().toTimeString().slice(0, 8));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const totalOnFloor = useMemo(() => {
    const base = ZONE_TELEMETRY.reduce((s, z) => s + z.active, 0);
    return base + (attendance.length % 5);
  }, [attendance.length]);

  const onDeckShift = trainerSchedule[0];
  const onDeckCoach =
    trainers.find((t) => t.trainer_id === onDeckShift?.trainer_id) || trainers[0];
  const nextEvent = events[0];
  const seatsLeft = nextEvent
    ? Math.max(0, nextEvent.max_people - nextEvent.registered_count)
    : 0;

  return (
    <div className="relative overflow-hidden rounded-[2rem] border border-[#F4F1E8]/20 bg-[#141612]/95 p-3.5 shadow-2xl backdrop-blur-md">
      {/* Zone Preview Image */}
      <div className="relative aspect-[16/11] overflow-hidden rounded-[1.5rem]">
        <motion.img
          key={activeZone.id}
          initial={{ opacity: 0.45, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          src={activeZone.photo}
          alt={activeZone.caption}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0E0F0D] via-[#0E0F0D]/20 to-[#0E0F0D]/55" />

        {/* Live Telemetry Header Pill */}
        <div className="absolute left-3.5 right-3.5 top-3.5 flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#F4F1E8]/20 bg-[#0E0F0D]/85 px-3 py-1.5 backdrop-blur">
            <Radio className="h-3.5 w-3.5 animate-pulse text-[var(--accent)]" />
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#F4F1E8]">
              LIVE FLOOR // {clockStr}
            </span>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-3 py-1 font-mono text-[10px] font-bold uppercase text-[var(--accent-ink)]">
            <Users className="h-3 w-3" />
            <span>{totalOnFloor} / 42 ON DECK</span>
          </div>
        </div>

        {/* Bottom Caption inside Image */}
        <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-end justify-between gap-2">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-widest text-[var(--accent)]">
              ACTIVE ZONE PREVIEW
            </p>
            <p className="font-display text-2xl uppercase tracking-wide text-[#F4F1E8]">
              {activeZone.caption}
            </p>
          </div>
          <Link
            to={ROUTES.FACILITIES}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#F4F1E8]/30 bg-[#0E0F0D]/80 text-[#F4F1E8] hover:border-[var(--accent)] hover:text-[var(--accent)]"
            aria-label="Tour facilities"
          >
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* Zone Switcher Bars */}
      <div className="mt-3 space-y-1.5 rounded-2xl border border-[#F4F1E8]/12 bg-[#0E0F0D]/90 p-3">
        {ZONE_TELEMETRY.map((zone) => {
          const selected = activeZone.id === zone.id;
          const pct = Math.round((zone.active / zone.capacity) * 100);
          return (
            <button
              key={zone.id}
              type="button"
              onClick={() => setActiveZone(zone)}
              className={`block w-full rounded-xl px-3 py-2 text-left transition-colors ${
                selected
                  ? 'bg-[#F4F1E8]/10 ring-1 ring-[var(--accent)]/60'
                  : 'hover:bg-[#F4F1E8]/5'
              }`}
            >
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 font-mono text-[11px] text-[#F4F1E8]">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: zone.color }}
                  />
                  {zone.label}
                </span>
                <span className="text-xs text-[#B7B3A6]">
                  {zone.active}/{zone.capacity} lifters
                </span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#F4F1E8]/10">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{ width: `${pct}%`, backgroundColor: zone.color }}
                />
              </div>
            </button>
          );
        })}
      </div>

      {/* Coach On Deck + Next Event Micro Cards */}
      <div className="mt-3 grid grid-cols-2 gap-2.5">
        {onDeckCoach && (
          <Link
            to={`/trainers/${onDeckCoach.trainer_id}`}
            className="flex items-center gap-2.5 rounded-2xl border border-[#F4F1E8]/15 bg-[#0E0F0D]/90 p-3 transition-colors hover:border-[var(--accent)]"
          >
            <img
              src={onDeckCoach.photo}
              alt={onDeckCoach.trainer_name}
              className="h-10 w-10 shrink-0 rounded-xl object-cover"
            />
            <div className="min-w-0">
              <p className="flex items-center gap-1 font-mono text-[10px] uppercase text-[var(--accent)]">
                <Activity className="h-3 w-3" />
                <span>On Deck</span>
              </p>
              <p className="truncate text-xs font-semibold text-[#F4F1E8]">
                {onDeckCoach.trainer_name}
              </p>
              <p className="truncate text-[11px] text-[#B7B3A6]">
                {onDeckShift?.floor_area}
              </p>
            </div>
          </Link>
        )}

        {nextEvent && (
          <Link
            to={`/events/${nextEvent.event_id}`}
            className="flex flex-col justify-between rounded-2xl border border-[#F4F1E8]/15 bg-[#0E0F0D]/90 p-3 transition-colors hover:border-[var(--accent)]"
          >
            <p className="flex items-center justify-between font-mono text-[10px] uppercase text-[var(--accent)]">
              <span className="inline-flex items-center gap-1">
                <Flame className="h-3 w-3" />
                Next Meet
              </span>
              <span>{seatsLeft} left</span>
            </p>
            <p className="truncate font-display text-lg uppercase text-[#F4F1E8]">
              {nextEvent.title}
            </p>
            <p className="flex items-center gap-1 text-[11px] text-[#B7B3A6]">
              <Clock className="h-3 w-3" />
              <span>
                {nextEvent.event_date} • {nextEvent.start_time}
              </span>
            </p>
          </Link>
        )}
      </div>
    </div>
  );
}
