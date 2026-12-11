import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowUpRight,
  Calculator,
  ChefHat,
  ChevronDown,
  ChevronUp,
  Clock,
  Dumbbell,
  Expand,
  Flame,
  Heart,
  Search,
  Utensils,
  X,
} from 'lucide-react';
import BarbellPlateLoader from '../components/BarbellPlateLoader';
import FlexCarousel from '../components/FlexCarousel';
import { LoadingState } from '../components/StateFeedback';
import { useForgeData } from '../context/ForgeContext';
import { NUTRITION_VISUAL_GUIDES } from '../data';
import { ROUTES } from '../utils/routes';

const LENS_PRESETS = [
  { id: 'liquid', label: 'Liquid' },
  { id: 'ribbon', label: 'Ribbon' },
  { id: 'vortex', label: 'Vortex' },
  { id: 'arch', label: 'Arch' },
];

export default function ProgramsPage() {
  const {
    workoutPlans,
    dietPlans,
    trainers,
    favourites,
    toggleFavouriteProgram,
    apiLoading,
  } = useForgeData();

  const shouldReduceMotion = useReducedMotion();
  const [activeTab, setActiveTab] = useState('workouts');
  const [goalFilter, setGoalFilter] = useState('All');
  const [levelFilter, setLevelFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  const [chartLightbox, setChartLightbox] = useState(null);
  const [activeDietIdx, setActiveDietIdx] = useState(0);
  const [lensPreset, setLensPreset] = useState('liquid');
  const [selectedDietRecipe, setSelectedDietRecipe] = useState(null);

  // Visitor BMI & Calorie Calculator state
  const [weightKg, setWeightKg] = useState(74);
  const [heightCm, setHeightCm] = useState(176);
  const [age, setAge] = useState(26);
  const [activityMult, setActivityMult] = useState(1.55);

  const bmi = useMemo(() => {
    const h = Number(heightCm) / 100;
    if (!h) return 0;
    return (Number(weightKg) / (h * h)).toFixed(1);
  }, [weightKg, heightCm]);

  const dailyCalories = useMemo(() => {
    const bmr = 10 * Number(weightKg) + 6.25 * Number(heightCm) - 5 * Number(age) + 5;
    return Math.round(bmr * Number(activityMult));
  }, [weightKg, heightCm, age, activityMult]);

  const goals = ['All', 'Strength', 'Hypertrophy', 'Fat Loss', 'Conditioning', 'Mobility'];
  const levels = ['All', 'Beginner', 'Intermediate', 'Advanced'];

  const filteredWorkouts = useMemo(() => {
    return workoutPlans.filter((w) => {
      const matchGoal = goalFilter === 'All' || w.goal === goalFilter;
      const matchLevel = levelFilter === 'All' || w.Level === levelFilter;
      const matchQuery =
        !query.trim() ||
        w.title.toLowerCase().includes(query.toLowerCase()) ||
        w.exercises.toLowerCase().includes(query.toLowerCase());
      return matchGoal && matchLevel && matchQuery;
    });
  }, [workoutPlans, goalFilter, levelFilter, query]);

  const filteredDiets = useMemo(() => {
    return dietPlans.filter((d) => {
      const matchGoal = goalFilter === 'All' || d.goal === goalFilter;
      const matchQuery =
        !query.trim() ||
        d.plan_name.toLowerCase().includes(query.toLowerCase()) ||
        (d.short_description || '').toLowerCase().includes(query.toLowerCase()) ||
        d.meal_guide.toLowerCase().includes(query.toLowerCase());
      return matchGoal && matchQuery;
    });
  }, [dietPlans, goalFilter, query]);

  const safeDietIdx =
    filteredDiets.length > 0 ? Math.min(activeDietIdx, filteredDiets.length - 1) : 0;
  const leadDiet = filteredDiets[safeDietIdx] || null;

  const dietCarouselItems = useMemo(
    () =>
      filteredDiets.map((diet) => ({
        id: diet.dplan_id,
        src: diet.photo || '/images/diets/mediterranean-chicken-bowl.jpg',
        alt: diet.plan_name,
        title: diet.plan_name,
        subtitle: `${diet.goal} • ${diet.calories} kcal • ${diet.protein}g protein`,
        diet,
      })),
    [filteredDiets]
  );

  useEffect(() => {
    setActiveDietIdx(0);
  }, [goalFilter, query]);

  useEffect(() => {
    if (!selectedDietRecipe && !chartLightbox) return;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setSelectedDietRecipe(null);
        setChartLightbox(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedDietRecipe, chartLightbox]);

  const getTrainer = (trainerId) =>
    trainers.find((t) => t.trainer_id === trainerId);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-6 border-b border-[var(--border)] pb-8 lg:flex-row lg:items-end">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.22em] text-[var(--accent)]">
            GYM_MANAGEMENT_SYSTEM // WORKOUT_PLANS &amp; DIETPLANS
          </span>
          <h1 className="mt-2 font-display text-5xl uppercase tracking-wide sm:text-7xl">
            PROGRAMS &amp; NUTRITION
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-[var(--ink-muted)] sm:text-base">
            Filter coach-authored workout blocks by goal and level, inspect daily calorie &amp;
            protein blueprints, and bookmark your favourites.
          </p>
        </div>

        <div className="inline-flex rounded-full border border-[var(--border-strong)] bg-[var(--surface)] p-1">
          <button
            type="button"
            onClick={() => setActiveTab('workouts')}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-mono text-xs uppercase tracking-wider transition-colors ${
              activeTab === 'workouts'
                ? 'bg-[var(--accent)] font-bold text-[var(--accent-ink)]'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
            }`}
          >
            <Dumbbell className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Workouts ({workoutPlans.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('diets')}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-mono text-xs uppercase tracking-wider transition-colors ${
              activeTab === 'diets'
                ? 'bg-[var(--accent)] font-bold text-[var(--accent-ink)]'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
            }`}
          >
            <Utensils className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Diet Plans ({dietPlans.length})</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="mt-8 flex flex-col gap-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                activeTab === 'workouts'
                  ? 'Search workouts or exercises...'
                  : 'Search diet plans or meals...'
              }
              className="w-full rounded-full border border-[var(--border-strong)] bg-[var(--bg)] py-2.5 pl-11 pr-4 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)]"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {goals.map((goal) => (
              <button
                key={goal}
                type="button"
                onClick={() => setGoalFilter(goal)}
                className={`rounded-full border px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-colors ${
                  goalFilter === goal
                    ? 'border-[var(--accent)] bg-[var(--accent)] font-bold text-[var(--accent-ink)]'
                    : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                {goal}
              </button>
            ))}
          </div>
        </div>

        {activeTab === 'workouts' && (
          <div className="flex flex-wrap items-center gap-2 border-t border-[var(--border)] pt-4">
            <span className="font-mono text-[11px] uppercase tracking-widest text-[var(--ink-muted)] mr-2">
              Level:
            </span>
            {levels.map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setLevelFilter(lvl)}
                className={`rounded-full border px-3.5 py-1 font-mono text-[11px] uppercase tracking-wider ${
                  levelFilter === lvl
                    ? 'border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--accent)]'
                    : 'border-[var(--border)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Cards Grid */}
      {apiLoading && workoutPlans.length === 0 && dietPlans.length === 0 ? (
        <div className="mt-8">
          <LoadingState label="Loading workout & nutrition programs..." />
        </div>
      ) : activeTab === 'workouts' ? (
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredWorkouts.map((plan) => {
            const coach = getTrainer(plan.trainer_id);
            const isFav = favourites.programs.includes(plan.wplan_id);
            const isExpanded = expandedId === plan.wplan_id;
            const exerciseList = plan.exercises.split(';').map((s) => s.trim());

            return (
              <article
                key={plan.wplan_id}
                className="flex flex-col overflow-hidden rounded-3xl border border-[var(--border-strong)] bg-[var(--surface)] transition-colors hover:border-[var(--accent)]/60"
              >
                <div className="relative h-52 overflow-hidden">
                  <img
                    src={plan.photo || '/images/gym-17.jpeg'}
                    alt={plan.title}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0E0F0D] via-transparent to-transparent" />
                  <div className="absolute left-4 top-4 flex gap-2">
                    <span className="rounded-full bg-[var(--accent)] px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-[var(--accent-ink)]">
                      {plan.goal}
                    </span>
                    <span className="rounded-full border border-white/20 bg-[#0E0F0D]/80 px-3 py-1 font-mono text-[10px] uppercase text-[#F4F1E8]">
                      {plan.Level}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleFavouriteProgram(plan.wplan_id)}
                    aria-label={isFav ? 'Remove program from favourites' : 'Save program to favourites'}
                    className={`absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur ${
                      isFav
                        ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                        : 'border-white/20 bg-[#0E0F0D]/75 text-[#F4F1E8]'
                    }`}
                  >
                    <Heart className="h-4 w-4" fill={isFav ? 'currentColor' : 'none'} />
                  </button>
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-center justify-between font-mono text-[11px] uppercase text-[var(--ink-muted)]">
                    <span>{plan.duration_weeks} Weeks</span>
                    <span>{plan.days_per_week} Days / Week</span>
                  </div>
                  <h2 className="mt-2 font-display text-3xl uppercase tracking-wide text-[var(--ink)]">
                    {plan.title}
                  </h2>

                  {coach && (
                    <Link
                      to={`/trainers/${coach.trainer_id}`}
                      className="mt-3 inline-flex items-center gap-2 text-xs text-[var(--ink-muted)] hover:text-[var(--accent)]"
                    >
                      <img
                        src={coach.photo}
                        alt={coach.trainer_name}
                        className="h-6 w-6 rounded-full object-cover"
                      />
                      <span>Led by {coach.trainer_name}</span>
                    </Link>
                  )}

                  <div className="mt-5 border-t border-[var(--border)] pt-4">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedId(isExpanded ? null : plan.wplan_id)
                      }
                      className="flex w-full items-center justify-between font-mono text-xs uppercase tracking-wider text-[var(--accent)]"
                    >
                      <span>{isExpanded ? 'Hide Exercises' : `View ${exerciseList.length} Key Lifts`}</span>
                      {isExpanded ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </button>

                    {isExpanded && (
                      <ul className="mt-3 space-y-1.5 text-xs text-[var(--ink)]/90">
                        {exerciseList.map((ex) => (
                          <li key={ex} className="rounded-lg bg-[var(--bg)] px-3 py-2">
                            {ex}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="mt-auto pt-5">
                    <Link
                      to={`${ROUTES.JOIN}?goal=${encodeURIComponent(plan.goal)}`}
                      className="inline-flex w-full items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg)] py-2.5 font-mono text-xs uppercase tracking-wider text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    >
                      Start This Block
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
          {filteredWorkouts.length === 0 && (
            <div className="col-span-full rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-12 text-center text-sm text-[var(--ink-muted)]">
              No workout plans match those filters. Try resetting goal or level.
            </div>
          )}
        </div>
      ) : (
        <div className="mt-8 space-y-10">
          {filteredDiets.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[var(--border-strong)] bg-[var(--surface)] p-12 text-center">
              <p className="font-display text-3xl uppercase text-[var(--ink)]">
                NO MEAL PLANS MATCH THIS FILTER
              </p>
              <p className="mt-2 text-sm text-[var(--ink-muted)]">
                Reset goal or search filters to view all 8 athlete nutrition meals and shakes.
              </p>
            </div>
          ) : (
            <>
              {/* Liquid-Glass Interactive Diet Carousel + Live Popping Info Card */}
              <section className="overflow-hidden rounded-[2rem] border border-[var(--border-strong)] bg-[var(--surface)] p-4 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--accent)]">
                      PERFORMANCE FUEL // INTERACTIVE FLEX CAROUSEL
                    </p>
                    <p className="mt-1 text-xs text-[var(--ink-muted)]">
                      Drag, scroll, or use arrow keys. Click the centered meal to inspect its full recipe.
                    </p>
                  </div>
                  <div className="inline-flex flex-wrap items-center gap-1 rounded-full border border-[var(--border-strong)] bg-[var(--bg)] p-1">
                    {LENS_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => setLensPreset(preset.id)}
                        className={`rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-wider transition-colors ${
                          lensPreset === preset.id
                            ? 'bg-[var(--accent)] font-bold text-[var(--accent-ink)]'
                            : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="relative mt-4 h-[340px] w-full sm:h-[420px] lg:h-[450px]">
                  <FlexCarousel
                    key={`${goalFilter}-${query}-${lensPreset}`}
                    items={dietCarouselItems}
                    preset={lensPreset}
                    intro="rise"
                    cardHeight={0.58}
                    gap={18}
                    radius={18}
                    squeeze={0.2}
                    focusOnClick={false}
                    captions
                    onChange={(idx) => setActiveDietIdx(idx)}
                    onSelect={(_idx, item) => item?.diet && setSelectedDietRecipe(item.diet)}
                  />
                </div>

                {/* Live popping description panel bound to the centered diet item */}
                {leadDiet && (
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={leadDiet.dplan_id}
                      initial={shouldReduceMotion ? false : { opacity: 0, y: 12, scale: 0.985 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={shouldReduceMotion ? undefined : { opacity: 0, y: -8, scale: 0.985 }}
                      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                      className="mt-4 flex flex-col justify-between gap-5 rounded-3xl border border-[var(--border-strong)] bg-[var(--bg)] p-5 sm:p-6 lg:flex-row lg:items-center"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-[var(--accent)] px-3 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest text-[var(--accent-ink)]">
                            {leadDiet.goal}
                          </span>
                          {leadDiet.prep_time && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-0.5 font-mono text-[10px] uppercase text-[var(--ink-muted)]">
                              <Clock className="h-3 w-3 text-[var(--accent)]" aria-hidden="true" />
                              {leadDiet.prep_time}
                            </span>
                          )}
                          <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--ink-muted)]">
                            MEAL {safeDietIdx + 1} / {filteredDiets.length}
                          </span>
                        </div>
                        <h2 className="mt-2.5 font-display text-3xl uppercase tracking-wide text-[var(--ink)] sm:text-4xl">
                          {leadDiet.plan_name}
                        </h2>
                        <p className="mt-1.5 max-w-2xl text-sm text-[var(--ink-muted)]">
                          {leadDiet.short_description || leadDiet.meal_guide}
                        </p>
                        {(() => {
                          const leadCoach = getTrainer(leadDiet.trainer_id);
                          return (
                            leadCoach && (
                              <Link
                                to={`/trainers/${leadCoach.trainer_id}`}
                                className="mt-3 inline-flex items-center gap-2 font-mono text-[11px] text-[var(--ink-muted)] hover:text-[var(--accent)]"
                              >
                                <img
                                  src={leadCoach.photo}
                                  alt={leadCoach.trainer_name}
                                  className="h-5 w-5 rounded-full object-cover"
                                />
                                <span>
                                  Curated by{' '}
                                  <strong className="text-[var(--ink)]">{leadCoach.trainer_name}</strong>
                                </span>
                              </Link>
                            )
                          );
                        })()}
                      </div>

                      <div className="flex flex-wrap items-center gap-3 lg:justify-end">
                        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-center">
                          <p className="font-mono text-[10px] uppercase text-[var(--ink-muted)]">Calories</p>
                          <p className="font-display text-2xl text-[var(--accent)]">{leadDiet.calories} kcal</p>
                        </div>
                        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-center">
                          <p className="font-mono text-[10px] uppercase text-[var(--ink-muted)]">Protein</p>
                          <p className="font-display text-2xl text-[var(--ink)]">{leadDiet.protein}g</p>
                        </div>
                        {leadDiet.carbs !== undefined && (
                          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-center">
                            <p className="font-mono text-[10px] uppercase text-[var(--ink-muted)]">Carbs / Fat</p>
                            <p className="font-display text-2xl text-[var(--ink)]">
                              {leadDiet.carbs}g / {leadDiet.fats ?? 0}g
                            </p>
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() => setSelectedDietRecipe(leadDiet)}
                          className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-3 font-mono text-xs font-bold uppercase tracking-wider text-[var(--accent-ink)] transition-transform hover:scale-[1.02]"
                        >
                          <ChefHat className="h-4 w-4" aria-hidden="true" />
                          <span>Full Recipe</span>
                          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                )}
              </section>

              {/* Quick-pick meal grid below showcase */}
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {filteredDiets.map((diet, idx) => {
                  const coach = getTrainer(diet.trainer_id);
                  const isFocused = idx === safeDietIdx;
                  return (
                    <article
                      key={diet.dplan_id}
                      className={`group flex flex-col overflow-hidden rounded-3xl border bg-[var(--surface)] transition-colors ${
                        isFocused
                          ? 'border-[var(--accent)]'
                          : 'border-[var(--border-strong)] hover:border-[var(--accent)]/60'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedDietRecipe(diet)}
                        className="relative block h-44 w-full overflow-hidden text-left"
                      >
                        <img
                          src={diet.photo || '/images/diets/mediterranean-chicken-bowl.jpg'}
                          alt={diet.plan_name}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0E0F0D] via-transparent to-transparent" />
                        <span className="absolute left-3.5 top-3.5 rounded-full bg-[var(--accent)] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest text-[var(--accent-ink)]">
                          {diet.goal}
                        </span>
                        <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-[#0E0F0D]/85 px-2.5 py-1 font-mono text-[10px] text-[#F4F1E8]">
                          <Expand className="h-3 w-3 text-[var(--accent)]" aria-hidden="true" />
                          <span>Recipe</span>
                        </span>
                      </button>

                      <div className="flex flex-1 flex-col p-5">
                        <h3 className="font-display text-2xl uppercase tracking-wide text-[var(--ink)]">
                          {diet.plan_name}
                        </h3>
                        <p className="mt-1.5 flex-1 text-xs leading-relaxed text-[var(--ink-muted)]">
                          {diet.short_description || diet.meal_guide}
                        </p>

                        <div className="mt-4 flex items-center justify-between border-t border-[var(--border)] pt-3 font-mono text-[11px]">
                          <span className="inline-flex items-center gap-1 text-[var(--accent)]">
                            <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                            {diet.calories} kcal
                          </span>
                          <span className="text-[var(--ink)]">{diet.protein}g protein</span>
                        </div>

                        <div className="mt-3 flex items-center justify-between gap-2">
                          {coach ? (
                            <Link
                              to={`/trainers/${coach.trainer_id}`}
                              className="inline-flex items-center gap-1.5 font-mono text-[10px] text-[var(--ink-muted)] hover:text-[var(--accent)]"
                            >
                              <img
                                src={coach.photo}
                                alt={coach.trainer_name}
                                className="h-5 w-5 rounded-full object-cover"
                              />
                              <span>{coach.trainer_name}</span>
                            </Link>
                          ) : (
                            <span />
                          )}
                          <button
                            type="button"
                            onClick={() => setSelectedDietRecipe(diet)}
                            className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--accent)] hover:underline"
                          >
                            Open Recipe ↗
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </>
          )}

          {/* Dietitian & Visual Nutrition Reference Charts */}
          <section className="rounded-[2rem] border border-[var(--border-strong)] bg-[var(--surface)] p-6 sm:p-8">
            <div className="grid items-center gap-6 border-b border-[var(--border)] pb-8 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <img
                  src="/images/trainers/dietitian-kavya.webp"
                  alt="Forge House Sports Dietitian"
                  className="h-64 w-full rounded-3xl border border-[var(--border-strong)] object-cover object-[center_20%]"
                />
              </div>
              <div className="lg:col-span-7">
                <span className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--accent)]">
                  FORGE HOUSE NUTRITION LAB // SPORTS DIETETICS
                </span>
                <h2 className="mt-2 font-display text-4xl uppercase tracking-wide sm:text-5xl">
                  COACHED BY REGISTERED DIETITIANS
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[var(--ink-muted)]">
                  Every member receives structured meal prep guidance, whole-food choose/avoid
                  lists, and weekly protein adjustments led by Dr. Kavya Iyer and our coaching
                  staff.
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <Link
                    to="/trainers/7"
                    className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-2.5 font-mono text-xs font-bold uppercase text-[var(--accent-ink)]"
                  >
                    <span>Meet Dr. Kavya Iyer</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to={ROUTES.MEMBER_DASHBOARD}
                    className="rounded-full border border-[var(--border-strong)] bg-[var(--bg)] px-5 py-2.5 font-mono text-xs uppercase hover:border-[var(--accent)]"
                  >
                    Open Member Diet Tracker
                  </Link>
                </div>
              </div>
            </div>

            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {NUTRITION_VISUAL_GUIDES.map((guide) => (
                <button
                  key={guide.id}
                  type="button"
                  onClick={() =>
                    setChartLightbox({
                      title: guide.title,
                      subtitle: guide.tag,
                      photo: guide.photo,
                    })
                  }
                  className="group flex flex-col overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--bg)] text-left transition-colors hover:border-[var(--accent)]"
                >
                  <div className="relative h-56 w-full overflow-hidden bg-black/20">
                    <img
                      src={guide.photo}
                      alt={guide.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#0E0F0D]/85 px-2.5 py-1 font-mono text-[10px] text-[var(--accent)]">
                      <Expand className="h-3 w-3" />
                      <span>Zoom Chart</span>
                    </span>
                  </div>
                  <div className="p-5">
                    <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--accent)]">
                      {guide.tag}
                    </span>
                    <h3 className="mt-1 font-display text-2xl uppercase">{guide.title}</h3>
                    <p className="mt-1.5 text-xs text-[var(--ink-muted)]">{guide.description}</p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* Visitor Feature: BMI & Daily Calorie Calculator */}
      <section className="mt-16 rounded-[2rem] border border-[var(--border-strong)] bg-[var(--surface)] p-6 sm:p-10">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-[var(--accent)]">
              <Calculator className="h-4 w-4" aria-hidden="true" />
              <span>Visitor Tool // Macro Baseline</span>
            </span>
            <h2 className="mt-3 font-display text-4xl uppercase tracking-wide">
              BMI &amp; CALORIE CALCULATOR
            </h2>
            <p className="mt-2 text-sm text-[var(--ink-muted)]">
              Estimate your Body Mass Index and daily maintenance calories, then match to a
              Forge House diet plan above.
            </p>

            <div className="mt-6 grid grid-cols-2 gap-4">
              <div className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg)] p-4">
                <p className="font-mono text-[10px] uppercase text-[var(--ink-muted)]">Your BMI</p>
                <p className="mt-1 font-display text-4xl text-[var(--ink)]">{bmi}</p>
              </div>
              <div className="rounded-2xl border border-[var(--accent)]/60 bg-[var(--bg)] p-4">
                <p className="font-mono text-[10px] uppercase text-[var(--accent)]">
                  Maintenance Est.
                </p>
                <p className="mt-1 font-display text-4xl text-[var(--accent)]">
                  {dailyCalories}
                </p>
                <p className="font-mono text-[10px] text-[var(--ink-muted)]">kcal / day</p>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            <label className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4">
              <span className="font-mono text-xs uppercase text-[var(--ink-muted)]">
                Weight (kg): <strong className="text-[var(--ink)]">{weightKg} kg</strong>
              </span>
              <input
                type="range"
                min="42"
                max="140"
                value={weightKg}
                onChange={(e) => setWeightKg(Number(e.target.value))}
                className="mt-3 w-full accent-[#D4FF3F]"
              />
            </label>

            <label className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4">
              <span className="font-mono text-xs uppercase text-[var(--ink-muted)]">
                Height (cm): <strong className="text-[var(--ink)]">{heightCm} cm</strong>
              </span>
              <input
                type="range"
                min="145"
                max="210"
                value={heightCm}
                onChange={(e) => setHeightCm(Number(e.target.value))}
                className="mt-3 w-full accent-[#D4FF3F]"
              />
            </label>

            <label className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4">
              <span className="font-mono text-xs uppercase text-[var(--ink-muted)]">
                Age (years): <strong className="text-[var(--ink)]">{age}</strong>
              </span>
              <input
                type="range"
                min="16"
                max="70"
                value={age}
                onChange={(e) => setAge(Number(e.target.value))}
                className="mt-3 w-full accent-[#D4FF3F]"
              />
            </label>

            <label className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4">
              <span className="block font-mono text-xs uppercase text-[var(--ink-muted)]">
                Training Frequency
              </span>
              <select
                value={activityMult}
                onChange={(e) => setActivityMult(Number(e.target.value))}
                className="mt-2 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--ink)]"
              >
                <option value={1.2}>Sedentary (Desk / Light)</option>
                <option value={1.375}>Light (1–2 workouts/wk)</option>
                <option value={1.55}>Moderate (3–4 workouts/wk)</option>
                <option value={1.725}>Hard (5–6 workouts/wk)</option>
                <option value={1.9}>Athlete (2x daily / labor)</option>
              </select>
            </label>
          </div>
        </div>
      </section>

      <BarbellPlateLoader />

      {selectedDietRecipe && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="diet-recipe-modal-title"
          onClick={() => setSelectedDietRecipe(null)}
        >
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-[2rem] border border-[var(--border-strong)] bg-[var(--surface)] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-60 w-full overflow-hidden sm:h-72">
              <img
                src={selectedDietRecipe.photo || '/images/diets/mediterranean-chicken-bowl.jpg'}
                alt={selectedDietRecipe.plan_name}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[var(--surface)] via-black/30 to-transparent" />
              <span className="absolute left-5 top-5 rounded-full bg-[var(--accent)] px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-[var(--accent-ink)]">
                {selectedDietRecipe.goal}
              </span>
              <button
                type="button"
                onClick={() => setSelectedDietRecipe(null)}
                aria-label="Close diet recipe"
                className="absolute right-5 top-5 rounded-full border border-white/20 bg-black/70 p-2 text-white hover:bg-black"
              >
                <X className="h-5 w-5" />
              </button>
              <div className="absolute bottom-4 left-5 right-5">
                <h3
                  id="diet-recipe-modal-title"
                  className="font-display text-4xl uppercase tracking-wide text-[var(--ink)] sm:text-5xl"
                >
                  {selectedDietRecipe.plan_name}
                </h3>
              </div>
            </div>

            <div className="space-y-6 p-6 sm:p-8">
              {selectedDietRecipe.short_description && (
                <p className="text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
                  {selectedDietRecipe.short_description}
                </p>
              )}

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-3.5">
                  <p className="font-mono text-[10px] uppercase text-[var(--ink-muted)]">Energy</p>
                  <p className="mt-1 font-display text-2xl text-[var(--accent)]">
                    {selectedDietRecipe.calories} kcal
                  </p>
                </div>
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-3.5">
                  <p className="font-mono text-[10px] uppercase text-[var(--ink-muted)]">Protein</p>
                  <p className="mt-1 font-display text-2xl text-[var(--ink)]">
                    {selectedDietRecipe.protein}g
                  </p>
                </div>
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-3.5">
                  <p className="font-mono text-[10px] uppercase text-[var(--ink-muted)]">Carbs</p>
                  <p className="mt-1 font-display text-2xl text-[var(--ink)]">
                    {selectedDietRecipe.carbs ?? 24}g
                  </p>
                </div>
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-3.5">
                  <p className="font-mono text-[10px] uppercase text-[var(--ink-muted)]">Fats</p>
                  <p className="mt-1 font-display text-2xl text-[var(--ink)]">
                    {selectedDietRecipe.fats ?? 18}g
                  </p>
                </div>
                <div className="col-span-2 rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-3.5 sm:col-span-1">
                  <p className="font-mono text-[10px] uppercase text-[var(--ink-muted)]">Prep Time</p>
                  <p className="mt-1 font-display text-2xl text-[var(--ink)]">
                    {selectedDietRecipe.prep_time || '15 min'}
                  </p>
                </div>
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                {Array.isArray(selectedDietRecipe.ingredients) && (
                  <div className="rounded-3xl border border-[var(--border)] bg-[var(--bg)] p-5">
                    <h4 className="font-display text-2xl uppercase tracking-wide text-[var(--ink)]">
                      Ingredients
                    </h4>
                    <ul className="mt-3 space-y-2 text-xs text-[var(--ink)]/90 sm:text-sm">
                      {selectedDietRecipe.ingredients.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2.5 rounded-xl bg-[var(--surface)] px-3 py-2"
                        >
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {Array.isArray(selectedDietRecipe.recipe_steps) && (
                  <div className="rounded-3xl border border-[var(--border)] bg-[var(--bg)] p-5">
                    <h4 className="font-display text-2xl uppercase tracking-wide text-[var(--ink)]">
                      Preparation Steps
                    </h4>
                    <ol className="mt-3 space-y-2.5 text-xs text-[var(--ink)]/90 sm:text-sm">
                      {selectedDietRecipe.recipe_steps.map((step, i) => (
                        <li
                          key={step}
                          className="flex items-start gap-3 rounded-xl bg-[var(--surface)] px-3 py-2.5"
                        >
                          <span className="font-mono text-xs font-bold text-[var(--accent)]">
                            0{i + 1}
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
              </div>

              <div className="rounded-3xl border border-[var(--border)] bg-[var(--bg)] p-5">
                <h4 className="font-mono text-[11px] uppercase tracking-widest text-[var(--accent)]">
                  Full Daily Meal Pairing
                </h4>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                  {selectedDietRecipe.meal_guide.split('|').map((slot) => (
                    <li
                      key={slot}
                      className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-xs text-[var(--ink)]"
                    >
                      {slot.trim()}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {chartLightbox && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setChartLightbox(null)}
        >
          <div
            className="w-full max-w-3xl overflow-hidden rounded-[2rem] border border-[var(--border-strong)] bg-[var(--surface)] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[var(--border)] px-6 py-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-widest text-[var(--accent)]">
                  {chartLightbox.subtitle}
                </p>
                <h3 className="font-display text-3xl uppercase">{chartLightbox.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setChartLightbox(null)}
                aria-label="Close nutrition chart"
                className="rounded-full border border-[var(--border)] p-2 text-[var(--ink-muted)] hover:text-[var(--ink)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="max-h-[75vh] overflow-y-auto bg-[#0E0F0D] p-4">
              <img
                src={chartLightbox.photo}
                alt={chartLightbox.title}
                className="mx-auto max-h-[68vh] w-auto rounded-2xl object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
