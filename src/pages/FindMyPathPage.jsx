import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Dumbbell,
  RotateCcw,
  Sparkles,
  Utensils,
} from 'lucide-react';
import { EmptyState, LoadingState } from '../components/StateFeedback';
import { useForgeData } from '../context/ForgeContext';
import { formatINR, getDiscountedPrice } from '../utils/formatters';
import { ROUTES } from '../utils/routes';

const QUIZ_QUESTIONS = [
  {
    key: 'goal',
    label: '01 // PRIMARY OBJECTIVE',
    title: 'What are you forging over the next 90 days?',
    options: [
      { value: 'Strength', title: 'Raw Strength & Barbell PRs', hint: 'Squat, bench, deadlift focus' },
      { value: 'Hypertrophy', title: 'Muscle Growth & Symmetry', hint: 'Volume splits & tension' },
      { value: 'Fat Loss', title: 'Fat Loss & Lean Recomp', hint: 'High burn + clean deficit' },
      { value: 'Conditioning', title: 'Combat & Athletic Engine', hint: 'Heavy bag, sleds, intervals' },
      { value: 'Mobility', title: 'Core Stability & Mobility', hint: 'Pain-free movement & longevity' },
    ],
  },
  {
    key: 'level',
    label: '02 // EXPERIENCE LEVEL',
    title: 'How familiar are you with structured programming?',
    options: [
      { value: 'Beginner', title: 'Beginner (0–6 months)', hint: 'Technique-first foundations' },
      { value: 'Intermediate', title: 'Intermediate (6–24 months)', hint: 'Ready for progressive overload' },
      { value: 'Advanced', title: 'Advanced (2+ years)', hint: 'Peaking blocks & high volume' },
    ],
  },
  {
    key: 'commitment',
    label: '03 // TIME HORIZON',
    title: 'How long are you locking in for this block?',
    options: [
      { value: '1', title: '1 Month Starter', hint: 'Test the floor rhythm' },
      { value: '3', title: '3 Months Transformation', hint: 'Most popular 90-day block' },
      { value: '6', title: '6 Months Pro Track', hint: 'Bi-weekly coach audits' },
      { value: '12', title: '12 Months Black Label', hint: 'Year-round flagship commitment' },
    ],
  },
  {
    key: 'nutrition',
    label: '04 // FUEL PREFERENCE',
    title: 'Which nutrition blueprint fits your target?',
    options: [
      { value: 'surplus', title: 'Lean Mass Surplus (2850+ kcal)', hint: 'Maximum strength & size fuel' },
      { value: 'recomp', title: 'Balanced Recomp (2150–2400 kcal)', hint: 'High protein, steady energy' },
      { value: 'cut', title: 'Clean Deficit (1800 kcal)', hint: 'Lean cut without muscle loss' },
    ],
  },
];

