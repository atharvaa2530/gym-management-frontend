import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Heart, Search } from 'lucide-react';
import { EmptyState, LoadingState } from '../components/StateFeedback';
import { useForgeData } from '../context/ForgeContext';

export default function TrainersPage() {
  const { trainers, favourites, toggleFavouriteTrainer, apiLoading, refreshClubData } =
    useForgeData();
  const [search, setSearch] = useState('');
  const [specialty, setSpecialty] = useState('All');

  const specialtyOptions = [
    'All',
    'Powerlifting',
    'Hypertrophy',
    'Combat',
    'Endurance',
    'Bodybuilding',
    'Olympic',
    'Dietitian',
  ];

  const filtered = useMemo(() => {
    return trainers.filter((t) => {
      const matchSpec =
        specialty === 'All' ||
        t.specialization.toLowerCase().includes(specialty.toLowerCase());
      const matchQuery =
        !search.trim() ||
        t.trainer_name.toLowerCase().includes(search.toLowerCase()) ||
        t.specialization.toLowerCase().includes(search.toLowerCase()) ||
        t.bio.toLowerCase().includes(search.toLowerCase());
      return matchSpec && matchQuery;
    });
  }, [trainers, search, specialty]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="border-b border-[var(--border)] pb-8">
        <span className="font-mono text-xs uppercase tracking-[0.22em] text-[var(--accent)]">
          COACHING ROSTER // TRAINERS TABLE
        </span>
        <h1 className="mt-2 font-display text-5xl uppercase tracking-wide sm:text-7xl">
          MEET YOUR COACHES
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-[var(--ink-muted)] sm:text-base">
          Search specialists by discipline, favourite your preferred coaches, and open any
          profile to see their authored programs and weekly floor shifts.
        </p>
      </div>

      {/* Search & Specialization Filters */}
      <div className="mt-8 flex flex-col gap-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]"
            aria-hidden="true"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search coach name or specialty..."
            className="w-full rounded-full border border-[var(--border-strong)] bg-[var(--bg)] py-2.5 pl-11 pr-4 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)]"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {specialtyOptions.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => setSpecialty(opt)}
              className={`rounded-full border px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-colors ${
                specialty === opt
                  ? 'border-[var(--accent)] bg-[var(--accent)] font-bold text-[var(--accent-ink)]'
                  : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>

      {/* Trainers Grid */}
      {apiLoading && trainers.length === 0 ? (
        <div className="mt-8">
          <LoadingState label="Loading coaching roster..." />
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            title="No Coaches Found"
            description={
              trainers.length === 0
                ? 'No coaches are currently loaded. Connect your backend API or enable seed data.'
                : 'No coaches matched your search or specialty filter.'
            }
            actionLabel={trainers.length === 0 ? 'Retry Sync' : 'Clear Filters'}
            onAction={() => {
              if (trainers.length === 0) refreshClubData();
              else {
                setSearch('');
                setSpecialty('All');
              }
            }}
          />
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((coach) => {
          const isFav = favourites.trainers.includes(coach.trainer_id);
          return (
            <article
              key={coach.trainer_id}
              className="group flex flex-col overflow-hidden rounded-3xl border border-[var(--border-strong)] bg-[var(--surface)] transition-colors hover:border-[var(--accent)]"
            >
              <div className="relative aspect-[4/4.2] overflow-hidden">
                <img
                  src={coach.photo}
                  alt={coach.trainer_name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0E0F0D] via-transparent to-transparent" />
                <button
                  type="button"
                  onClick={() => toggleFavouriteTrainer(coach.trainer_id)}
                  aria-label={isFav ? 'Remove favourite trainer' : 'Favourite trainer'}
                  className={`absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full border backdrop-blur ${
                    isFav
                      ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                      : 'border-white/20 bg-[#0E0F0D]/75 text-[#F4F1E8]'
                  }`}
                >
                  <Heart className="h-4 w-4" fill={isFav ? 'currentColor' : 'none'} />
                </button>
                <div className="absolute bottom-4 left-4 right-4">
                  <span className="rounded-full bg-[var(--accent)] px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-[var(--accent-ink)]">
                    {coach.experience_years} YRS EXP
                  </span>
                </div>
              </div>

              <div className="flex flex-1 flex-col p-6">
                <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent)]">
                  {coach.specialization}
                </p>
                <h2 className="mt-1 font-display text-3xl uppercase tracking-wide text-[var(--ink)]">
                  {coach.trainer_name}
                </h2>
                <p className="mt-2 text-sm text-[var(--ink-muted)]">{coach.bio}</p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {(coach.certifications || []).map((cert) => (
                    <span
                      key={cert}
                      className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-0.5 font-mono text-[10px] uppercase text-[var(--ink-muted)]"
                    >
                      {cert}
                    </span>
                  ))}
                </div>

                <div className="mt-auto pt-6">
                  <Link
                    to={`/trainers/${coach.trainer_id}`}
                    className="inline-flex w-full items-center justify-between rounded-full border border-[var(--border-strong)] bg-[var(--bg)] px-5 py-3 font-mono text-xs uppercase tracking-wider text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    <span>Open Coach Dossier</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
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
