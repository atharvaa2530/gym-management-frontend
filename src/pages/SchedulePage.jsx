import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, MapPin } from 'lucide-react';
import { useForgeData } from '../context/ForgeContext';

const DAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

export default function SchedulePage() {
  const { trainerSchedule, trainers } = useForgeData();
  const [selectedArea, setSelectedArea] = useState('All');
  const [selectedTrainer, setSelectedTrainer] = useState('All');

  const floorAreas = useMemo(
    () => ['All', ...Array.from(new Set(trainerSchedule.map((s) => s.floor_area)))],
    [trainerSchedule]
  );

  const filteredShifts = useMemo(() => {
    return trainerSchedule.filter((s) => {
      const matchArea = selectedArea === 'All' || s.floor_area === selectedArea;
      const matchTrainer =
        selectedTrainer === 'All' || s.trainer_id === Number(selectedTrainer);
      return matchArea && matchTrainer;
    });
  }, [trainerSchedule, selectedArea, selectedTrainer]);

  const getTrainer = (id) => trainers.find((t) => t.trainer_id === id);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="border-b border-[var(--border)] pb-8">
        <span className="font-mono text-xs uppercase tracking-[0.22em] text-[var(--accent)]">
          LIVE FLOOR TIMETABLE // TRAINER_SCHEDULE
        </span>
        <h1 className="mt-2 font-display text-5xl uppercase tracking-wide sm:text-7xl">
          WEEKLY FLOOR SCHEDULE
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-[var(--ink-muted)] sm:text-base">
          Track which specialist coach owns each zone across Monday through Sunday. Filter by
          floor area or coach to plan your training blocks.
        </p>
      </div>

      {/* Filters */}
      <div className="mt-8 flex flex-col gap-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {floorAreas.map((area) => (
            <button
              key={area}
              type="button"
              onClick={() => setSelectedArea(area)}
              className={`rounded-full border px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-wider ${
                selectedArea === area
                  ? 'border-[var(--accent)] bg-[var(--accent)] font-bold text-[var(--accent-ink)]'
                  : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              {area}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-2 font-mono text-xs uppercase text-[var(--ink-muted)]">
          <span>Coach:</span>
          <select
            value={selectedTrainer}
            onChange={(e) => setSelectedTrainer(e.target.value)}
            className="rounded-full border border-[var(--border-strong)] bg-[var(--bg)] px-4 py-2 text-xs text-[var(--ink)]"
          >
            <option value="All">All Coaches</option>
            {trainers.map((t) => (
              <option key={t.trainer_id} value={t.trainer_id}>
                {t.trainer_name}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Weekly Grid */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {DAYS.map((day) => {
          const dayShifts = filteredShifts.filter((s) => s.work_day === day);
          return (
            <section
              key={day}
              className="flex flex-col rounded-3xl border border-[var(--border-strong)] bg-[var(--surface)] p-4"
            >
              <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
                <h2 className="font-display text-2xl uppercase tracking-wide">{day}</h2>
                <span className="font-mono text-[11px] text-[var(--accent)]">
                  {dayShifts.length}
                </span>
              </div>

              <div className="mt-4 flex-1 space-y-3">
                {dayShifts.length > 0 ? (
                  dayShifts.map((shift) => {
                    const coach = getTrainer(shift.trainer_id);
                    return (
                      <Link
                        key={shift.schedule_id}
                        to={`/trainers/${shift.trainer_id}`}
                        className="block rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-3.5 transition-colors hover:border-[var(--accent)]"
                      >
                        <div className="flex items-center gap-2.5">
                          {coach && (
                            <img
                              src={coach.photo}
                              alt={coach.trainer_name}
                              className="h-9 w-9 rounded-full object-cover"
                            />
                          )}
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-[var(--ink)]">
                              {coach?.trainer_name}
                            </p>
                            <p className="font-mono text-[11px] uppercase text-[var(--accent)]">
                              {shift.floor_area}
                            </p>
                          </div>
                        </div>

                        <div className="mt-3 flex items-center justify-between font-mono text-[10px] text-[var(--ink-muted)]">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3 w-3 text-[var(--accent)]" />
                            {shift.shift_start}–{shift.shift_end}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            Floor
                          </span>
                        </div>
                      </Link>
                    );
                  })
                ) : (
                  <p className="py-6 text-center font-mono text-[11px] uppercase text-[var(--ink-muted)]">
                    Open Floor
                  </p>
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
