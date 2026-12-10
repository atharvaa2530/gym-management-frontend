import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Download,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import { EmptyState, LoadingState } from '../components/StateFeedback';
import { useForgeData } from '../context/ForgeContext';
import { downloadPaymentReceipt } from '../utils/export';
import { formatINR, getDiscountedPrice, getTodayISO } from '../utils/formatters';
import { ROUTES } from '../utils/routes';

const EMPTY_FORM = {
  step: 1,
  full_name: '',
  phone_no: '',
  email_id: '',
  gender: 'male',
  plan_id: 2,
  start_date: getTodayISO(),
  goal: 'Strength',
  pay_mode: 'UPI Demo',
};

export default function JoinPage() {
  const [searchParams] = useSearchParams();
  const {
    membershipPlans,
    joinDraft,
    setJoinDraft,
    resetJoinDraft,
    enrollNewMember,
    apiLoading,
    refreshClubData,
  } = useForgeData();

  const urlPlanId = searchParams.get('planId');
  const urlGoal = searchParams.get('goal');

  const [form, setForm] = useState(() => ({
    ...EMPTY_FORM,
    ...(joinDraft || {}),
    ...(urlPlanId ? { plan_id: Number(urlPlanId) } : {}),
    ...(urlGoal ? { goal: urlGoal } : {}),
  }));
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [completedReceipt, setCompletedReceipt] = useState(null);
  const [showResumeBanner, setShowResumeBanner] = useState(
    Boolean(joinDraft && (joinDraft.full_name || joinDraft.email_id || joinDraft.step > 1))
  );

  // Auto-save half-filled draft on every change
  useEffect(() => {
    if (!completedReceipt) {
      setJoinDraft(form);
    }
  }, [form, completedReceipt, setJoinDraft]);

  const selectedPlan =
    membershipPlans.find((p) => p.plan_id === Number(form.plan_id)) ||
    membershipPlans[1] ||
    membershipPlans[0];
  const payable = selectedPlan
    ? getDiscountedPrice(selectedPlan.price, selectedPlan.discount)
    : 0;

  const validateStep = (stepNumber) => {
    const nextErrors = {};
    if (stepNumber === 1) {
      if (!form.full_name.trim() || form.full_name.trim().length < 2) {
        nextErrors.full_name = 'Enter your full name (at least 2 characters).';
      }
      if (!/^\d{10}$/.test(form.phone_no.trim())) {
        nextErrors.phone_no = 'Enter a valid 10-digit phone number.';
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email_id.trim())) {
        nextErrors.email_id = 'Enter a valid email address.';
      }
    }
    if (stepNumber === 2) {
      if (!form.plan_id) nextErrors.plan_id = 'Select a membership plan.';
      if (!form.start_date) nextErrors.start_date = 'Pick a start date.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(form.step)) {
      setForm((prev) => ({ ...prev, step: Math.min(3, prev.step + 1) }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitError('');
    if (!validateStep(1) || !validateStep(2)) return;
    const result = enrollNewMember(form);
    if (!result?.ok) {
      setSubmitError(result?.message || 'Unable to submit enrollment right now.');
      return;
    }
    setCompletedReceipt(result);
    setShowResumeBanner(false);
  };

  const handleClearDraft = () => {
    resetJoinDraft();
    setForm({ ...EMPTY_FORM });
    setShowResumeBanner(false);
    setErrors({});
    setSubmitError('');
  };

  if (apiLoading && membershipPlans.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
        <LoadingState label="Loading membership plans..." />
      </div>
    );
  }

  if (membershipPlans.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
        <EmptyState
          title="Enrollment Unavailable"
          description="No membership plans are loaded yet. Connect your backend API or enable seed data to enroll."
          actionLabel="Retry Loading Plans"
          onAction={() => refreshClubData()}
        />
      </div>
    );
  }

  if (completedReceipt) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <div className="rounded-[2rem] border-2 border-[var(--accent)] bg-[var(--surface)] p-8 text-center sm:p-12">
          <span className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-ink)]">
            <CheckCircle2 className="h-8 w-8" />
          </span>
          <p className="mt-5 font-mono text-xs uppercase tracking-[0.22em] text-[var(--accent)]">
            DEMO ENROLLMENT COMPLETE
          </p>
          <h1 className="mt-2 font-display text-5xl uppercase">
            WELCOME TO FORGE HOUSE, {completedReceipt.member.full_name.split(' ')[0]}!
          </h1>
          <p className="mt-3 text-sm text-[var(--ink-muted)]">
            Member #{completedReceipt.member.member_id} activated on{' '}
            <strong>{completedReceipt.plan.plan_name}</strong> until{' '}
            <strong>{completedReceipt.subscription.end_date}</strong>.
          </p>

          <div className="mt-8 grid gap-3 rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-5 text-left text-sm sm:grid-cols-2">
            <div>
              <p className="font-mono text-[10px] uppercase text-[var(--ink-muted)]">Payment ID</p>
              <p className="font-semibold">#{completedReceipt.payment.payment_id}</p>
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase text-[var(--ink-muted)]">Amount Paid</p>
              <p className="font-semibold text-[var(--accent)]">
                {formatINR(completedReceipt.payment.amount)} ({completedReceipt.payment.pay_mode})
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to={ROUTES.MEMBER_DASHBOARD}
              className="rounded-full bg-[var(--accent)] px-6 py-3.5 font-mono text-xs font-bold uppercase tracking-wider text-[var(--accent-ink)]"
            >
              Open Member Dashboard
            </Link>
            <button
              type="button"
              onClick={() => downloadPaymentReceipt(completedReceipt)}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg)] px-5 py-3.5 font-mono text-xs uppercase tracking-wider text-[var(--ink)]"
            >
              <Download className="h-4 w-4 text-[var(--accent)]" />
              <span>Download Receipt</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      <div className="grid items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Left Full-Bleed Video Showcase with Content Overlay */}
        <div className="lg:col-span-5">
          <div className="relative flex min-h-[460px] flex-col justify-end overflow-hidden rounded-[2rem] border border-[var(--border-strong)] bg-[#0E0F0D] shadow-2xl shadow-black/40 lg:h-full lg:min-h-[540px]">
            <video
              src="/videos/join-athlete.mp4"
              poster="/images/gym-04.jpg"
              autoPlay
              loop
              muted
              playsInline
              preload="metadata"
              aria-hidden="true"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0E0F0D]/95 via-[#0E0F0D]/60 to-[#0E0F0D]/20"
              aria-hidden="true"
            />

            <div className="relative z-10 p-6 sm:p-7">
              <span className="inline-block rounded-full border border-[var(--accent)]/40 bg-[#0E0F0D]/65 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--accent)] backdrop-blur-md">
                MULTI-STEP REGISTRATION
              </span>
              <h1 className="mt-3 font-display text-4xl uppercase leading-none text-[#F4F1E8] sm:text-5xl">
                JOIN FORGE HOUSE
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed text-[#F4F1E8]/80">
                Progress saves automatically in your browser. If you close halfway, your draft
                resumes cleanly right where you stopped.
              </p>

              {/* Step Indicator */}
              <div className="mt-5 space-y-2.5">
                {[
                  { n: 1, title: 'Athlete Profile' },
                  { n: 2, title: 'Plan & Training Goal' },
                  { n: 3, title: 'Demo Checkout & Confirm' },
                ].map((s) => (
                  <div
                    key={s.n}
                    className={`flex items-center justify-between rounded-2xl border px-4 py-3 font-mono text-xs uppercase backdrop-blur-md transition-colors ${
                      form.step === s.n
                        ? 'border-[var(--accent)] bg-[#0E0F0D]/75 text-[var(--accent)] shadow-[0_0_24px_-8px_var(--glow)]'
                        : form.step > s.n
                          ? 'border-white/25 bg-[#0E0F0D]/65 text-[#F4F1E8]'
                          : 'border-white/15 bg-[#0E0F0D]/45 text-[#F4F1E8]/70'
                    }`}
                  >
                    <span>
                      0{s.n}. {s.title}
                    </span>
                    <span className="font-bold">
                      {form.step > s.n ? 'DONE' : form.step === s.n ? 'ACTIVE' : 'NEXT'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Form Wizard */}
        <div className="lg:col-span-7">
          {showResumeBanner && (
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--accent)]/60 bg-[var(--accent)]/10 px-4 py-3 text-xs">
              <span className="font-mono text-[var(--accent)]">
                RESUMED SAVED DRAFT (STEP {form.step} OF 3)
              </span>
              <button
                type="button"
                onClick={handleClearDraft}
                className="inline-flex items-center gap-1.5 font-mono uppercase text-[var(--ink)] hover:text-[var(--accent)]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Start Fresh</span>
              </button>
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="rounded-[2rem] border border-[var(--border-strong)] bg-[var(--surface)] p-6 sm:p-8"
          >
            {submitError && (
              <div
                role="alert"
                className="mb-5 rounded-2xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-300"
              >
                {submitError}
              </div>
            )}
            {form.step === 1 && (
              <div className="space-y-5">
                <h2 className="font-display text-3xl uppercase">01 // ATHLETE DETAILS</h2>

                <div>
                  <label className="block font-mono text-xs uppercase text-[var(--ink-muted)]">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={form.full_name}
                    onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                    placeholder="e.g. Vikramaditya Rao"
                    className="mt-1.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-4 py-3 text-sm text-[var(--ink)]"
                  />
                  {errors.full_name && (
                    <p className="mt-1 text-xs text-rose-400">{errors.full_name}</p>
                  )}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block font-mono text-xs uppercase text-[var(--ink-muted)]">
                      Phone Number (10 digits) *
                    </label>
                    <input
                      type="tel"
                      maxLength={10}
                      value={form.phone_no}
                      onChange={(e) => setForm({ ...form, phone_no: e.target.value })}
                      placeholder="98XXXXXXXX"
                      className="mt-1.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-4 py-3 text-sm text-[var(--ink)]"
                    />
                    {errors.phone_no && (
                      <p className="mt-1 text-xs text-rose-400">{errors.phone_no}</p>
                    )}
                  </div>

                  <div>
                    <label className="block font-mono text-xs uppercase text-[var(--ink-muted)]">
                      Gender *
                    </label>
                    <select
                      value={form.gender}
                      onChange={(e) => setForm({ ...form, gender: e.target.value })}
                      className="mt-1.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-4 py-3 text-sm text-[var(--ink)]"
                    >
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-xs uppercase text-[var(--ink-muted)]">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    value={form.email_id}
                    onChange={(e) => setForm({ ...form, email_id: e.target.value })}
                    placeholder="athlete@example.com"
                    className="mt-1.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-4 py-3 text-sm text-[var(--ink)]"
                  />
                  {errors.email_id && (
                    <p className="mt-1 text-xs text-rose-400">{errors.email_id}</p>
                  )}
                </div>
              </div>
            )}

            {form.step === 2 && (
              <div className="space-y-5">
                <h2 className="font-display text-3xl uppercase">02 // PLAN &amp; GOAL</h2>

                <div>
                  <label className="block font-mono text-xs uppercase text-[var(--ink-muted)]">
                    Membership Plan
                  </label>
                  <div className="mt-2 grid gap-3 sm:grid-cols-2">
                    {membershipPlans.map((plan) => {
                      const active = Number(form.plan_id) === plan.plan_id;
                      const net = getDiscountedPrice(plan.price, plan.discount);
                      return (
                        <button
                          key={plan.plan_id}
                          type="button"
                          onClick={() => setForm({ ...form, plan_id: plan.plan_id })}
                          className={`rounded-2xl border p-4 text-left transition-colors ${
                            active
                              ? 'border-[var(--accent)] bg-[var(--accent)]/10'
                              : 'border-[var(--border)] bg-[var(--bg)]'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-display text-xl">{plan.plan_name}</span>
                            {plan.discount > 0 && (
                              <span className="font-mono text-[10px] text-[var(--accent)]">
                                -{plan.discount}%
                              </span>
                            )}
                          </div>
                          <p className="mt-1 font-mono text-sm text-[var(--accent)]">
                            {formatINR(net)} / {plan.months}m
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block font-mono text-xs uppercase text-[var(--ink-muted)]">
                      Start Date
                    </label>
                    <input
                      type="date"
                      value={form.start_date}
                      onChange={(e) => setForm({ ...form, start_date: e.target.value })}
                      className="mt-1.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-4 py-3 text-sm text-[var(--ink)]"
                    />
                  </div>

                  <div>
                    <label className="block font-mono text-xs uppercase text-[var(--ink-muted)]">
                      Primary Goal
                    </label>
                    <select
                      value={form.goal}
                      onChange={(e) => setForm({ ...form, goal: e.target.value })}
                      className="mt-1.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-4 py-3 text-sm text-[var(--ink)]"
                    >
                      <option value="Strength">Strength</option>
                      <option value="Hypertrophy">Hypertrophy</option>
                      <option value="Fat Loss">Fat Loss</option>
                      <option value="Conditioning">Conditioning</option>
                      <option value="Mobility">Mobility</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {form.step === 3 && (
              <div className="space-y-5">
                <h2 className="font-display text-3xl uppercase">03 // DEMO CHECKOUT</h2>

                <div className="flex items-start gap-3 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg)] p-4 text-xs text-[var(--ink-muted)]">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
                  <span>
                    Frontend demo mode: no real card numbers, UPI credentials, or passwords are
                    collected or stored.
                  </span>
                </div>

                <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-5 text-sm space-y-2">
                  <div className="flex justify-between">
                    <span className="text-[var(--ink-muted)]">Athlete</span>
                    <span className="font-medium">{form.full_name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--ink-muted)]">Selected Plan</span>
                    <span className="font-medium">{selectedPlan?.plan_name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--ink-muted)]">Goal Track</span>
                    <span className="font-medium">{form.goal}</span>
                  </div>
                  <div className="flex justify-between border-t border-[var(--border)] pt-3">
                    <span className="font-mono text-xs uppercase">Total (Demo)</span>
                    <span className="font-display text-3xl text-[var(--accent)]">
                      {formatINR(payable)}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-xs uppercase text-[var(--ink-muted)]">
                    Demo Payment Method
                  </label>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {['UPI Demo', 'Card Demo', 'Desk Cash Demo'].map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setForm({ ...form, pay_mode: mode })}
                        className={`rounded-xl border py-2.5 font-mono text-xs uppercase ${
                          form.pay_mode === mode
                            ? 'border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--accent)]'
                            : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink-muted)]'
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div className="mt-8 flex items-center justify-between border-t border-[var(--border)] pt-6">
              {form.step > 1 ? (
                <button
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, step: prev.step - 1 }))}
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] px-5 py-3 font-mono text-xs uppercase text-[var(--ink)]"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Back</span>
                </button>
              ) : (
                <span />
              )}

              {form.step < 3 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-6 py-3 font-mono text-xs font-bold uppercase tracking-wider text-[var(--accent-ink)]"
                >
                  <span>Continue</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-7 py-3.5 font-mono text-xs font-bold uppercase tracking-wider text-[var(--accent-ink)]"
                >
                  <span>Activate Membership</span>
                  <CheckCircle2 className="h-4 w-4" />
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
