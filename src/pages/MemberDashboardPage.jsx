import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Expand,
  Flame,
  LogOut,
  Plus,
  QrCode,
  Utensils,
  X,
} from 'lucide-react';
import AuthPortal from '../components/AuthPortal';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useForgeData } from '../context/ForgeContext';
import { NUTRITION_VISUAL_GUIDES } from '../data';
import { downloadPaymentReceipt } from '../utils/export';
import {
  computeStreakDays,
  daysBetween,
  formatINR,
  getTodayISO,
} from '../utils/formatters';
import { ROUTES } from '../utils/routes';

function DeterministicQR({ seedText }) {
  const cells = 11;
  const grid = [];
  for (let r = 0; r < cells; r++) {
    for (let c = 0; c < cells; c++) {
      const isCorner =
        (r < 3 && c < 3) || (r < 3 && c >= cells - 3) || (r >= cells - 3 && c < 3);
      const hash =
        (seedText.charCodeAt((r * cells + c) % seedText.length) + r * 7 + c * 13) % 3;
      if (isCorner || hash === 0) {
        grid.push({ r, c });
      }
    }
  }
  return (
    <svg viewBox="0 0 110 110" className="h-36 w-36 rounded-2xl bg-[#F4F1E8] p-2">
      {grid.map(({ r, c }) => (
        <rect
          key={`${r}-${c}`}
          x={c * 10}
          y={r * 10}
          width="8.5"
          height="8.5"
          rx="1.5"
          fill="#0E0F0D"
        />
      ))}
    </svg>
  );
}

