import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarPlus, CheckCircle2, MapPin, Users } from 'lucide-react';
import { useForgeData } from '../context/ForgeContext';
import { downloadEventICS } from '../utils/export';
import { formatINR } from '../utils/formatters';
import { ROUTES } from '../utils/routes';

export default function EventDetailPage() {
  const { eventId } = useParams();
  const id = Number(eventId);
  const { events, trainers, registerForEvent } = useForgeData();

  const ev = events.find((item) => item.event_id === id);
  const coach = trainers.find((t) => t.trainer_id === ev?.trainer_id);

  const [form, setForm] = useState({ name: '', email: '', phone: '' });
  const [feedback, setFeedback] = useState(null);

  if (!ev) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <h1 className="font-display text-5xl uppercase">Event Not Found</h1>
        <Link
          to={ROUTES.EVENTS}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-6 py-3 font-mono text-xs font-bold uppercase text-[var(--accent-ink)]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Events</span>
        </Link>
      </div>
    );
  }

  const seatsLeft = Math.max(0, ev.max_people - ev.registered_count);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || form.phone.trim().length < 10) {
      setFeedback({ ok: false, message: 'Enter full name, valid email, and 10-digit phone.' });
      return;
    }
    const res = registerForEvent(ev.event_id, form);
    if (res.ok) {
      setFeedback({
        ok: true,
        message: `Spot locked for ${form.name.trim()}! Calendar invite ready.`,
      });
      setForm({ name: '', email: '', phone: '' });
    } else {
      setFeedback(res);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <Link
        to={ROUTES.EVENTS}
        className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[var(--ink-muted)] hover:text-[var(--accent)]"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>All Events</span>
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="overflow-hidden rounded-[2rem] border border-[var(--border-strong)]">
            <img src={ev.photo} alt={ev.title} className="h-80 w-full object-cover sm:h-96" />
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            <span className="rounded-full bg-[var(--accent)] px-3.5 py-1 font-mono text-xs font-bold uppercase text-[var(--accent-ink)]">
              {ev.event_date} • {ev.start_time}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 py-1 font-mono text-xs uppercase">
              <MapPin className="h-3.5 w-3.5 text-[var(--accent)]" />
              {ev.floor_area}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 py-1 font-mono text-xs uppercase">
              <Users className="h-3.5 w-3.5 text-[var(--accent)]" />
              {seatsLeft} / {ev.max_people} seats left
            </span>
          </div>

          <h1 className="mt-5 font-display text-5xl uppercase tracking-wide sm:text-6xl">
            {ev.title}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[var(--ink-muted)]">
            {ev.description}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
            {coach && (
              <Link
                to={`/trainers/${coach.trainer_id}`}
                className="flex items-center gap-3 hover:text-[var(--accent)]"
              >
                <img
                  src={coach.photo}
                  alt={coach.trainer_name}
                  className="h-12 w-12 rounded-full object-cover"
                />
                <div>
                  <p className="font-mono text-[10px] uppercase text-[var(--accent)]">
                    Host Coach
                  </p>
                  <p className="font-semibold">{coach.trainer_name}</p>
                </div>
              </Link>
            )}

            <button
              type="button"
              onClick={() => downloadEventICS(ev, coach?.trainer_name || 'Forge Coach')}
              className="ml-auto inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg)] px-4 py-2.5 font-mono text-xs uppercase tracking-wider hover:border-[var(--accent)]"
            >
              <CalendarPlus className="h-4 w-4 text-[var(--accent)]" />
              <span>Add to Calendar</span>
            </button>
          </div>
        </div>

        {/* Registration Card */}
        <div className="lg:col-span-5">
          <div className="rounded-[2rem] border border-[var(--border-strong)] bg-[var(--surface)] p-6 sm:p-8">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--accent)]">
                Reserve Seat
              </span>
              <span className="font-display text-3xl">
                {ev.fee === 0 ? 'FREE' : formatINR(ev.fee)}
              </span>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="block font-mono text-xs uppercase text-[var(--ink-muted)]">
                  Full Name
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Rohan Sharma"
                  required
                  className="mt-1.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-4 py-3 text-sm text-[var(--ink)]"
                />
              </div>

              <div>
                <label className="block font-mono text-xs uppercase text-[var(--ink-muted)]">
                  Email Address
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="athlete@example.com"
                  required
                  className="mt-1.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-4 py-3 text-sm text-[var(--ink)]"
                />
              </div>

              <div>
                <label className="block font-mono text-xs uppercase text-[var(--ink-muted)]">
                  10-Digit Phone
                </label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="98XXXXXXXX"
                  maxLength={10}
                  required
                  className="mt-1.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-4 py-3 text-sm text-[var(--ink)]"
                />
              </div>

              {feedback && (
                <div
                  className={`flex items-start gap-2 rounded-2xl border p-3.5 text-xs ${
                    feedback.ok
                      ? 'border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--accent)]'
                      : 'border-rose-400/50 bg-rose-500/10 text-rose-300'
                  }`}
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{feedback.message}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={seatsLeft === 0}
                className="w-full rounded-full bg-[var(--accent)] py-3.5 font-mono text-xs font-bold uppercase tracking-wider text-[var(--accent-ink)] disabled:opacity-40"
              >
                {seatsLeft === 0 ? 'Sold Out' : 'Confirm Seat Reservation'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
