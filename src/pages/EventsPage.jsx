import { Link } from 'react-router-dom';
import { ArrowUpRight, CalendarPlus, MapPin, Users } from 'lucide-react';
import { EmptyState, LoadingState } from '../components/StateFeedback';
import { useForgeData } from '../context/ForgeContext';
import { downloadEventICS } from '../utils/export';
import { formatINR } from '../utils/formatters';

export default function EventsPage() {
  const { events, trainers, apiLoading, refreshClubData } = useForgeData();

  const getTrainer = (id) => trainers.find((t) => t.trainer_id === id);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="border-b border-[var(--border)] pb-8">
        <span className="font-mono text-xs uppercase tracking-[0.22em] text-[var(--accent)]">
          CLINICS &amp; LIFTS // EVENTS TABLE
        </span>
        <h1 className="mt-2 font-display text-5xl uppercase tracking-wide sm:text-7xl">
          CLUB EVENTS &amp; CHALLENGES
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-[var(--ink-muted)] sm:text-base">
          Reserve seats for sanctioned lifting nights, heavy-bag conditioning clinics, and 5AM
          rowing challenges. Add any event straight to your calendar.
        </p>
      </div>

      {apiLoading && events.length === 0 ? (
        <div className="mt-10">
          <LoadingState label="Loading club events..." />
        </div>
      ) : events.length === 0 ? (
        <div className="mt-10">
          <EmptyState
            title="No Events Scheduled"
            description="No upcoming meets or conditioning clinics were returned. Check back soon or sync with the backend API."
            actionLabel="Refresh Events"
            onAction={() => refreshClubData()}
          />
        </div>
      ) : (
        <div className="mt-10 grid gap-6 md:grid-cols-2">
        {events.map((ev) => {
          const coach = getTrainer(ev.trainer_id);
          const seatsLeft = Math.max(0, ev.max_people - ev.registered_count);
          const fillPct = Math.min(100, Math.round((ev.registered_count / ev.max_people) * 100));

          return (
            <article
              key={ev.event_id}
              className="flex flex-col overflow-hidden rounded-[2rem] border border-[var(--border-strong)] bg-[var(--surface)]"
            >
              <div className="relative h-64 overflow-hidden">
                <img
                  src={ev.photo || '/images/gym-09.jpg'}
                  alt={ev.title}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0E0F0D] via-transparent to-transparent" />
                <div className="absolute left-5 top-5 flex gap-2">
                  <span className="rounded-full bg-[var(--accent)] px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-[var(--accent-ink)]">
                    {ev.event_date} • {ev.start_time}
                  </span>
                  <span className="rounded-full border border-white/20 bg-[#0E0F0D]/80 px-3 py-1 font-mono text-[10px] uppercase text-[#F4F1E8]">
                    {ev.fee === 0 ? 'FREE ENTRY' : formatINR(ev.fee)}
                  </span>
                </div>
              </div>

              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-center justify-between gap-2 font-mono text-[11px] uppercase text-[var(--ink-muted)]">
                  <span className="inline-flex items-center gap-1.5 text-[var(--accent)]">
                    <MapPin className="h-3.5 w-3.5" />
                    {ev.floor_area}
                  </span>
                  <span>Coach: {coach?.trainer_name}</span>
                </div>

                <h2 className="mt-2 font-display text-4xl uppercase tracking-wide text-[var(--ink)]">
                  {ev.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">
                  {ev.description}
                </p>

                {/* Seats Progress */}
                <div className="mt-6 rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4">
                  <div className="flex items-center justify-between font-mono text-xs">
                    <span className="inline-flex items-center gap-1.5 text-[var(--ink)]">
                      <Users className="h-3.5 w-3.5 text-[var(--accent)]" />
                      {seatsLeft} seats left
                    </span>
                    <span className="text-[var(--ink-muted)]">
                      {ev.registered_count}/{ev.max_people} booked
                    </span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--surface)]">
                    <div
                      className="h-full rounded-full bg-[var(--accent)]"
                      style={{ width: `${fillPct}%` }}
                    />
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    to={`/events/${ev.event_id}`}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-5 py-3 font-mono text-xs font-bold uppercase tracking-wider text-[var(--accent-ink)]"
                  >
                    <span>{seatsLeft === 0 ? 'Event Full' : 'Details & Register'}</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => downloadEventICS(ev, coach?.trainer_name || 'Forge Coach')}
                    className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg)] px-4 py-3 font-mono text-xs uppercase tracking-wider text-[var(--ink)] hover:border-[var(--accent)]"
                  >
                    <CalendarPlus className="h-4 w-4 text-[var(--accent)]" />
                    <span>.ICS</span>
                  </button>
                </div>
              </div>
            </article>
          );
        })}
        </div>
      )}
    </div>
  );
}