export default function MemberDashboardPage() {
  const {
    members,
    memberMemberships,
    membershipPlans,
    attendance,
    memberWorkouts,
    workoutPlans,
    membersDiets,
    dietPlans,
    payments,
    trainers,
    demoAuth,
    setDemoAuth,
    checkInMember,
    workoutChecklist,
    setWorkoutChecklist,
    proteinLog,
    setProteinLog,
    memberPrs,
    setMemberPrs,
  } = useForgeData();

  const [mealInput, setMealInput] = useState('');
  const [proteinInput, setProteinInput] = useState('30');
  const [prLift, setPrLift] = useState('Deadlift');
  const [prWeight, setPrWeight] = useState('185');
  const [guideModal, setGuideModal] = useState(null);
  const [checkToast, setCheckToast] = useState(null);

  const activeMember = members.find((m) => m.member_id === demoAuth.memberId);

  const activeSub = useMemo(() => {
    if (!activeMember) return null;
    return memberMemberships.find((s) => s.member_id === activeMember.member_id);
  }, [activeMember, memberMemberships]);

  const activePlan = useMemo(() => {
    if (!activeSub) return null;
    return membershipPlans.find((p) => p.plan_id === activeSub.plan_id);
  }, [activeSub, membershipPlans]);

  const memberAttendance = useMemo(() => {
    if (!activeMember) return [];
    return attendance
      .filter((a) => a.member_id === activeMember.member_id)
      .sort((a, b) => (a.visit_date > b.visit_date ? -1 : 1));
  }, [activeMember, attendance]);

  const assignedWorkoutLink = memberWorkouts.find(
    (mw) => mw.member_id === activeMember?.member_id
  );
  const assignedWorkout = workoutPlans.find(
    (w) => w.wplan_id === assignedWorkoutLink?.wplan_id
  );
  const assignedDietLink = membersDiets.find(
    (md) => md.member_id === activeMember?.member_id
  );
  const assignedDiet = dietPlans.find((d) => d.dplan_id === assignedDietLink?.dplan_id);
  const assignedCoach = trainers.find(
    (t) => t.trainer_id === assignedWorkoutLink?.trainer_id
  );
  const assignedDietitian =
    trainers.find((t) => t.trainer_id === assignedDietLink?.trainer_id) ||
    trainers.find((t) => t.trainer_id === 7);
  const memberPayments = payments.filter((p) => p.member_id === activeMember?.member_id);

  // Demo Login Gate
  if (!activeMember) {
    return <AuthPortal defaultRole="member" defaultMode="login" />;
  }

  const today = getTodayISO();
  const daysRemaining = activeSub ? daysBetween(today, activeSub.end_date) : 0;
  const isExpiringSoon = daysRemaining <= 14;
  const streakCount = computeStreakDays(attendance, activeMember.member_id);
  const openSessionToday = memberAttendance.find(
    (a) => a.visit_date === today && a.status === 'checked_in'
  );

  // 14-day Calendar Streak Strip
  const calendarDays = Array.from({ length: 14 }).map((_, idx) => {
    const d = new Date();
    d.setDate(d.getDate() - (13 - idx));
    const iso = d.toISOString().slice(0, 10);
    const visited = memberAttendance.some((a) => a.visit_date === iso);
    return { iso, label: d.getDate(), visited };
  });

  // Weekly Progress Chart Data
  const chartData = [
    { week: 'Wk 1', sessions: 3, target: 4 },
    { week: 'Wk 2', sessions: 4, target: 4 },
    { week: 'Wk 3', sessions: 3, target: 4 },
    { week: 'Current', sessions: Math.min(6, streakCount || 2), target: 4 },
  ];

  const exercises = (assignedWorkout?.exercises || '').split(';').map((s) => s.trim()).filter(Boolean);
  const memberChecklist = workoutChecklist[activeMember.member_id] || {};

  const toggleExercise = (ex) => {
    setWorkoutChecklist((prev) => ({
      ...prev,
      [activeMember.member_id]: {
        ...(prev[activeMember.member_id] || {}),
        [ex]: !memberChecklist[ex],
      },
    }));
  };

  const handleCheckIn = () => {
    const res = checkInMember(activeMember.member_id);
    if (res.ok) {
      setCheckToast(
        res.action === 'checked_in'
          ? 'Checked in on the floor! Streak updated.'
          : 'Checked out cleanly. Session logged.'
      );
    }
  };

  const handleAddProtein = (e) => {
    e.preventDefault();
    const g = Number(proteinInput || 0);
    if (!g) return;
    setProteinLog((prev) => ({
      date: today,
      grams: Number(prev.grams || 0) + g,
      meals: [...(prev.meals || []), `${mealInput.trim() || 'Protein Entry'} (+${g}g)`],
    }));
    setMealInput('');
  };

  const handleLogPr = (e) => {
    e.preventDefault();
    const w = Number(prWeight || 0);
    if (!w) return;
    setMemberPrs((prev) => [
      ...prev,
      { id: Date.now(), lift: prLift, weight: w, date: today },
    ]);
  };

  const proteinGoal = assignedDiet?.protein || 165;
  const proteinPct = Math.min(100, Math.round(((proteinLog.grams || 0) / proteinGoal) * 100));

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] pb-6">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.22em] text-[var(--accent)]">
            MEMBER DASHBOARD // #{activeMember.member_id}
          </span>
          <h1 className="mt-1 font-display text-5xl uppercase">{activeMember.full_name}</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleCheckIn}
            className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-3 font-mono text-xs font-bold uppercase tracking-wider text-[var(--accent-ink)]"
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>{openSessionToday ? 'Check Out Now' : 'Floor Check-In'}</span>
          </button>

          <Link
            to={ROUTES.PAYMENTS}
            className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-3 font-mono text-xs uppercase text-[var(--ink)] hover:border-[var(--accent)]"
          >
            <span>Payments</span>
          </Link>

          <button
            type="button"
            onClick={() => setDemoAuth((prev) => ({ ...prev, memberId: null }))}
            className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-3 font-mono text-xs uppercase text-[var(--ink)]"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {checkToast && (
        <div className="mt-4 rounded-2xl border border-[var(--accent)] bg-[var(--accent)]/10 px-4 py-3 font-mono text-xs text-[var(--accent)]">
          {checkToast}
        </div>
      )}

      {/* Expiry Alert Banner */}
      {isExpiringSoon && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-amber-400/60 bg-amber-400/10 p-5">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
            <div>
              <p className="font-mono text-xs font-bold uppercase text-amber-300">
                MEMBERSHIP EXPIRY ALERT
              </p>
              <p className="mt-0.5 text-sm text-[var(--ink)]">
                Your <strong>{activePlan?.plan_name}</strong> expires on{' '}
                <strong>{activeSub?.end_date}</strong> ({Math.max(0, daysRemaining)} days left).
              </p>
            </div>
          </div>
          <Link
            to={ROUTES.PAYMENTS}
            className="rounded-full bg-amber-300 px-5 py-2.5 font-mono text-xs font-bold uppercase text-[#0E0F0D]"
          >
            Renew / Pay Now
          </Link>
        </div>
      )}

      {/* Top KPI Row */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-3xl border border-[var(--border-strong)] bg-[var(--surface)] p-5">
          <p className="font-mono text-[10px] uppercase text-[var(--ink-muted)]">
            Active Plan
          </p>
          <p className="mt-1 font-display text-3xl text-[var(--ink)]">
            {activePlan?.plan_name || 'N/A'}
          </p>
          <p className="mt-1 font-mono text-xs text-[var(--accent)]">
            {Math.max(0, daysRemaining)} days left
          </p>
        </div>

        <div className="rounded-3xl border border-[var(--border-strong)] bg-[var(--surface)] p-5">
          <p className="font-mono text-[10px] uppercase text-[var(--ink-muted)]">
            Attendance Streak
          </p>
          <p className="mt-1 flex items-center gap-2 font-display text-3xl text-[var(--accent)]">
            <Flame className="h-6 w-6" />
            <span>{streakCount} VISITS</span>
          </p>
          <p className="mt-1 font-mono text-xs text-[var(--ink-muted)]">
            {memberAttendance.length} total check-ins
          </p>
        </div>

        <div className="rounded-3xl border border-[var(--border-strong)] bg-[var(--surface)] p-5">
          <p className="font-mono text-[10px] uppercase text-[var(--ink-muted)]">
            Assigned Coach
          </p>
          <p className="mt-1 font-display text-3xl text-[var(--ink)]">
            {assignedCoach?.trainer_name || 'Coach Viktor'}
          </p>
          <p className="mt-1 font-mono text-xs text-[var(--ink-muted)]">
            {assignedWorkout?.title}
          </p>
        </div>

        <div className="rounded-3xl border border-[var(--border-strong)] bg-[var(--surface)] p-5">
          <p className="font-mono text-[10px] uppercase text-[var(--ink-muted)]">
            Today&apos;s Protein
          </p>
          <p className="mt-1 font-display text-3xl text-[var(--ink)]">
            {proteinLog.grams}g / {proteinGoal}g
          </p>
          <p className="mt-1 font-mono text-xs text-[var(--accent)]">{proteinPct}% of target</p>
        </div>
      </div>

      {/* Main Grid: Streak Calendar + Progress Chart + QR Pass */}
      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        {/* 14-Day Attendance Streak Calendar */}
        <div className="rounded-3xl border border-[var(--border-strong)] bg-[var(--surface)] p-6 lg:col-span-5">
          <h2 className="font-display text-3xl uppercase">ATTENDANCE STREAK CALENDAR</h2>
          <p className="mt-1 text-xs text-[var(--ink-muted)]">
            Last 14 days on the Forge House floor
          </p>
          <div className="mt-5 grid grid-cols-7 gap-2">
            {calendarDays.map((day) => (
              <div
                key={day.iso}
                title={day.iso}
                className={`flex aspect-square flex-col items-center justify-center rounded-2xl border font-mono text-xs ${
                  day.visited
                    ? 'border-[var(--accent)] bg-[var(--accent)] font-bold text-[var(--accent-ink)]'
                    : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink-muted)]'
                }`}
              >
                <span>{day.label}</span>
              </div>
            ))}
          </div>

          {/* Progress Chart */}
          <div className="mt-8">
            <h3 className="font-mono text-xs uppercase tracking-wider text-[var(--ink-muted)]">
              Weekly Sessions vs Target
            </h3>
            <div className="mt-3 h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(244,241,232,0.08)" />
                  <XAxis dataKey="week" stroke="#A6A296" fontSize={11} />
                  <YAxis stroke="#A6A296" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#161814',
                      border: '1px solid rgba(244,241,232,0.2)',
                      borderRadius: '12px',
                    }}
                  />
                  <Bar dataKey="sessions" fill="#D4FF3F" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Workout Checklist + Diet Protein Tracker */}
        <div className="space-y-6 lg:col-span-4">
          <div className="rounded-3xl border border-[var(--border-strong)] bg-[var(--surface)] p-6">
            <h2 className="font-display text-3xl uppercase">WORKOUT CHECKLIST</h2>
            <p className="mt-1 font-mono text-xs text-[var(--accent)]">
              {assignedWorkout?.title}
            </p>
            <div className="mt-4 space-y-2.5">
              {exercises.map((ex) => {
                const done = Boolean(memberChecklist[ex]);
                return (
                  <label
                    key={ex}
                    className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-3 text-xs transition-colors ${
                      done
                        ? 'border-[var(--accent)]/60 bg-[var(--accent)]/10 text-[var(--ink)] line-through'
                        : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink)]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={done}
                      onChange={() => toggleExercise(ex)}
                      className="h-4 w-4 accent-[#D4FF3F]"
                    />
                    <span>{ex}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="rounded-3xl border border-[var(--border-strong)] bg-[var(--surface)] p-6">
            <h2 className="flex items-center gap-2 font-display text-3xl uppercase">
              <Utensils className="h-5 w-5 text-[var(--accent)]" />
              <span>DIET &amp; PROTEIN LOG</span>
            </h2>
            <p className="mt-1 font-mono text-xs text-[var(--ink-muted)]">
              {assignedDiet?.plan_name} • Target {proteinGoal}g
            </p>
            <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-[var(--bg)]">
              <div
                className="h-full rounded-full bg-[var(--accent)]"
                style={{ width: `${proteinPct}%` }}
              />
            </div>

            <form onSubmit={handleAddProtein} className="mt-4 flex gap-2">
              <input
                type="text"
                value={mealInput}
                onChange={(e) => setMealInput(e.target.value)}
                placeholder="Meal name"
                className="min-w-0 flex-1 rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-xs"
              />
              <input
                type="number"
                value={proteinInput}
                onChange={(e) => setProteinInput(e.target.value)}
                className="w-16 rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-2 py-2 text-xs"
              />
              <button
                type="submit"
                aria-label="Add protein entry"
                className="inline-flex items-center justify-center rounded-xl bg-[var(--accent)] px-3 text-[var(--accent-ink)]"
              >
                <Plus className="h-4 w-4" />
              </button>
            </form>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {[
                { name: 'Whey Isolate', g: 30 },
                { name: 'Chicken & Rice', g: 42 },
                { name: 'Greek Yogurt Bowl', g: 24 },
              ].map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() =>
                    setProteinLog((prev) => ({
                      date: today,
                      grams: Number(prev.grams || 0) + preset.g,
                      meals: [...(prev.meals || []), `${preset.name} (+${preset.g}g)`],
                    }))
                  }
                  className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 font-mono text-[10px] text-[var(--ink-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  +{preset.g}g {preset.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* QR Membership Card & Receipts */}
        <div className="space-y-6 lg:col-span-3">
          <div className="flex flex-col items-center rounded-3xl border border-[var(--accent)] bg-[var(--surface)] p-6 text-center">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-[var(--accent)]">
              <QrCode className="h-3.5 w-3.5" />
              <span>QR FLOOR PASS</span>
            </span>
            <div className="mt-4">
              <DeterministicQR seedText={`FORGE-${activeMember.member_id}-${activeSub?.mem_sub_id}`} />
            </div>
            <p className="mt-4 font-display text-2xl uppercase">{activeMember.full_name}</p>
            <p className="font-mono text-[11px] text-[var(--ink-muted)]">
              ID #{activeMember.member_id} • {activeSub?.mem_sub_status?.toUpperCase()}
            </p>
          </div>

          <div className="rounded-3xl border border-[var(--border-strong)] bg-[var(--surface)] p-6">
            <h3 className="font-display text-2xl uppercase">RECEIPTS</h3>
            <div className="mt-3 space-y-2.5">
              {memberPayments.map((pay) => (
                <div
                  key={pay.payment_id}
                  className="flex items-center justify-between rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-3 text-xs"
                >
                  <div>
                    <p className="font-semibold">{formatINR(pay.amount)}</p>
                    <p className="font-mono text-[10px] text-[var(--ink-muted)]">
                      {pay.pay_mode}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      downloadPaymentReceipt({
                        payment: pay,
                        member: activeMember,
                        plan: activePlan,
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--border-strong)] px-3 py-1.5 font-mono text-[10px] uppercase hover:border-[var(--accent)]"
                  >
                    <Download className="h-3 w-3 text-[var(--accent)]" />
                    <span>Save</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Personal Record (PR) Logbook & Progression Chart */}
      <section className="mt-8 grid gap-6 rounded-3xl border border-[var(--border-strong)] bg-[var(--surface)] p-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--accent)]">
            Strength Telemetry // Personal Records
          </p>
          <h2 className="mt-1 font-display text-3xl uppercase">PR LOGBOOK</h2>
          <p className="mt-1 text-xs text-[var(--ink-muted)]">
            Record top singles and watch your barbell progression chart update live.
          </p>

          <form onSubmit={handleLogPr} className="mt-4 flex flex-wrap gap-2">
            <select
              value={prLift}
              onChange={(e) => setPrLift(e.target.value)}
              className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-xs"
            >
              <option value="Back Squat">Back Squat</option>
              <option value="Bench Press">Bench Press</option>
              <option value="Deadlift">Deadlift</option>
              <option value="Overhead Press">Overhead Press</option>
            </select>
            <input
              type="number"
              step="2.5"
              value={prWeight}
              onChange={(e) => setPrWeight(e.target.value)}
              className="w-24 rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-xs"
              aria-label="Lift weight in kg"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-xl bg-[var(--accent)] px-4 py-2 font-mono text-xs font-bold uppercase text-[var(--accent-ink)]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Log PR</span>
            </button>
          </form>

          <div className="mt-4 space-y-2 max-h-40 overflow-y-auto">
            {memberPrs
              .slice()
              .reverse()
              .map((pr) => (
                <div
                  key={pr.id}
                  className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                >
                  <span className="font-medium">{pr.lift}</span>
                  <span className="font-mono text-[var(--accent)]">
                    {pr.weight} kg • {pr.date}
                  </span>
                </div>
              ))}
          </div>
        </div>

          <div className="mt-6 h-60 w-full lg:col-span-7">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={memberPrs}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(244,241,232,0.08)" />
                <XAxis dataKey="date" stroke="#A6A296" fontSize={11} />
                <YAxis stroke="#A6A296" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#161814',
                    border: '1px solid rgba(244,241,232,0.2)',
                    borderRadius: '12px',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="weight"
                  stroke="#D4FF3F"
                  strokeWidth={2.5}
                  dot={{ fill: '#D4FF3F', r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
      </section>

      {/* Dietitian & Visual Meal Guides for Members */}
      <section className="mt-8 rounded-3xl border border-[var(--border-strong)] bg-[var(--surface)] p-6">
        <div className="grid items-center gap-6 lg:grid-cols-12">
          <div className="flex items-center gap-4 lg:col-span-5">
            <img
              src={assignedDietitian?.photo || '/images/trainers/dietitian-kavya.webp'}
              alt={assignedDietitian?.trainer_name || 'Club Dietitian'}
              className="h-24 w-24 shrink-0 rounded-2xl border border-[var(--accent)]/60 object-cover"
            />
            <div>
              <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--accent)]">
                YOUR CLUB DIETITIAN
              </span>
              <h2 className="mt-1 font-display text-3xl uppercase">
                {assignedDietitian?.trainer_name || 'Dr. Kavya Iyer'}
              </h2>
              <p className="text-xs text-[var(--ink-muted)]">
                Assigned Plan: <strong className="text-[var(--ink)]">{assignedDiet?.plan_name}</strong> (
                {assignedDiet?.calories} kcal • {assignedDiet?.protein}g protein)
              </p>
              <Link
                to={`/trainers/${assignedDietitian?.trainer_id || 7}`}
                className="mt-2 inline-block font-mono text-[11px] uppercase text-[var(--accent)] hover:underline"
              >
                View Dietitian Profile →
              </Link>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3 lg:col-span-7">
            {NUTRITION_VISUAL_GUIDES.map((guide) => (
              <button
                key={guide.id}
                type="button"
                onClick={() => setGuideModal(guide)}
                className="group flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-3 text-left transition-colors hover:border-[var(--accent)]"
              >
                <img
                  src={guide.photo}
                  alt={guide.title}
                  className="h-14 w-14 shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0">
                  <p className="truncate font-mono text-[10px] uppercase text-[var(--accent)]">
                    {guide.tag}
                  </p>
                  <p className="line-clamp-2 text-xs font-semibold text-[var(--ink)]">
                    {guide.title}
                  </p>
                  <span className="mt-1 inline-flex items-center gap-1 font-mono text-[10px] text-[var(--ink-muted)] group-hover:text-[var(--accent)]">
                    <Expand className="h-3 w-3" /> Open Guide
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {guideModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setGuideModal(null)}
        >
          <div
            className="w-full max-w-3xl overflow-hidden rounded-[2rem] border border-[var(--border-strong)] bg-[var(--surface)] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[var(--border)] px-6 py-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-widest text-[var(--accent)]">
                  {guideModal.tag}
                </p>
                <h3 className="font-display text-3xl uppercase">{guideModal.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setGuideModal(null)}
                aria-label="Close diet guide"
                className="rounded-full border border-[var(--border)] p-2 text-[var(--ink-muted)] hover:text-[var(--ink)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="max-h-[75vh] overflow-y-auto bg-[#0E0F0D] p-4">
              <img
                src={guideModal.photo}
                alt={guideModal.title}
                className="mx-auto max-h-[68vh] w-auto rounded-2xl object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
