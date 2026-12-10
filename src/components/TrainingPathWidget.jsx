import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, Calendar, Dumbbell, Sparkles, Target, UserCheck } from 'lucide-react';
import { useForgeData } from '../context/ForgeContext';
import { ROUTES } from '../utils/routes';
import { EmptyState, LoadingState } from './StateFeedback';

const GOAL_OPTIONS = [
  { id: 'Strength', label: 'Raw Strength', code: 'STR-01', planId: 2 },
  { id: 'Hypertrophy', label: 'Muscle & Hypertrophy', code: 'HYP-02', planId: 2 },
  { id: 'Fat Loss', label: 'Fat Loss & Recomp', code: 'CUT-03', planId: 3 },
  { id: 'Conditioning', label: 'Combat & Engine', code: 'ENG-04', planId: 2 },
  { id: 'Mobility', label: 'Mobility & Core', code: 'MOB-05', planId: 1 },
];

export default function TrainingPathWidget({ compact = false }) {
  const {
    workoutPlans,
    trainers,
    trainerSchedule,
    membershipPlans,
    setSavedPath,
    apiLoading,
    refreshClubData,
  } = useForgeData();
  const [selectedGoal, setSelectedGoal] = useState(GOAL_OPTIONS[0].id);

  if (apiLoading && workoutPlans.length === 0) {
    return <LoadingState label="Loading Training Path Engine..." />;
  }

  if (workoutPlans.length === 0 && trainers.length === 0) {
    return (
      <EmptyState
        title="Training Path Unavailable"
        description="No workout blocks or coaches are loaded yet. Connect your backend API or enable seed data in .env."
        actionLabel="Retry Sync"
        onAction={() => refreshClubData()}
      />
    );
  }

  const goalMeta = GOAL_OPTIONS.find((g) => g.id === selectedGoal) || GOAL_OPTIONS[0];
  const matchedWorkout =
    workoutPlans.find((w) => w.goal === selectedGoal) || workoutPlans[0];
  const matchedTrainer =
    trainers.find((t) => t.trainer_id === matchedWorkout?.trainer_id) || trainers[0];
  const matchedShift =
    trainerSchedule.find((s) => s.trainer_id === matchedTrainer?.trainer_id) ||
    trainerSchedule[0];
  const matchedMembership =
    membershipPlans.find((p) => p.plan_id === goalMeta.planId) ||
    membershipPlans[1] ||
    membershipPlans[0];

  const nodes = [
    {
      step: '01',
      label: 'Goal',
      title: goalMeta.label,
      detail: `${goalMeta.code} // ${matchedWorkout?.Level || 'All Levels'}`,
      icon: Target,
    },
    {
      step: '02',
      label: 'Plan',
      title: matchedWorkout?.title || 'Custom Training Block',
      detail: `${matchedMembership?.plan_name || 'Membership Tier'} • ${matchedWorkout?.days_per_week || 4}d/wk`,
      icon: Dumbbell,
    },
    {
      step: '03',
      label: 'Trainer',
      title: matchedTrainer?.trainer_name || 'Coach Assigned On Floor',
      detail: matchedTrainer?.specialization || 'Specialist Coaching',
      icon: UserCheck,
    },
    {
      step: '04',
      label: 'Schedule',
      title: matchedShift ? `${matchedShift.work_day} ${matchedShift.shift_start}` : 'Flexible Floor Hours',
      detail: matchedShift
        ? `${matchedShift.floor_area} (${matchedShift.shift_start}–${matchedShift.shift_end})`
        : '05:00 – 23:00 Daily',
      icon: Calendar,
    },
  ];

  const handleLockPath = () => {
    setSavedPath({
      goal: selectedGoal,
      wplan_id: matchedWorkout?.wplan_id,
      trainer_id: matchedTrainer?.trainer_id,
      plan_id: matchedMembership?.plan_id,
      schedule_id: matchedShift?.schedule_id,
      saved_at: new Date().toISOString(),
    });
  };

  return (
    <div className="relative overflow-hidden rounded-[2rem] border border-[var(--border-strong)] bg-[var(--surface)] p-6 sm:p-10">
      <div
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[var(--accent)]/12 blur-[110px]"
        aria-hidden="true"
      />

      <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg)] px-3.5 py-1 font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--accent)]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Signature Route // Your Training Path</span>
          </span>
          <h2 className="mt-4 font-display text-4xl uppercase tracking-wide text-[var(--ink)] sm:text-5xl">
            GOAL <span className="text-[var(--accent)]">→</span> PLAN{' '}
            <span className="text-[var(--accent)]">→</span> TRAINER{' '}
            <span className="text-[var(--accent)]">→</span> SCHEDULE
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-[var(--ink-muted)] sm:text-base">
            Pick your primary training objective below. Watch the Forge House route line connect
            your exact program, specialist coach, and weekly floor zone.
          </p>
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Choose training goal">
          {GOAL_OPTIONS.map((goal) => {
            const active = selectedGoal === goal.id;
            return (
              <button
                key={goal.id}
                type="button"
                onClick={() => setSelectedGoal(goal.id)}
                className={`rounded-full border px-4 py-2 font-mono text-xs uppercase tracking-wider transition-all ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent)] font-bold text-[var(--accent-ink)] route-line-glow'
                    : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink-muted)] hover:border-[var(--accent)]/60 hover:text-[var(--ink)]'
                }`}
              >
                {goal.id}
              </button>
            );
          })}
        </div>
      </div>

      {/* Animated Glowing Route Line & 4 Nodes */}
      <div className="relative mt-10">
        <div
          className="pointer-events-none absolute left-8 right-8 top-9 hidden h-[2px] bg-[var(--border)] lg:block"
          aria-hidden="true"
        >
          <motion.div
            key={selectedGoal}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.65, ease: 'easeOut' }}
            style={{ transformOrigin: 'left' }}
            className="h-full w-full bg-gradient-to-r from-[var(--accent)] via-[var(--accent)] to-[var(--ink)] route-line-glow"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {nodes.map((node, index) => {
            const Icon = node.icon;
            return (
              <motion.div
                key={`${selectedGoal}-${node.step}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: index * 0.08 }}
                className="relative rounded-2xl border border-[var(--border-strong)] bg-[var(--bg)] p-5 transition-colors hover:border-[var(--accent)]/60"
              >
                <div className="flex items-center justify-between">
                  <span className="relative z-10 inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--accent)] bg-[var(--surface)] text-[var(--accent)] route-line-glow">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--ink-muted)]">
                    {node.step} // {node.label}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-2xl uppercase tracking-wide text-[var(--ink)]">
                  {node.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-muted)]">
                  {node.detail}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>

      {!compact && (
        <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-[var(--border)] bg-[var(--bg)]/80 p-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3.5">
            <img
              src={matchedTrainer?.photo}
              alt={matchedTrainer?.trainer_name}
              className="h-12 w-12 rounded-xl object-cover border border-[var(--border-strong)]"
            />
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent)]">
                Recommended Match Ready
              </p>
              <p className="text-sm font-medium text-[var(--ink)]">
                {matchedWorkout?.title} with {matchedTrainer?.trainer_name}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              to={`/trainers/${matchedTrainer?.trainer_id}`}
              onClick={handleLockPath}
              className="rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-2.5 font-mono text-xs uppercase tracking-wider text-[var(--ink)] transition-colors hover:border-[var(--accent)]"
            >
              Inspect Coach
            </Link>
            <Link
              to={ROUTES.FIND_MY_PATH}
              onClick={handleLockPath}
              className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-[var(--accent-ink)] transition-transform hover:scale-[1.02]"
            >
              <span>Full Path Quiz</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