export default function FindMyPathPage() {
  const {
    workoutPlans,
    dietPlans,
    trainers,
    membershipPlans,
    trainerSchedule,
    setSavedPath,
    apiLoading,
    refreshClubData,
  } = useForgeData();

  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState({
    goal: 'Strength',
    level: 'Intermediate',
    commitment: '3',
    nutrition: 'recomp',
  });
  const [showResult, setShowResult] = useState(false);

  const recommendation = useMemo(() => {
    const workout =
      workoutPlans.find(
        (w) => w.goal === answers.goal && w.Level === answers.level
      ) ||
      workoutPlans.find((w) => w.goal === answers.goal) ||
      workoutPlans[0];

    const trainer =
      trainers.find((t) => t.trainer_id === workout?.trainer_id) || trainers[0];

    const plan =
      membershipPlans.find((p) => String(p.months) === answers.commitment) ||
      membershipPlans[1] ||
      membershipPlans[0];

    const diet =
      answers.nutrition === 'surplus'
        ? dietPlans.find((d) => d.calories >= 2800) || dietPlans[0]
        : answers.nutrition === 'cut'
          ? dietPlans.find((d) => d.calories <= 1900) || dietPlans[2] || dietPlans[0]
          : dietPlans.find((d) => d.goal === answers.goal) || dietPlans[1] || dietPlans[0];

    const shifts = trainerSchedule.filter((s) => s.trainer_id === trainer?.trainer_id);

    return { workout, trainer, plan, diet, shifts };
  }, [answers, workoutPlans, trainers, membershipPlans, dietPlans, trainerSchedule]);

  const currentQuestion = QUIZ_QUESTIONS[stepIndex];

  const handleSelect = (value) => {
    const updated = { ...answers, [currentQuestion.key]: value };
    setAnswers(updated);
    if (stepIndex < QUIZ_QUESTIONS.length - 1) {
      setStepIndex(stepIndex + 1);
    } else {
      setShowResult(true);
      setSavedPath({
        ...updated,
        wplan_id: recommendation.workout?.wplan_id,
        trainer_id: recommendation.trainer?.trainer_id,
        plan_id: recommendation.plan?.plan_id,
        dplan_id: recommendation.diet?.dplan_id,
      });
    }
  };

  if (apiLoading && workoutPlans.length === 0 && membershipPlans.length === 0) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <LoadingState label="Loading diagnostic engine data..." />
      </div>
    );
  }

  if (workoutPlans.length === 0 && membershipPlans.length === 0) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <EmptyState
          title="Training Path Data Unavailable"
          description="No workout blocks or membership tiers are loaded yet. Connect your backend API or enable seed data in .env."
          actionLabel="Retry Loading Data"
          onAction={() => refreshClubData()}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="border-b border-[var(--border)] pb-8">
        <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-[var(--accent)]">
          <Sparkles className="h-4 w-4" />
          <span>DIAGNOSTIC ENGINE // FIND MY PATH</span>
        </span>
        <h1 className="mt-2 font-display text-5xl uppercase tracking-wide sm:text-7xl">
          BUILD YOUR TRAINING PATH
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-[var(--ink-muted)] sm:text-base">
          Answer four sharp questions to generate your complete Forge House blueprint:
          membership tier, lead coach, workout split, diet plan, and floor schedule.
        </p>
      </div>

      {/* Live Path Progress Line */}
      <div className="mt-8 grid grid-cols-4 gap-2 sm:gap-4">
        {['01. Goal', '02. Level', '03. Plan', '04. Fuel'].map((lbl, idx) => {
          const active = showResult || idx <= stepIndex;
          return (
            <div
              key={lbl}
              className={`rounded-2xl border p-3 font-mono text-[11px] uppercase transition-colors ${
                active
                  ? 'border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--accent)]'
                  : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)]'
              }`}
            >
              {lbl}
            </div>
          );
        })}
      </div>

      {!showResult ? (
        <motion.div
          key={currentQuestion.key}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="mt-8 rounded-[2rem] border border-[var(--border-strong)] bg-[var(--surface)] p-6 sm:p-10"
        >
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-[var(--accent)]">
            {currentQuestion.label}
          </p>
          <h2 className="mt-2 font-display text-4xl uppercase tracking-wide sm:text-5xl">
            {currentQuestion.title}
          </h2>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {currentQuestion.options.map((opt) => {
              const selected = answers[currentQuestion.key] === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => handleSelect(opt.value)}
                  className={`flex flex-col items-start rounded-3xl border p-5 text-left transition-all hover:border-[var(--accent)] ${
                    selected
                      ? 'border-[var(--accent)] bg-[var(--accent)]/12'
                      : 'border-[var(--border-strong)] bg-[var(--bg)]'
                  }`}
                >
                  <span className="font-display text-2xl uppercase tracking-wide text-[var(--ink)]">
                    {opt.title}
                  </span>
                  <span className="mt-1 text-xs text-[var(--ink-muted)]">{opt.hint}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-8 flex items-center justify-between border-t border-[var(--border)] pt-6">
            <button
              type="button"
              disabled={stepIndex === 0}
              onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] px-5 py-2.5 font-mono text-xs uppercase disabled:opacity-40"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Previous</span>
            </button>
            <button
              type="button"
              onClick={() =>
                stepIndex < QUIZ_QUESTIONS.length - 1
                  ? setStepIndex(stepIndex + 1)
                  : setShowResult(true)
              }
              className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-2.5 font-mono text-xs font-bold uppercase text-[var(--accent-ink)]"
            >
              <span>{stepIndex < QUIZ_QUESTIONS.length - 1 ? 'Next' : 'Reveal Path'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-8 space-y-8"
        >
          {/* Glowing Path Summary Banner */}
          <div className="rounded-[2rem] border-2 border-[var(--accent)] bg-[var(--surface)] p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-[var(--accent)]">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>CUSTOM PATH GENERATED</span>
                </span>
                <h2 className="mt-2 font-display text-4xl uppercase sm:text-5xl">
                  {answers.goal} → {recommendation.plan?.plan_name} →{' '}
                  {recommendation.trainer?.trainer_name}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowResult(false);
                  setStepIndex(0);
                }}
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg)] px-4 py-2.5 font-mono text-xs uppercase hover:border-[var(--accent)]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Retake Quiz</span>
              </button>
            </div>

            <div className="mt-8 grid gap-6 md:grid-cols-2">
              {/* Matched Trainer */}
              <div className="flex gap-4 rounded-3xl border border-[var(--border-strong)] bg-[var(--bg)] p-5">
                <img
                  src={recommendation.trainer?.photo}
                  alt={recommendation.trainer?.trainer_name}
                  className="h-24 w-24 shrink-0 rounded-2xl object-cover"
                />
                <div>
                  <p className="font-mono text-[10px] uppercase text-[var(--accent)]">
                    Matched Specialist Coach
                  </p>
                  <h3 className="mt-1 font-display text-3xl uppercase">
                    {recommendation.trainer?.trainer_name}
                  </h3>
                  <p className="text-xs text-[var(--ink-muted)]">
                    {recommendation.trainer?.specialization}
                  </p>
                  <Link
                    to={`/trainers/${recommendation.trainer?.trainer_id}`}
                    className="mt-3 inline-block font-mono text-[11px] uppercase text-[var(--accent)] hover:underline"
                  >
                    View Coach Profile →
                  </Link>
                </div>
              </div>

              {/* Matched Plan */}
              <div className="rounded-3xl border border-[var(--border-strong)] bg-[var(--bg)] p-5">
                <p className="font-mono text-[10px] uppercase text-[var(--accent)]">
                  Recommended Membership
                </p>
                <div className="mt-1 flex items-baseline justify-between">
                  <h3 className="font-display text-3xl uppercase">
                    {recommendation.plan?.plan_name}
                  </h3>
                  <span className="font-display text-3xl text-[var(--accent)]">
                    {formatINR(
                      getDiscountedPrice(
                        recommendation.plan?.price,
                        recommendation.plan?.discount
                      )
                    )}
                  </span>
                </div>
                <p className="mt-2 text-xs text-[var(--ink-muted)]">
                  {recommendation.plan?.details}
                </p>
                <Link
                  to={`${ROUTES.JOIN}?planId=${recommendation.plan?.plan_id}&goal=${encodeURIComponent(
                    answers.goal
                  )}`}
                  className="mt-4 inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-2.5 font-mono text-xs font-bold uppercase text-[var(--accent-ink)]"
                >
                  <span>Enroll With This Path</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              {/* Matched Workout */}
              <div className="rounded-3xl border border-[var(--border-strong)] bg-[var(--bg)] p-5">
                <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase text-[var(--accent)]">
                  <Dumbbell className="h-3.5 w-3.5" />
                  <span>Workout Block ({recommendation.workout?.Level})</span>
                </p>
                <h3 className="mt-1 font-display text-3xl uppercase">
                  {recommendation.workout?.title}
                </h3>
                <ul className="mt-3 space-y-1.5 text-xs text-[var(--ink-muted)]">
                  {recommendation.workout?.exercises.split(';').map((ex) => (
                    <li key={ex}>• {ex.trim()}</li>
                  ))}
                </ul>
              </div>

              {/* Matched Diet & Shifts */}
              <div className="rounded-3xl border border-[var(--border-strong)] bg-[var(--bg)] p-5">
                <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase text-[var(--accent)]">
                  <Utensils className="h-3.5 w-3.5" />
                  <span>
                    Diet Blueprint • {recommendation.diet?.calories} kcal /{' '}
                    {recommendation.diet?.protein}g protein
                  </span>
                </p>
                <h3 className="mt-1 font-display text-3xl uppercase">
                  {recommendation.diet?.plan_name}
                </h3>
                <p className="mt-2 text-xs text-[var(--ink-muted)]">
                  {recommendation.diet?.meal_guide}
                </p>
                <div className="mt-4 border-t border-[var(--border)] pt-3">
                  <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase text-[var(--accent)]">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>Coach Floor Shifts</span>
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {recommendation.shifts.map((s) => (
                      <span
                        key={s.schedule_id}
                        className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 font-mono text-[10px]"
                      >
                        {s.work_day} {s.shift_start}–{s.shift_end} ({s.floor_area})
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
