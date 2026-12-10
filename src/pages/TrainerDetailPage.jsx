import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Calendar, Dumbbell, Heart, Utensils } from 'lucide-react';
import { useForgeData } from '../context/ForgeContext';
import { ROUTES } from '../utils/routes';

export default function TrainerDetailPage() {
  const { trainerId } = useParams();
  const id = Number(trainerId);
  const {
    trainers,
    trainerSchedule,
    workoutPlans,
    dietPlans,
    events,
    favourites,
    toggleFavouriteTrainer,
  } = useForgeData();

  const coach = trainers.find((t) => t.trainer_id === id);

  if (!coach) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <h1 className="font-display text-5xl uppercase">Coach Not Found</h1>
        <Link
          to={ROUTES.TRAINERS}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-6 py-3 font-mono text-xs font-bold uppercase text-[var(--accent-ink)]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Trainers</span>
        </Link>
      </div>
    );
  }

  const shifts = trainerSchedule.filter((s) => s.trainer_id === id);
  const coachWorkouts = workoutPlans.filter((w) => w.trainer_id === id);
  const coachDiets = dietPlans.filter((d) => d.trainer_id === id);
  const coachEvents = events.filter((e) => e.trainer_id === id);
  const isFav = favourites.trainers.includes(coach.trainer_id);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <Link
        to={ROUTES.TRAINERS}
        className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[var(--ink-muted)] hover:text-[var(--accent)]"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to All Coaches</span>
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="overflow-hidden rounded-[2rem] border border-[var(--border-strong)] bg-[var(--surface)]">
            <img
              src={coach.photo}
              alt={coach.trainer_name}
              className="aspect-[4/4.5] w-full object-cover object-[center_20%]"
            />
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="rounded-full bg-[var(--accent)] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-widest text-[var(--accent-ink)]">
              {coach.specialization}
            </span>
            <button
              type="button"
              onClick={() => toggleFavouriteTrainer(coach.trainer_id)}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 font-mono text-xs uppercase tracking-wider ${
                isFav
                  ? 'border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--accent)]'
                  : 'border-[var(--border-strong)] text-[var(--ink-muted)]'
              }`}
            >
              <Heart className="h-4 w-4" fill={isFav ? 'currentColor' : 'none'} />
              <span>{isFav ? 'Favourited' : 'Save Coach'}</span>
            </button>
          </div>

          <h1 className="mt-4 font-display text-5xl uppercase tracking-wide sm:text-7xl">
            {coach.trainer_name}
          </h1>
          <p className="mt-2 font-mono text-xs uppercase tracking-wider text-[var(--ink-muted)]">
            Active Since {coach.hire_date} • {coach.experience_years} Years Experience •{' '}
            {coach.email_id}
          </p>
          <p className="mt-5 text-base leading-relaxed text-[var(--ink)]/90">{coach.bio}</p>

          <div className="mt-6 flex flex-wrap gap-2">
            {(coach.certifications || []).map((cert) => (
              <span
                key={cert}
                className="rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 py-1.5 font-mono text-xs uppercase text-[var(--ink)]"
              >
                {cert}
              </span>
            ))}
          </div>

          {/* Floor Schedule */}
          <div className="mt-8 rounded-3xl border border-[var(--border-strong)] bg-[var(--surface)] p-6">
            <h2 className="flex items-center gap-2 font-display text-2xl uppercase tracking-wide">
              <Calendar className="h-5 w-5 text-[var(--accent)]" />
              <span>Weekly Floor Shifts</span>
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {shifts.map((shift) => (
                <div
                  key={shift.schedule_id}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4"
                >
                  <p className="font-mono text-xs font-bold uppercase text-[var(--accent)]">
                    {shift.work_day}
                  </p>
                  <p className="mt-1 text-sm font-medium text-[var(--ink)]">
                    {shift.shift_start} – {shift.shift_end}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-[var(--ink-muted)]">
                    Zone: {shift.floor_area}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to={`${ROUTES.JOIN}?trainerId=${coach.trainer_id}`}
              className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-6 py-3.5 font-mono text-xs font-bold uppercase tracking-wider text-[var(--accent-ink)]"
            >
              <span>Train With {coach.trainer_name.split(' ')[0]}</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link
              to={ROUTES.SCHEDULE}
              className="rounded-full border border-[var(--border-strong)] px-6 py-3.5 font-mono text-xs uppercase tracking-wider text-[var(--ink)]"
            >
              Full Club Schedule
            </Link>
          </div>
        </div>
      </div>

      {/* Authored Programs & Hosted Events */}
      <div className="mt-14 grid gap-8 lg:grid-cols-2">
        <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <h2 className="flex items-center gap-2 font-display text-3xl uppercase">
            <Dumbbell className="h-5 w-5 text-[var(--accent)]" />
            <span>Authored Workout &amp; Diet Plans</span>
          </h2>
          <div className="mt-4 space-y-3">
            {coachWorkouts.map((w) => (
              <div
                key={w.wplan_id}
                className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] uppercase text-[var(--accent)]">
                    {w.goal} • {w.Level}
                  </span>
                  <span className="font-mono text-[11px] text-[var(--ink-muted)]">
                    {w.days_per_week} days/wk
                  </span>
                </div>
                <p className="mt-1 font-display text-2xl">{w.title}</p>
              </div>
            ))}
            {coachDiets.map((d) => (
              <div
                key={d.dplan_id}
                className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4"
              >
                <div className="flex items-center gap-2 font-mono text-[11px] uppercase text-[var(--accent)]">
                  <Utensils className="h-3.5 w-3.5" />
                  <span>Diet Blueprint • {d.calories} kcal / {d.protein}g protein</span>
                </div>
                <p className="mt-1 font-display text-2xl">{d.plan_name}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <h2 className="font-display text-3xl uppercase">Hosted Club Events</h2>
          <div className="mt-4 space-y-3">
            {coachEvents.length > 0 ? (
              coachEvents.map((ev) => (
                <Link
                  key={ev.event_id}
                  to={`/events/${ev.event_id}`}
                  className="flex items-center justify-between rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4 hover:border-[var(--accent)]"
                >
                  <div>
                    <p className="font-mono text-[11px] uppercase text-[var(--accent)]">
                      {ev.event_date} • {ev.floor_area}
                    </p>
                    <p className="mt-1 font-display text-2xl">{ev.title}</p>
                  </div>
                  <ArrowUpRight className="h-5 w-5 text-[var(--accent)]" />
                </Link>
              ))
            ) : (
              <p className="text-sm text-[var(--ink-muted)]">
                Private coaching sessions active weekly. Check Events page for club clinics.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
