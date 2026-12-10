import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  CreditCard,
  Download,
  Lock,
  Receipt,
  ShieldAlert,
  ShieldCheck,
  User,
} from 'lucide-react';
import { useForgeData } from '../context/ForgeContext';
import { downloadCSV, downloadPaymentReceipt } from '../utils/export';
import { formatINR, getDiscountedPrice } from '../utils/formatters';
import { ROUTES } from '../utils/routes';

const ADDONS = [
  { id: 'pt-4', label: '1-on-1 Barbell Technique Pack (4 Sessions)', price: 3200 },
  { id: 'macro-consult', label: 'Dietitian Custom Macro Audit', price: 1499 },
  { id: 'locker-6m', label: 'Private Gear Locker (6 Months)', price: 1800 },
];

export default function PaymentPage() {
  const {
    members,
    membershipPlans,
    events,
    payments,
    demoAuth,
    recordDemoPayment,
  } = useForgeData();

  const staffUser = demoAuth.staffUser;
  const loggedInMember = members.find((m) => m.member_id === demoAuth.memberId);
  const canViewAllPayments =
    staffUser && (staffUser.role === 'admin' || staffUser.role === 'reception');

  const [category, setCategory] = useState('plan');
  const [memberIdInput, setMemberIdInput] = useState(
    () => String(demoAuth.memberId || '1001')
  );
  const [selectedPlanId, setSelectedPlanId] = useState(2);
  const [selectedEventId, setSelectedEventId] = useState(1);
  const [selectedAddonId, setSelectedAddonId] = useState(ADDONS[0].id);
  const [payMode, setPayMode] = useState('UPI Demo');
  const [receipt, setReceipt] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const targetMemberId = loggedInMember
    ? loggedInMember.member_id
    : Number(memberIdInput);

  const selectedPlan =
    membershipPlans.find((p) => p.plan_id === Number(selectedPlanId)) ||
    membershipPlans[0];
  const selectedEvent =
    events.find((e) => e.event_id === Number(selectedEventId)) || events[0];
  const selectedAddon = ADDONS.find((a) => a.id === selectedAddonId) || ADDONS[0];

  const payableAmount = useMemo(() => {
    if (category === 'plan') {
      return getDiscountedPrice(selectedPlan?.price, selectedPlan?.discount);
    }
    if (category === 'event') {
      return Number(selectedEvent?.fee || 0);
    }
    return selectedAddon.price;
  }, [category, selectedPlan, selectedEvent, selectedAddon]);

  const visiblePayments = useMemo(() => {
    if (canViewAllPayments) return payments;
    if (loggedInMember) {
      return payments.filter((p) => p.member_id === loggedInMember.member_id);
    }
    return [];
  }, [canViewAllPayments, loggedInMember, payments]);

  const handleCheckout = (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (payableAmount <= 0) {
      setErrorMsg('Selected event is free entry—no payment required.');
      return;
    }

    const note =
      category === 'plan'
        ? `Renewal: ${selectedPlan?.plan_name}`
        : category === 'event'
          ? `Event Fee: ${selectedEvent?.title}`
          : `Add-on: ${selectedAddon.label}`;

    const res = recordDemoPayment({
      member_id: targetMemberId,
      plan_id: category === 'plan' ? selectedPlan?.plan_id : null,
      amount: payableAmount,
      pay_mode: payMode,
      note,
    });

    if (!res.ok) {
      setErrorMsg(
        res.message ||
          'Member ID not found. Use a demo ID (e.g. 1001) or sign up via Join first.'
      );
      return;
    }

    setReceipt(res);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="flex flex-col justify-between gap-6 border-b border-[var(--border)] pb-8 lg:flex-row lg:items-end">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.22em] text-[var(--accent)]">
            BILLING &amp; RECEIPTS // PAYMENT TABLE
          </span>
          <h1 className="mt-2 font-display text-5xl uppercase tracking-wide sm:text-7xl">
            PAYMENTS &amp; RENEWALS
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-[var(--ink-muted)] sm:text-base">
            Settle membership renewals, event entry fees, or coaching add-ons in demo mode and
            download instant receipts. Private payment records remain locked behind login.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            to={ROUTES.MEMBER_DASHBOARD}
            className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-2.5 font-mono text-xs uppercase text-[var(--ink)] hover:border-[var(--accent)]"
          >
            <User className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span>{loggedInMember ? loggedInMember.full_name : 'Member Login'}</span>
          </Link>
          <Link
            to={ROUTES.ADMIN_DASHBOARD}
            className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-2.5 font-mono text-xs uppercase text-[var(--ink)] hover:border-[var(--accent)]"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span>{staffUser ? `${staffUser.roleLabel}` : 'Staff Login'}</span>
          </Link>
        </div>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        {/* Left: Demo Payment Checkout */}
        <div className="lg:col-span-6">
          <form
            onSubmit={handleCheckout}
            className="rounded-[2rem] border border-[var(--border-strong)] bg-[var(--surface)] p-6 sm:p-8"
          >
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-display text-3xl uppercase">
                <CreditCard className="h-6 w-6 text-[var(--accent)]" />
                <span>DEMO CHECKOUT</span>
              </h2>
              <span className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1 font-mono text-[10px] uppercase text-[var(--accent)]">
                SAFE SANDBOX
              </span>
            </div>

            <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-3.5 text-xs text-[var(--ink-muted)]">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
              <span>
                Frontend demo simulator only—never enter real card numbers, CVVs, or bank
                passwords.
              </span>
            </div>

            {/* Payment Category */}
            <div className="mt-6 grid grid-cols-3 gap-2">
              {[
                { id: 'plan', label: 'Plan Renewal' },
                { id: 'event', label: 'Event Fee' },
                { id: 'addon', label: 'Coaching Add-on' },
              ].map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`rounded-xl border py-2.5 font-mono text-[11px] uppercase tracking-wider ${
                    category === cat.id
                      ? 'border-[var(--accent)] bg-[var(--accent)] font-bold text-[var(--accent-ink)]'
                      : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink-muted)]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Member Selector (privacy-safe!) */}
            <div className="mt-5">
              <label className="block font-mono text-xs uppercase text-[var(--ink-muted)]">
                Member Account
              </label>
              {loggedInMember ? (
                <div className="mt-1.5 rounded-xl border border-[var(--accent)]/50 bg-[var(--bg)] px-4 py-3 text-sm font-medium">
                  {loggedInMember.full_name} (#{loggedInMember.member_id})
                </div>
              ) : canViewAllPayments ? (
                <select
                  value={memberIdInput}
                  onChange={(e) => setMemberIdInput(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-4 py-3 text-sm text-[var(--ink)]"
                >
                  {members.map((m) => (
                    <option key={m.member_id} value={m.member_id}>
                      #{m.member_id} — {m.full_name}
                    </option>
                  ))}
                </select>
              ) : (
                <div className="mt-1.5 flex gap-2">
                  <input
                    type="number"
                    value={memberIdInput}
                    onChange={(e) => setMemberIdInput(e.target.value)}
                    placeholder="Enter Member ID (e.g. 1001)"
                    className="flex-1 rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-4 py-3 text-sm text-[var(--ink)]"
                  />
                  <Link
                    to={ROUTES.JOIN}
                    className="inline-flex items-center rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-4 font-mono text-xs uppercase hover:border-[var(--accent)]"
                  >
                    New? Join
                  </Link>
                </div>
              )}
            </div>

            {/* Item Selector */}
            <div className="mt-5">
              {category === 'plan' && (
                <label className="block">
                  <span className="font-mono text-xs uppercase text-[var(--ink-muted)]">
                    Select Membership Tier
                  </span>
                  <select
                    value={selectedPlanId}
                    onChange={(e) => setSelectedPlanId(Number(e.target.value))}
                    className="mt-1.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-4 py-3 text-sm text-[var(--ink)]"
                  >
                    {membershipPlans.map((p) => (
                      <option key={p.plan_id} value={p.plan_id}>
                        {p.plan_name} ({p.months}m) —{' '}
                        {formatINR(getDiscountedPrice(p.price, p.discount))}
                      </option>
                    ))}
                  </select>
                </label>
              )}

              {category === 'event' && (
                <label className="block">
                  <span className="font-mono text-xs uppercase text-[var(--ink-muted)]">
                    Select Club Event
                  </span>
                  <select
                    value={selectedEventId}
                    onChange={(e) => setSelectedEventId(Number(e.target.value))}
                    className="mt-1.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-4 py-3 text-sm text-[var(--ink)]"
                  >
                    {events.map((ev) => (
                      <option key={ev.event_id} value={ev.event_id}>
                        {ev.title} ({ev.event_date}) —{' '}
                        {ev.fee === 0 ? 'FREE' : formatINR(ev.fee)}
                      </option>
                    ))}
                  </select>
                </label>
              )}

              {category === 'addon' && (
                <label className="block">
                  <span className="font-mono text-xs uppercase text-[var(--ink-muted)]">
                    Select Coaching / Facility Add-on
                  </span>
                  <select
                    value={selectedAddonId}
                    onChange={(e) => setSelectedAddonId(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-4 py-3 text-sm text-[var(--ink)]"
                  >
                    {ADDONS.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.label} — {formatINR(a.price)}
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </div>

            {/* Pay Mode */}
            <div className="mt-5">
              <span className="block font-mono text-xs uppercase text-[var(--ink-muted)]">
                Payment Mode (Demo)
              </span>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {['UPI Demo', 'Card Demo', 'NetBank Demo', 'Desk Cash'].map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setPayMode(mode)}
                    className={`rounded-xl border py-2.5 font-mono text-[11px] uppercase ${
                      payMode === mode
                        ? 'border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--accent)]'
                        : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink-muted)]'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            {/* Total */}
            <div className="mt-6 flex items-center justify-between rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-5 py-4">
              <span className="font-mono text-xs uppercase text-[var(--ink-muted)]">
                Amount Due
              </span>
              <span className="font-display text-4xl text-[var(--accent)]">
                {payableAmount === 0 ? 'FREE' : formatINR(payableAmount)}
              </span>
            </div>

            {errorMsg && (
              <p className="mt-3 text-xs text-rose-400">{errorMsg}</p>
            )}

            <button
              type="submit"
              className="mt-6 w-full rounded-full bg-[var(--accent)] py-4 font-mono text-xs font-bold uppercase tracking-wider text-[var(--accent-ink)]"
            >
              Confirm Demo Payment &amp; Issue Receipt
            </button>
          </form>

          {receipt && (
            <div className="mt-6 rounded-3xl border-2 border-[var(--accent)] bg-[var(--surface)] p-6">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-7 w-7 text-[var(--accent)]" />
                  <div>
                    <p className="font-mono text-xs uppercase text-[var(--accent)]">
                      Payment #{receipt.payment.payment_id} Confirmed
                    </p>
                    <p className="font-display text-2xl uppercase">
                      {formatINR(receipt.payment.amount)} • {receipt.payment.pay_mode}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => downloadPaymentReceipt(receipt)}
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-4 py-2.5 font-mono text-xs font-bold uppercase text-[var(--accent-ink)]"
                >
                  <Download className="h-4 w-4" />
                  <span>Receipt</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right: Protected Payment Ledger */}
        <div className="lg:col-span-6">
          <div className="h-full rounded-[2rem] border border-[var(--border-strong)] bg-[var(--surface)] p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
              <h2 className="flex items-center gap-2 font-display text-3xl uppercase">
                <Receipt className="h-6 w-6 text-[var(--accent)]" />
                <span>
                  {canViewAllPayments
                    ? 'CLUB PAYMENT LEDGER'
                    : loggedInMember
                      ? 'YOUR RECEIPTS'
                      : 'PROTECTED RECEIPTS'}
                </span>
              </h2>
              {canViewAllPayments && visiblePayments.length > 0 && (
                <button
                  type="button"
                  onClick={() => downloadCSV('forge-house-payments.csv', visiblePayments)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg)] px-3.5 py-2 font-mono text-[11px] uppercase hover:border-[var(--accent)]"
                >
                  <Download className="h-3.5 w-3.5 text-[var(--accent)]" />
                  <span>CSV</span>
                </button>
              )}
            </div>

            {!loggedInMember && !canViewAllPayments ? (
              <div className="mt-10 flex flex-col items-center rounded-3xl border border-[var(--border)] bg-[var(--bg)] p-8 text-center">
                <Lock className="h-10 w-10 text-[var(--accent)]" />
                <h3 className="mt-4 font-display text-3xl uppercase">
                  SIGN IN TO VIEW PAYMENT HISTORY
                </h3>
                <p className="mt-2 max-w-sm text-sm text-[var(--ink-muted)]">
                  To keep member and payment records off public pages, log in as a Member or
                  Reception/Admin staff to view invoices and download receipts.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <Link
                    to={ROUTES.MEMBER_DASHBOARD}
                    className="rounded-full bg-[var(--accent)] px-5 py-2.5 font-mono text-xs font-bold uppercase text-[var(--accent-ink)]"
                  >
                    Member Login
                  </Link>
                  <Link
                    to={ROUTES.ADMIN_DASHBOARD}
                    className="rounded-full border border-[var(--border-strong)] px-5 py-2.5 font-mono text-xs uppercase"
                  >
                    Staff Login
                  </Link>
                </div>
              </div>
            ) : (
              <div className="mt-5 space-y-3 max-h-[540px] overflow-y-auto pr-1">
                {visiblePayments.map((pay) => {
                  const m = members.find((mem) => mem.member_id === pay.member_id);
                  const plan = membershipPlans.find((p) => p.plan_id === 2);
                  return (
                    <div
                      key={pay.payment_id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4"
                    >
                      <div>
                        <p className="font-mono text-[11px] uppercase text-[var(--accent)]">
                          #{pay.payment_id} • {pay.pay_mode} • {pay.status}
                        </p>
                        <p className="mt-0.5 text-sm font-semibold">
                          {m?.full_name || `Member #${pay.member_id}`} —{' '}
                          <span className="text-[var(--accent)]">{formatINR(pay.amount)}</span>
                        </p>
                        <p className="text-xs text-[var(--ink-muted)]">
                          {pay.pay_date} {pay.note ? `• ${pay.note}` : ''}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          downloadPaymentReceipt({
                            payment: pay,
                            member: m,
                            plan,
                          })
                        }
                        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] px-3.5 py-2 font-mono text-[11px] uppercase hover:border-[var(--accent)]"
                      >
                        <Download className="h-3.5 w-3.5 text-[var(--accent)]" />
                        <span>Receipt</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
