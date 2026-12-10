import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, Search } from 'lucide-react';
import CircularCarousel from '../components/CircularCarousel';
import ProfileCard from '../components/ProfileCard';
import { EmptyState, LoadingState } from '../components/StateFeedback';
import { useForgeData } from '../context/ForgeContext';

const inferCategory = (coach) => {
  if (coach.category) return coach.category;
  const spec = (coach.specialization || '').toLowerCase();
  if (spec.includes('dietitian') || spec.includes('nutrition')) return 'Dietitian';
  if (spec.includes('yoga')) return 'Yoga';
  return 'Gym Trainer';
};

export default function TrainersPage() {
  const navigate = useNavigate();
  const {
    trainers,
    favourites,
    toggleFavouriteTrainer,
    theme,
    apiLoading,
    refreshClubData,
  } = useForgeData();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [ringPreset, setRingPreset] = useState('cylinder');

  const counts = useMemo(() => {
    const map = { All: trainers.length, 'Gym Trainer': 0, Dietitian: 0, Yoga: 0 };
    trainers.forEach((coach) => {
      const cat = inferCategory(coach);
      map[cat] = (map[cat] || 0) + 1;
    });
    return map;
  }, [trainers]);

  const roleOptions = [
    { value: 'All', label: `All (${counts.All})` },
    { value: 'Gym Trainer', label: `Gym Trainers (${counts['Gym Trainer']})` },
    { value: 'Dietitian', label: `Dietitians (${counts.Dietitian})` },
    { value: 'Yoga', label: `Yoga (${counts.Yoga})` },
  ];

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return trainers.filter((t) => {
      const cat = inferCategory(t);
      const matchRole = roleFilter === 'All' || cat === roleFilter;
      const matchQuery =
        !query ||
        t.trainer_name.toLowerCase().includes(query) ||
        t.specialization.toLowerCase().includes(query) ||
        cat.toLowerCase().includes(query) ||
        (t.bio || '').toLowerCase().includes(query);
      return matchRole && matchQuery;
    });
  }, [trainers, search, roleFilter]);

  const ringSource = filtered.length >= 3 ? filtered : trainers;
  const ringItems = useMemo(
    () =>
      ringSource.map((coach) => ({
        id: coach.trainer_id,
        src: coach.photo,
        alt: coach.trainer_name,
        title: coach.trainer_name,
        subtitle: `${inferCategory(coach)} // ${coach.specialization}`,
      })),
    [ringSource]
  );

  const ringFadeColor = theme === 'light' ? '#e8e3d5' : '#161814';

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Compact Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border)] pb-6 lg:flex-row lg:items-end">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.22em] text-[var(--accent)]">
            COACHING ROSTER // {counts['Gym Trainer']} TRAINERS • {counts.Dietitian} DIETITIANS •{' '}
            {counts.Yoga} YOGA
          </span>
          <h1 className="mt-1.5 font-display text-4xl uppercase tracking-wide sm:text-6xl">
            MEET YOUR COACHES
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[var(--ink-muted)] sm:text-base">
            Filter strength coaches, clinical &amp; sports dietitians, and yoga instruction. Spin
            the 3D ring or hover any holographic card to inspect coach dossiers.
          </p>
        </div>
      </div>

      {/* 3D Interactive Coaching Ring (CircularCarousel) */}
      {trainers.length > 0 && (
        <section className="mt-6 overflow-hidden rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-3.5">
            <div className="flex items-center gap-2.5">
              <span className="h-2 w-2 rounded-full bg-[var(--accent)]" aria-hidden="true" />
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--accent)]">
                3D SPECIALIST RING // DRAG TO ROTATE
              </span>
            </div>

            <div
              className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--bg)] p-1"
              role="group"
              aria-label="3D ring layout preset"
            >
              {['cylinder', 'orbit', 'wheel'].map((presetName) => (
                <button
                  key={presetName}
                  type="button"
                  onClick={() => setRingPreset(presetName)}
                  className={`rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-wider transition ${
                    ringPreset === presetName
                      ? 'bg-[var(--accent)] font-bold text-[var(--accent-ink)]'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {presetName}
                </button>
              ))}
            </div>
          </div>

          <div className="relative mt-2 h-[310px] w-full sm:h-[380px] lg:h-[430px]">
            <CircularCarousel
              items={ringItems}
              preset={ringPreset}
              intro="rise"
              cardWidth={195}
              aspectRatio={0.82}
              gap={22}
              speed={11}
              fadeColor={ringFadeColor}
              captions
              onItemClick={(item) => {
                if (item?.id) navigate(`/trainers/${item.id}`);
              }}
            />
          </div>
        </section>
      )}

      {/* Search & Role Discipline Filter Bar */}
      <div className="mt-8 flex flex-col gap-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 lg:max-w-md">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]"
            aria-hidden="true"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search coach, dietitian, yoga or skill..."
            className="w-full rounded-full border border-[var(--border-strong)] bg-[var(--bg)] py-2.5 pl-11 pr-4 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)]"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {roleOptions.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setRoleFilter(opt.value)}
              className={`rounded-full border px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-colors ${
                roleFilter === opt.value
                  ? 'border-[var(--accent)] bg-[var(--accent)] font-bold text-[var(--accent-ink)]'
                  : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Holographic ProfileCards Grid */}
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
                : 'No coaches matched your search or category filter.'
            }
            actionLabel={trainers.length === 0 ? 'Retry Sync' : 'Clear Filters'}
            onAction={() => {
              if (trainers.length === 0) refreshClubData();
              else {
                setSearch('');
                setRoleFilter('All');
              }
            }}
          />
        </div>
      ) : (
        <div className="mt-8 grid justify-items-center gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((coach) => {
            const category = inferCategory(coach);
            const isFav = favourites.trainers.includes(coach.trainer_id);
            const dotColor =
              category === 'Dietitian'
                ? '#38bdf8'
                : category === 'Yoga'
                  ? '#c084fc'
                  : '#d4ff3f';

            const badgeStyle =
              category === 'Dietitian'
                ? 'border-sky-400/50 bg-black/75 text-sky-300'
                : category === 'Yoga'
                  ? 'border-purple-400/50 bg-black/75 text-purple-300'
                  : 'border-[var(--accent)]/60 bg-black/75 text-[var(--accent)]';

            return (
              <div key={coach.trainer_id} className="flex w-full justify-center">
                <ProfileCard
                  avatarUrl={coach.photo}
                  miniAvatarUrl={coach.photo}
                  name={coach.trainer_name}
                  title={coach.specialization}
                  handle={
                    coach.handle ||
                    coach.trainer_name.toLowerCase().replace(/[^a-z0-9]+/g, '.')
                  }
                  status={`${category} • ${coach.experience_years} Yrs Exp`}
                  statusColor={dotColor}
                  contactText="Dossier"
                  holo={0.65}
                  glare={0.45}
                  tiltStrength={10}
                  parallax={8}
                  radius={20}
                  theme={theme === 'light' ? 'light' : 'dark'}
                  onContactClick={() => navigate(`/trainers/${coach.trainer_id}`)}
                  topSlot={
                    <>
                      <span
                        className={`rounded-full border px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest backdrop-blur ${badgeStyle}`}
                      >
                        {category}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFavouriteTrainer(coach.trainer_id);
                        }}
                        aria-label={
                          isFav
                            ? `Remove ${coach.trainer_name} from favourites`
                            : `Save ${coach.trainer_name} to favourites`
                        }
                        className={`inline-flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur transition ${
                          isFav
                            ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                            : 'border-white/25 bg-black/70 text-white hover:border-[var(--accent)] hover:text-[var(--accent)]'
                        }`}
                      >
                        <Heart className="h-4 w-4" fill={isFav ? 'currentColor' : 'none'} />
                      </button>
                    </>
                  }
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
