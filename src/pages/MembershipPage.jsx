import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpRight,
  Check,
  Scale,
  Sparkles,
  X,
} from 'lucide-react';
import Carousel from '../components/Carousel';
import PixelCard from '../components/PixelCard';
import { EmptyState, LoadingState } from '../components/StateFeedback';
import { useForgeData } from '../context/ForgeContext';
import { formatINR, getDiscountedPrice } from '../utils/formatters';
import { ROUTES } from '../utils/routes';
import './MembershipPage.css';

const LIME_PIXEL_COLORS = ['#d4ff3f', '#b8e228', '#7fa51a'];

export default function MembershipPage() {
  const { membershipPlans, theme, apiLoading, refreshClubData } = useForgeData();
  const [compareIds, setCompareIds] = useState([1, 2, 3]);
  const [expandedPlanId, setExpandedPlanId] = useState(null);
  const [carouselEffect, setCarouselEffect] = useState('tilt');
  const [carouselIndex, setCarouselIndex] = useState(0);

  const toggleCompare = (planId) => {
    setCarouselIndex(0);
    setCompareIds((prev) => {
      if (prev.includes(planId)) {
        return prev.filter((id) => id !== planId);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), planId];
      }
      return [...prev, planId];
    });
  };

  useEffect(() => {
    if (expandedPlanId === null) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setExpandedPlanId(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [expandedPlanId]);

  const comparedPlans = membershipPlans.filter((p) => compareIds.includes(p.plan_id));
  const expandedPlan =
    membershipPlans.find((p) => p.plan_id === expandedPlanId) || null;

  return (
    <div className="membership-page mx-auto max-w-7xl px-4 pb-12 pt-3 sm:px-6 sm:pt-4 lg:px-8">
      {/* Compact Heading Block */}
      <div className="flex flex-col justify-between gap-2 pb-3 sm:flex-row sm:items-end sm:pb-4">
        <div className="min-w-0">
          <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[var(--accent)]">
            TRANSPARENT TIERS // MEMBERSHIP_PLAN
          </span>
          <h1 className="mt-0.5 font-display text-[clamp(2.15rem,4.4vw,4rem)] uppercase leading-[0.9] tracking-wide">
            MEMBERSHIP &amp; PRICING
          </h1>
          <p className="mt-1 text-xs text-[var(--ink-muted)] sm:text-sm">
            Every tier includes 05:00–23:00 floor access. Click any plan card to inspect full
            privileges &amp; enroll.
          </p>
        </div>

        <div className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 py-1.5 font-mono text-[11px] uppercase text-[var(--accent)] sm:self-end">
          <Scale className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Comparing {comparedPlans.length} / 3 Plans</span>
        </div>
      </div>

      {/* 4-Column Fit-to-Screen Plan Cards wrapped in PixelCard */}
      {apiLoading && membershipPlans.length === 0 ? (
        <div className="mt-4">
          <LoadingState label="Loading membership plans..." />
        </div>
      ) : membershipPlans.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            title="No Membership Plans Available"
            description="No active membership tiers were returned from the backend."
            actionLabel="Retry Loading Plans"
            onAction={() => refreshClubData()}
          />
        </div>
      ) : (
        <div className="membership-cards-grid">
          {membershipPlans.map((plan, idx) => {
            const finalPrice = getDiscountedPrice(plan.price, plan.discount);
            const perMonth = Math.round(finalPrice / plan.months);
            const isExpanded = expandedPlanId === plan.plan_id;
            const allFeatures = plan.features || [];
            const topFeatures = allFeatures.slice(0, 3);
            const extraCount = Math.max(0, allFeatures.length - 3);

            return (
              <PixelCard
                key={plan.plan_id}
                colors={LIME_PIXEL_COLORS}
                glowColor="#d4ff3f"
                shape="square"
                origin="pointer"
                pixelSize={2}
                gap={6}
                speed={30}
                spotlight={0.6}
                fade={0.75}
                trigger="hover"
                glow={plan.featured ? 0.78 : 0.45}
                opacity={plan.featured ? 0.48 : 0.3}
                intro
                introDelay={idx * 85}
                theme={theme === 'light' ? 'light' : 'dark'}
                radius={26}
                className={`membership-pixel-card${
                  plan.featured ? ' membership-pixel-card--popular' : ''
                }${isExpanded ? ' membership-pixel-card--selected' : ''}`}
              >
                <article
                  onClick={() => setExpandedPlanId(plan.plan_id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setExpandedPlanId(plan.plan_id);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  aria-label={`Inspect ${plan.plan_name} membership plan`}
                  className="flex h-full w-full min-w-0 cursor-pointer flex-col justify-between p-[clamp(0.95rem,2vh,1.45rem)] text-left focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                >
                  <div className="min-w-0">
                    {/* Badge & Discount */}
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest ${
                          plan.featured
                            ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                            : 'border border-[var(--border-strong)] bg-[var(--bg)] text-[var(--ink-muted)]'
                        }`}
                      >
                        {plan.badge}
                      </span>
                      {plan.discount > 0 && (
                        <span className="shrink-0 font-mono text-[11px] font-bold text-[var(--accent)]">
                          -{plan.discount}% OFF
                        </span>
                      )}
                    </div>

                    {/* Title & Description */}
                    <h2 className="mt-[clamp(0.65rem,1.6vh,1.1rem)] font-display text-[clamp(1.4rem,min(2vw,3.4vh),2.1rem)] uppercase leading-[1.02] tracking-wide text-[var(--ink)]">
                      {plan.plan_name}
                    </h2>
                    <p className="mt-1.5 line-clamp-2 text-[clamp(0.72rem,1.05vw,0.82rem)] leading-snug text-[var(--ink-muted)]">
                      {plan.details}
                    </p>

                    {/* Price & Effective Rate */}
                    <div className="mt-[clamp(0.75rem,1.8vh,1.25rem)]">
                      <div className="flex items-baseline gap-2">
                        <span className="font-display text-[clamp(1.85rem,min(2.7vw,4.8vh),2.85rem)] leading-none text-[var(--accent)]">
                          {formatINR(finalPrice)}
                        </span>
                        {plan.discount > 0 && (
                          <span className="font-mono text-[11px] text-[var(--ink-muted)] line-through">
                            {formatINR(plan.price)}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 font-mono text-[clamp(0.62rem,0.9vw,0.7rem)] uppercase tracking-wider text-[var(--ink-muted)]">
                        {plan.months} {plan.months === 1 ? 'Month' : 'Months'} •{' '}
                        {formatINR(perMonth)}/mo effective
                      </p>
                    </div>
                  </div>

                  {/* Top 3 Highlight Features + "+N more" Pop-up Trigger Hint */}
                  <div className="mt-[clamp(0.6rem,1.4vh,1rem)] min-w-0 border-t border-[var(--border)] pt-[clamp(0.6rem,1.4vh,1rem)]">
                    <ul className="space-y-[clamp(0.32rem,0.8vh,0.55rem)]">
                      {topFeatures.map((feat) => (
                        <li
                          key={feat}
                          className="flex items-start gap-2 text-[clamp(0.72rem,1.04vw,0.82rem)] leading-snug text-[var(--ink)]/90"
                        >
                          <Check
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent)]"
                            aria-hidden="true"
                          />
                          <span className="line-clamp-1">{feat}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-3 flex items-center justify-between font-mono text-[10.5px] uppercase tracking-wider text-[var(--accent)]">
                      <span>
                        {extraCount > 0 ? `+${extraCount} more perks` : 'View full plan'}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <span>Inspect</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </article>
              </PixelCard>
            );
          })}
        </div>
      )}

      {/* Section 3: Pop-Over Plan Dossier Modal (Appears Above the 4 Plans) */}
      <AnimatePresence>
        {expandedPlan && (() => {
          const finalPrice = getDiscountedPrice(expandedPlan.price, expandedPlan.discount);
          const perMonth = Math.round(finalPrice / expandedPlan.months);
          const totalSavings = Math.max(0, Number(expandedPlan.price) - finalPrice);
          const isCompared = compareIds.includes(expandedPlan.plan_id);

          return (
            <motion.div
              key="plan-modal-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setExpandedPlanId(null)}
              role="dialog"
              aria-modal="true"
              aria-label={`${expandedPlan.plan_name} full details`}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/38 p-4 backdrop-blur-[3px]"
            >
              <motion.section
                key={expandedPlan.plan_id}
                initial={{ opacity: 0, scale: 0.94, y: 18 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 12 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                onClick={(e) => e.stopPropagation()}
                className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-[2rem] border border-[var(--accent)]/80 bg-[color-mix(in_srgb,var(--surface-elevated)_68%,transparent)] p-6 shadow-[0_30px_90px_-15px_rgba(0,0,0,0.85),0_0_45px_-14px_var(--glow)] ring-1 ring-white/10 backdrop-blur-xl sm:p-8"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border)] pb-5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-[var(--accent-ink)]">
                        <Sparkles className="h-3 w-3" aria-hidden="true" />
                        <span>EXPANDED PLAN DOSSIER // {expandedPlan.badge}</span>
                      </span>
                      {expandedPlan.discount > 0 && (
                        <span className="rounded-full border border-[var(--accent)]/40 bg-[var(--accent)]/10 px-3 py-1 font-mono text-[10px] font-bold uppercase text-[var(--accent)]">
                          -{expandedPlan.discount}% OFF
                        </span>
                      )}
                    </div>
                    <h2 className="mt-3 font-display text-4xl uppercase tracking-wide sm:text-5xl">
                      {expandedPlan.plan_name}
                    </h2>
                    <p className="mt-1 max-w-2xl text-sm text-[var(--ink-muted)]">
                      {expandedPlan.details}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setExpandedPlanId(null)}
                    aria-label="Close expanded plan panel"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg)] px-3.5 py-2 font-mono text-[11px] uppercase text-[var(--ink-muted)] hover:border-[var(--accent)] hover:text-[var(--ink)]"
                  >
                    <span>Close</span>
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-6 grid gap-6 lg:grid-cols-12">
                  {/* Complete Feature List */}
                  <div className="lg:col-span-7">
                    <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--accent)]">
                      All Included Privileges ({(expandedPlan.features || []).length})
                    </h3>
                    <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                      {(expandedPlan.features || []).map((feat) => (
                        <li
                          key={feat}
                          className="flex items-start gap-2.5 rounded-2xl border border-[var(--border-strong)] bg-[color-mix(in_srgb,var(--bg)_56%,transparent)] p-3.5 text-sm text-[var(--ink)] backdrop-blur-sm"
                        >
                          <Check
                            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]"
                            aria-hidden="true"
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Pricing Summary & Actions */}
                  <div className="flex flex-col justify-between rounded-3xl border border-[var(--border-strong)] bg-[color-mix(in_srgb,var(--bg)_60%,transparent)] p-6 backdrop-blur-md lg:col-span-5">
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-widest text-[var(--ink-muted)]">
                        Membership Breakdown
                      </p>
                      <div className="mt-3 flex items-baseline gap-3">
                        <span className="font-display text-5xl text-[var(--accent)]">
                          {formatINR(finalPrice)}
                        </span>
                        {expandedPlan.discount > 0 && (
                          <span className="font-mono text-sm text-[var(--ink-muted)] line-through">
                            {formatINR(expandedPlan.price)}
                          </span>
                        )}
                      </div>
                      <dl className="mt-4 space-y-2 border-t border-[var(--border)] pt-4 font-mono text-xs">
                        <div className="flex justify-between">
                          <dt className="text-[var(--ink-muted)]">Duration</dt>
                          <dd className="text-[var(--ink)]">
                            {expandedPlan.months}{' '}
                            {expandedPlan.months === 1 ? 'Month' : 'Months'}
                          </dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-[var(--ink-muted)]">Effective Monthly</dt>
                          <dd className="text-[var(--ink)]">{formatINR(perMonth)} / mo</dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-[var(--ink-muted)]">Tier Savings</dt>
                          <dd className="text-[var(--accent)]">
                            {totalSavings > 0
                              ? `${formatINR(totalSavings)} (${expandedPlan.discount}% OFF)`
                              : 'Standard Rate'}
                          </dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-[var(--ink-muted)]">Club Floor Hours</dt>
                          <dd className="text-[var(--ink)]">05:00 – 23:00 Daily</dd>
                        </div>
                      </dl>
                    </div>

                    <div className="mt-6 space-y-2.5">
                      <Link
                        to={`${ROUTES.JOIN}?planId=${expandedPlan.plan_id}`}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] py-3 font-mono text-xs font-bold uppercase tracking-wider text-[var(--accent-ink)] transition-transform hover:scale-[1.02]"
                      >
                        <span>Choose &amp; Enroll</span>
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => toggleCompare(expandedPlan.plan_id)}
                        className={`inline-flex w-full items-center justify-center gap-2 rounded-full border py-2.5 font-mono text-xs uppercase tracking-wider transition-colors ${
                          isCompared
                            ? 'border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--accent)]'
                            : 'border-[var(--border-strong)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--accent)]'
                        }`}
                      >
                        {isCompared ? 'In Comparison Matrix ✓' : '+ Compare Plan'}
                      </button>
                    </div>
                  </div>
                </div>
              </motion.section>
            </motion.div>
          );
        })()}
      </AnimatePresence>

      {/* Side-by-Side Matrix + Interactive Plan Carousel */}
      <section className="mt-10 rounded-[2rem] border border-[var(--border-strong)] bg-[var(--surface)] p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 border-b border-[var(--border)] pb-5 lg:flex-row lg:items-end">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--accent)]">
              Side-By-Side Matrix
            </span>
            <h2 className="mt-1 font-display text-4xl uppercase">PLAN COMPARISON</h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Carousel Effect Switcher */}
            <div
              className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--bg)] p-1"
              role="group"
              aria-label="Carousel transition effect"
            >
              {['tilt', 'scale', 'cube', 'slide'].map((eff) => (
                <button
                  key={eff}
                  type="button"
                  onClick={() => setCarouselEffect(eff)}
                  className={`rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider transition ${
                    carouselEffect === eff
                      ? 'bg-[var(--accent)] font-bold text-[var(--accent-ink)]'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {eff}
                </button>
              ))}
            </div>

            {/* Active Compared Plan Chips (Toggle any plan in/out, up to 3) */}
            <div className="flex flex-wrap gap-2">
              {membershipPlans.map((p) => {
                const isSelected = compareIds.includes(p.plan_id);
                return (
                  <button
                    key={p.plan_id}
                    type="button"
                    onClick={() => {
                      setCarouselIndex(0);
                      toggleCompare(p.plan_id);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-[11px] transition ${
                      isSelected
                        ? 'border-[var(--accent)]/70 bg-[var(--accent)]/12 text-[var(--ink)]'
                        : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]'
                    }`}
                  >
                    <span>{p.plan_name}</span>
                    {isSelected ? (
                      <X className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                    ) : (
                      <span className="font-bold text-[var(--accent)]">+</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {comparedPlans.length === 0 ? (
          <p className="mt-6 text-sm text-[var(--ink-muted)]">
            Select up to 3 plans above to inspect them in the interactive deck and compare
            pricing side by side.
          </p>
        ) : (
          <div className="mt-7 grid items-start gap-8 lg:grid-cols-12">
            {/* Left: React Bits Interactive Plan Deck Carousel */}
            <div className="flex flex-col items-center lg:col-span-5">
              <Carousel
                key={comparedPlans.map((p) => p.plan_id).join('-')}
                baseWidth={400}
                aspectRatio={0.96}
                gap={16}
                radius={22}
                frame
                effect={carouselEffect}
                indicator="bars"
                arrows
                loop={comparedPlans.length > 1}
                theme={theme === 'light' ? 'light' : 'dark'}
                onChange={(idx) => setCarouselIndex(idx)}
                items={comparedPlans.map((p) => {
                  const discounted = getDiscountedPrice(p.price, p.discount);
                  const monthly = Math.round(discounted / p.months);
                  const savings = Math.max(0, Number(p.price) - discounted);
                  return (
                    <div
                      key={p.plan_id}
                      className="flex h-full flex-col justify-between p-5 text-left sm:p-6"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest ${
                              p.featured
                                ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                                : 'border border-[var(--border-strong)] bg-[var(--bg)] text-[var(--ink-muted)]'
                            }`}
                          >
                            {p.badge}
                          </span>
                          {p.discount > 0 && (
                            <span className="font-mono text-[11px] font-bold text-[var(--accent)]">
                              SAVE {formatINR(savings)}
                            </span>
                          )}
                        </div>

                        <h3 className="mt-4 font-display text-3xl uppercase leading-none tracking-wide text-[var(--ink)]">
                          {p.plan_name}
                        </h3>
                        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--ink-muted)]">
                          {p.details}
                        </p>

                        <div className="mt-4 flex items-baseline gap-2.5">
                          <span className="font-display text-4xl leading-none text-[var(--accent)]">
                            {formatINR(discounted)}
                          </span>
                          {p.discount > 0 && (
                            <span className="font-mono text-xs text-[var(--ink-muted)] line-through">
                              {formatINR(p.price)}
                            </span>
                          )}
                        </div>
                        <p className="mt-1 font-mono text-[10.5px] uppercase tracking-wider text-[var(--ink-muted)]">
                          {p.months} {p.months === 1 ? 'Month' : 'Months'} •{' '}
                          {formatINR(monthly)}/mo effective
                        </p>
                      </div>

                      <div className="mt-4 border-t border-[var(--border)] pt-3.5">
                        <ul className="space-y-1.5">
                          {(p.features || []).slice(0, 3).map((feat) => (
                            <li
                              key={feat}
                              className="flex items-start gap-2 text-xs text-[var(--ink)]/90"
                            >
                              <Check
                                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent)]"
                                aria-hidden="true"
                              />
                              <span className="line-clamp-1">{feat}</span>
                            </li>
                          ))}
                        </ul>

                        <div className="mt-4 flex items-center gap-2">
                          <Link
                            to={`${ROUTES.JOIN}?planId=${p.plan_id}`}
                            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[var(--accent)] py-2 font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--accent-ink)] transition hover:brightness-110"
                          >
                            <span>Enroll</span>
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => setExpandedPlanId(p.plan_id)}
                            className="rounded-full border border-[var(--border-strong)] bg-[var(--bg)] px-3.5 py-2 font-mono text-[10.5px] uppercase tracking-wider text-[var(--ink)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                          >
                            Full Dossier
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              />
            </div>

            {/* Right: Side-by-Side Comparison Matrix synced with active carousel slide */}
            <div className="overflow-x-auto lg:col-span-7">
              <table className="w-full min-w-[540px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--border)]">
                    <th className="py-3 pr-4 font-mono text-xs uppercase text-[var(--ink-muted)]">
                      Metric
                    </th>
                    {comparedPlans.map((p, idx) => {
                      const isFocused = idx === carouselIndex;
                      return (
                        <th
                          key={p.plan_id}
                          className={`rounded-t-xl px-4 py-3 font-display text-2xl uppercase transition-colors ${
                            isFocused
                              ? 'bg-[var(--accent)]/[0.08] text-[var(--accent)]'
                              : ''
                          }`}
                        >
                          <div className="flex flex-col gap-1">
                            <span>{p.plan_name}</span>
                            {isFocused && (
                              <span className="w-fit rounded-full bg-[var(--accent)]/20 px-2 py-0.5 font-mono text-[9px] font-bold tracking-widest text-[var(--accent)]">
                                IN DECK FOCUS
                              </span>
                            )}
                          </div>
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  <tr>
                    <td className="py-3.5 pr-4 font-mono text-xs uppercase text-[var(--ink-muted)]">
                      Duration
                    </td>
                    {comparedPlans.map((p, idx) => (
                      <td
                        key={p.plan_id}
                        className={`px-4 py-3.5 font-medium transition-colors ${
                          idx === carouselIndex ? 'bg-[var(--accent)]/[0.05]' : ''
                        }`}
                      >
                        {p.months} {p.months === 1 ? 'Month' : 'Months'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 pr-4 font-mono text-xs uppercase text-[var(--ink-muted)]">
                      Discount
                    </td>
                    {comparedPlans.map((p, idx) => (
                      <td
                        key={p.plan_id}
                        className={`px-4 py-3.5 font-mono text-[var(--accent)] transition-colors ${
                          idx === carouselIndex ? 'bg-[var(--accent)]/[0.05]' : ''
                        }`}
                      >
                        {p.discount}%
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 pr-4 font-mono text-xs uppercase text-[var(--ink-muted)]">
                      Total Payable
                    </td>
                    {comparedPlans.map((p, idx) => (
                      <td
                        key={p.plan_id}
                        className={`px-4 py-3.5 font-display text-2xl transition-colors ${
                          idx === carouselIndex ? 'bg-[var(--accent)]/[0.05]' : ''
                        }`}
                      >
                        {formatINR(getDiscountedPrice(p.price, p.discount))}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 pr-4 font-mono text-xs uppercase text-[var(--ink-muted)]">
                      Effective / Month
                    </td>
                    {comparedPlans.map((p, idx) => (
                      <td
                        key={p.plan_id}
                        className={`px-4 py-3.5 font-mono transition-colors ${
                          idx === carouselIndex ? 'bg-[var(--accent)]/[0.05]' : ''
                        }`}
                      >
                        {formatINR(
                          Math.round(getDiscountedPrice(p.price, p.discount) / p.months)
                        )}
                        /mo
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 pr-4 font-mono text-xs uppercase text-[var(--ink-muted)]">
                      Key Benefits
                    </td>
                    {comparedPlans.map((p, idx) => (
                      <td
                        key={p.plan_id}
                        className={`px-4 py-3.5 align-top transition-colors ${
                          idx === carouselIndex ? 'bg-[var(--accent)]/[0.05]' : ''
                        }`}
                      >
                        <ul className="space-y-1.5 text-xs text-[var(--ink-muted)]">
                          {(p.features || []).map((f) => (
                            <li key={f}>• {f}</li>
                          ))}
                        </ul>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
