import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Scale,
  Sparkles,
  X,
} from 'lucide-react';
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
  const panelRef = useRef(null);

  const toggleCompare = (planId) => {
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

  const handleSelectPlan = (planId) => {
    setExpandedPlanId((prev) => {
      const next = prev === planId ? null : planId;
      if (next !== null) {
        requestAnimationFrame(() => {
          panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        });
      }
      return next;
    });
  };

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
          <p className="mt-1 truncate text-xs text-[var(--ink-muted)] sm:text-sm">
            Every tier includes 05:00–23:00 floor access. Select any card for full perks or compare up
            to <strong className="text-[var(--ink)]">3 plans</strong> below.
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
            const isCompared = compareIds.includes(plan.plan_id);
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
                  onClick={() => handleSelectPlan(plan.plan_id)}
                  className="flex h-full w-full cursor-pointer flex-col justify-between p-[clamp(0.85rem,1.8vh,1.35rem)]"
                >
                  <div>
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
                        <span className="font-mono text-[11px] font-bold text-[var(--accent)]">
                          -{plan.discount}% OFF
                        </span>
                      )}
                    </div>

                    {/* Title & One-Line Summary */}
                    <h2 className="mt-[clamp(0.55rem,1.4vh,1rem)] font-display text-[clamp(1.35rem,min(1.95vw,3.3vh),2rem)] uppercase leading-[1.02] tracking-wide text-[var(--ink)]">
                      {plan.plan_name}
                    </h2>
                    <p className="mt-1 truncate text-[clamp(0.7rem,1.05vw,0.8rem)] text-[var(--ink-muted)]">
                      {plan.details}
                    </p>

                    {/* Price & Effective Rate */}
                    <div className="mt-[clamp(0.6rem,1.5vh,1.1rem)]">
                      <div className="flex items-baseline gap-2">
                        <span className="font-display text-[clamp(1.75rem,min(2.55vw,4.5vh),2.65rem)] leading-none text-[var(--accent)]">
                          {formatINR(finalPrice)}
                        </span>
                        {plan.discount > 0 && (
                          <span className="font-mono text-[11px] text-[var(--ink-muted)] line-through">
                            {formatINR(plan.price)}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 font-mono text-[clamp(0.6rem,0.9vw,0.68rem)] uppercase tracking-wider text-[var(--ink-muted)]">
                        {plan.months} {plan.months === 1 ? 'Month' : 'Months'} •{' '}
                        {formatINR(perMonth)}/mo effective
                      </p>
                    </div>
                  </div>

                  {/* Top 3 Highlight Features + "+N more" Hint */}
                  <div className="my-[clamp(0.45rem,1vh,0.85rem)] border-t border-[var(--border)] pt-[clamp(0.45rem,1.1vh,0.85rem)]">
                    <ul className="space-y-[clamp(0.28rem,0.7vh,0.5rem)]">
                      {topFeatures.map((feat) => (
                        <li
                          key={feat}
                          className="flex items-start gap-2 text-[clamp(0.69rem,1.02vw,0.78rem)] leading-snug text-[var(--ink)]/90"
                        >
                          <Check
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent)]"
                            aria-hidden="true"
                          />
                          <span className="line-clamp-1">{feat}</span>
                        </li>
                      ))}
                    </ul>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelectPlan(plan.plan_id);
                      }}
                      className="mt-2 inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-[var(--accent)] hover:underline focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                    >
                      <span>
                        {isExpanded
                          ? 'Hide Full Details'
                          : extraCount > 0
                            ? `+${extraCount} more`
                            : 'Full details'}
                      </span>
                      <ChevronDown
                        className={`h-3 w-3 transition-transform ${
                          isExpanded ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  {/* Card CTAs */}
                  <div className="space-y-2">
                    <Link
                      to={`${ROUTES.JOIN}?planId=${plan.plan_id}`}
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] py-[clamp(0.48rem,1.05vh,0.72rem)] font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--accent-ink)] transition-transform hover:scale-[1.02]"
                    >
                      <span>Choose Plan</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleCompare(plan.plan_id);
                      }}
                      className={`inline-flex w-full items-center justify-center gap-2 rounded-full border py-[clamp(0.42rem,0.9vh,0.62rem)] font-mono text-[10.5px] uppercase tracking-wider transition-colors ${
                        isCompared
                          ? 'border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--accent)]'
                          : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                      }`}
                    >
                      {isCompared ? 'In Comparison ✓' : '+ Compare Plan'}
                    </button>
                  </div>
                </article>
              </PixelCard>
            );
          })}
        </div>
      )}

      {/* Section 3: Expand-on-Select Plan Dossier Panel */}
      <div ref={panelRef} className="scroll-mt-24">
        <AnimatePresence mode="wait">
          {expandedPlan && (() => {
            const finalPrice = getDiscountedPrice(expandedPlan.price, expandedPlan.discount);
            const perMonth = Math.round(finalPrice / expandedPlan.months);
            const totalSavings = Math.max(0, Number(expandedPlan.price) - finalPrice);
            const isCompared = compareIds.includes(expandedPlan.plan_id);

            return (
              <motion.section
                key={expandedPlan.plan_id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
                aria-label={`${expandedPlan.plan_name} full details`}
                className="mt-8 rounded-[2rem] border-2 border-[var(--accent)] bg-[var(--surface-elevated)] p-6 shadow-2xl sm:p-8"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border)] pb-5">
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-[var(--accent-ink)]">
                      <Sparkles className="h-3 w-3" aria-hidden="true" />
                      <span>
                        EXPANDED PLAN DOSSIER // {expandedPlan.badge}
                      </span>
                    </span>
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

                <div className="mt-6 grid gap-8 lg:grid-cols-12">
                  {/* Complete Feature List */}
                  <div className="lg:col-span-7">
                    <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--accent)]">
                      All Included Privileges ({(expandedPlan.features || []).length})
                    </h3>
                    <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                      {(expandedPlan.features || []).map((feat) => (
                        <li
                          key={feat}
                          className="flex items-start gap-2.5 rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-3.5 text-sm text-[var(--ink)]"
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
                  <div className="flex flex-col justify-between rounded-3xl border border-[var(--border-strong)] bg-[var(--bg)] p-6 lg:col-span-5">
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
                        <span>Enroll with {expandedPlan.plan_name}</span>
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
                        {isCompared ? 'In Comparison Matrix ✓' : '+ Add to Comparison Matrix'}
                      </button>
                    </div>
                  </div>
                </div>
              </motion.section>
            );
          })()}
        </AnimatePresence>
      </div>

      {/* Side-by-Side Comparison Matrix (Up to 3 Plans) */}
      <section className="mt-10 rounded-[2rem] border border-[var(--border-strong)] bg-[var(--surface)] p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--accent)]">
              Side-By-Side Matrix
            </span>
            <h2 className="mt-1 font-display text-4xl uppercase">PLAN COMPARISON</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {comparedPlans.map((p) => (
              <button
                key={p.plan_id}
                type="button"
                onClick={() => toggleCompare(p.plan_id)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-1.5 font-mono text-[11px] text-[var(--ink)]"
              >
                <span>{p.plan_name}</span>
                <X className="h-3.5 w-3.5 text-[var(--ink-muted)]" />
              </button>
            ))}
          </div>
        </div>

        {comparedPlans.length === 0 ? (
          <p className="mt-6 text-sm text-[var(--ink-muted)]">
            Click “+ Compare Plan” on up to 3 cards above to compare pricing, discounts, and
            included coaching features.
          </p>
        ) : (
          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[600px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border)]">
                  <th className="py-3 pr-4 font-mono text-xs uppercase text-[var(--ink-muted)]">
                    Metric
                  </th>
                  {comparedPlans.map((p) => (
                    <th key={p.plan_id} className="px-4 py-3 font-display text-2xl uppercase">
                      {p.plan_name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                <tr>
                  <td className="py-3.5 pr-4 font-mono text-xs uppercase text-[var(--ink-muted)]">
                    Duration
                  </td>
                  {comparedPlans.map((p) => (
                    <td key={p.plan_id} className="px-4 py-3.5 font-medium">
                      {p.months} {p.months === 1 ? 'Month' : 'Months'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3.5 pr-4 font-mono text-xs uppercase text-[var(--ink-muted)]">
                    Discount
                  </td>
                  {comparedPlans.map((p) => (
                    <td key={p.plan_id} className="px-4 py-3.5 font-mono text-[var(--accent)]">
                      {p.discount}%
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3.5 pr-4 font-mono text-xs uppercase text-[var(--ink-muted)]">
                    Total Payable
                  </td>
                  {comparedPlans.map((p) => (
                    <td key={p.plan_id} className="px-4 py-3.5 font-display text-2xl">
                      {formatINR(getDiscountedPrice(p.price, p.discount))}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3.5 pr-4 font-mono text-xs uppercase text-[var(--ink-muted)]">
                    Effective / Month
                  </td>
                  {comparedPlans.map((p) => (
                    <td key={p.plan_id} className="px-4 py-3.5 font-mono">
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
                  {comparedPlans.map((p) => (
                    <td key={p.plan_id} className="px-4 py-3.5 align-top">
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
        )}
      </section>
    </div>
  );
}
