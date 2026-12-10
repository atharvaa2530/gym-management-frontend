import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Check, Scale, X } from 'lucide-react';
import { EmptyState, LoadingState } from '../components/StateFeedback';
import { useForgeData } from '../context/ForgeContext';
import { formatINR, getDiscountedPrice } from '../utils/formatters';
import { ROUTES } from '../utils/routes';

export default function MembershipPage() {
  const { membershipPlans, apiLoading, refreshClubData } = useForgeData();
  const [compareIds, setCompareIds] = useState([1, 2, 3]);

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

  const comparedPlans = membershipPlans.filter((p) => compareIds.includes(p.plan_id));

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="flex flex-col justify-between gap-6 border-b border-[var(--border)] pb-8 lg:flex-row lg:items-end">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.22em] text-[var(--accent)]">
            TRANSPARENT TIERS // MEMBERSHIP_PLAN
          </span>
          <h1 className="mt-2 font-display text-5xl uppercase tracking-wide sm:text-7xl">
            MEMBERSHIP &amp; PRICING
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-[var(--ink-muted)] sm:text-base">
            Every tier includes full floor access from 05:00 to 23:00. Select up to{' '}
            <strong className="text-[var(--ink)]">3 plans</strong> to compare benefits and
            effective monthly rate side by side.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-2 font-mono text-xs uppercase text-[var(--accent)]">
          <Scale className="h-4 w-4" />
          <span>Comparing {comparedPlans.length} / 3 Plans</span>
        </div>
      </div>

      {/* Plan Cards */}
      {apiLoading && membershipPlans.length === 0 ? (
        <div className="mt-10">
          <LoadingState label="Loading membership plans..." />
        </div>
      ) : membershipPlans.length === 0 ? (
        <div className="mt-10">
          <EmptyState
            title="No Membership Plans Available"
            description="No active membership tiers were returned from the backend."
            actionLabel="Retry Loading Plans"
            onAction={() => refreshClubData()}
          />
        </div>
      ) : (
        <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        {membershipPlans.map((plan) => {
          const finalPrice = getDiscountedPrice(plan.price, plan.discount);
          const perMonth = Math.round(finalPrice / plan.months);
          const isCompared = compareIds.includes(plan.plan_id);

          return (
            <article
              key={plan.plan_id}
              className={`flex flex-col rounded-[2rem] border p-6 transition-all ${
                plan.featured
                  ? 'border-2 border-[var(--accent)] bg-[var(--surface-elevated)] shadow-2xl'
                  : 'border-[var(--border-strong)] bg-[var(--surface)]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`rounded-full px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest ${
                    plan.featured
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                      : 'border border-[var(--border)] bg-[var(--bg)] text-[var(--ink-muted)]'
                  }`}
                >
                  {plan.badge}
                </span>
                {plan.discount > 0 && (
                  <span className="font-mono text-xs font-bold text-[var(--accent)]">
                    -{plan.discount}% OFF
                  </span>
                )}
              </div>

              <h2 className="mt-5 font-display text-3xl uppercase tracking-wide text-[var(--ink)]">
                {plan.plan_name}
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[var(--ink-muted)]">
                {plan.details}
              </p>

              <div className="mt-6">
                <div className="flex items-baseline gap-2">
                  <span className="font-display text-4xl text-[var(--accent)]">
                    {formatINR(finalPrice)}
                  </span>
                  {plan.discount > 0 && (
                    <span className="font-mono text-xs text-[var(--ink-muted)] line-through">
                      {formatINR(plan.price)}
                    </span>
                  )}
                </div>
                <p className="mt-1 font-mono text-[11px] uppercase text-[var(--ink-muted)]">
                  {plan.months} {plan.months === 1 ? 'Month' : 'Months'} •{' '}
                  {formatINR(perMonth)}/mo effective
                </p>
              </div>

              <ul className="mt-6 flex-1 space-y-2.5 border-t border-[var(--border)] pt-5">
                {(plan.features || []).map((feat) => (
                  <li key={feat} className="flex items-start gap-2 text-xs text-[var(--ink)]/90">
                    <Check
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent)]"
                      aria-hidden="true"
                    />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-6 space-y-2.5">
                <Link
                  to={`${ROUTES.JOIN}?planId=${plan.plan_id}`}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] py-3 font-mono text-xs font-bold uppercase tracking-wider text-[var(--accent-ink)]"
                >
                  <span>Choose Plan</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>

                <button
                  type="button"
                  onClick={() => toggleCompare(plan.plan_id)}
                  className={`inline-flex w-full items-center justify-center gap-2 rounded-full border py-2.5 font-mono text-[11px] uppercase tracking-wider transition-colors ${
                    isCompared
                      ? 'border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--accent)]'
                      : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {isCompared ? 'In Comparison ✓' : '+ Compare Plan'}
                </button>
              </div>
            </article>
          );
        })}
        </div>
      )}

      {/* Side-by-Side Comparison Matrix (Up to 3 Plans) */}
      <section className="mt-14 rounded-[2rem] border border-[var(--border-strong)] bg-[var(--surface)] p-6 sm:p-8">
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
