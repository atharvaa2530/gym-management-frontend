import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight,
  CheckCircle2,
  Dumbbell,
  Eye,
  EyeOff,
  Lock,
  LogIn,
  ShieldCheck,
  User,
  UserCheck,
  UserPlus,
  Utensils,
} from 'lucide-react';
import { useForgeData } from '../context/ForgeContext';
import { formatINR, getDiscountedPrice, getTodayISO } from '../utils/formatters';
import { ROUTES } from '../utils/routes';

const ROLE_CONFIG = {
  member: {
    id: 'member',
    label: 'Member',
    badge: 'ATHLETE PORTAL',
    headline: 'TRAIN, TRACK & HIT YOUR NEXT PR.',
    photo: '/images/gym-18.jpeg',
    icon: User,
    perks: [
      '14-day attendance streak calendar & instant floor check-in',
      'Assigned workout checklist & daily protein tracker',
      'Club dietitian food guides, PR logbook & QR floor pass',
    ],
  },
  trainer: {
    id: 'trainer',
    label: 'Trainer',
    badge: 'COACHING DECK',
    headline: 'PROGRAM LIFTS & GUIDE THE FLOOR.',
    photo: '/images/gym-10.jpg',
    icon: Dumbbell,
    perks: [
      'Manage workout assignments & athlete splits',
      'Log coach form-check remarks & floor activities',
      'Track member attendance & peak floor windows',
    ],
  },
  dietitian: {
    id: 'dietitian',
    label: 'Dietitian',
    badge: 'NUTRITION LAB',
    headline: 'ENGINEER MACROS & MEAL PLANS.',
    photo: '/images/trainers/dietitian-kavya.webp',
    icon: Utensils,
    perks: [
      'Create & edit calorie/protein dietplans blueprints',
      'Assign tailored meal plans directly to members',
      'Monitor nutrition compliance & macro targets',
    ],
  },
  staff: {
    id: 'staff',
    label: 'Other Staff',
    badge: 'RECEPTION & OPS',
    headline: 'RUN FRONT DESK, BILLING & GEAR.',
    photo: '/images/gym-05.jpg',
    icon: UserCheck,
    perks: [
      'Reception desk onboarding, check-ins & renewals',
      'Equipment service reminders & maintenance tracking',
      'Full club operations, revenue analytics & CSV exports',
    ],
  },
};

export default function AuthPortal({
  defaultRole = 'member',
  defaultMode = 'login',
  compact = false,
}) {
  const navigate = useNavigate();
  const {
    members,
    membershipPlans,
    staffAccounts,
    setDemoAuth,
    enrollNewMember,
    registerStaffAccount,
  } = useForgeData();

  const [role, setRole] = useState(
    ROLE_CONFIG[defaultRole] ? defaultRole : 'member'
  );
  const [mode, setMode] = useState(defaultMode === 'signup' ? 'signup' : 'login');
  const [showCode, setShowCode] = useState(false);

  // Sign In State
  const [identifier, setIdentifier] = useState('');
  const [passcode, setPasscode] = useState('1234');
  const [loginError, setLoginError] = useState('');

  // Sign Up State
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [signupCode, setSignupCode] = useState('1234');
  const [gender, setGender] = useState('male');
  const [planId, setPlanId] = useState(2);
  const [goal, setGoal] = useState('Strength');
  const [staffSubRole, setStaffSubRole] = useState('reception');
  const [department, setDepartment] = useState('');
  const [signupError, setSignupError] = useState('');

  useEffect(() => {
    setLoginError('');
    setSignupError('');
    if (role === 'member') {
      setIdentifier('1001');
      setDepartment('');
    } else if (role === 'trainer') {
      setIdentifier('STF-TRN-01');
      setDepartment('Powerlifting & Barbell Strength');
    } else if (role === 'dietitian') {
      setIdentifier('STF-DIE-03');
      setDepartment('Sports Nutrition & Macro Lab');
    } else {
      setIdentifier('STF-REC-02');
      setDepartment('Front Desk & Club Operations');
    }
  }, [role]);

  const roleInfo = ROLE_CONFIG[role];
  const RoleIcon = roleInfo.icon;

  const quickAccounts = useMemo(() => {
    if (role === 'member') {
      return members.slice(0, 4).map((m) => ({
        id: String(m.member_id),
        title: m.full_name,
        sub: `ID #${m.member_id} • ${m.email_id}`,
        payload: m,
      }));
    }
    if (role === 'trainer') {
      return staffAccounts
        .filter((s) => s.role === 'trainer')
        .map((s) => ({
          id: s.staff_id,
          title: s.name,
          sub: `${s.staff_id} • ${s.department}`,
          payload: s,
        }));
    }
    if (role === 'dietitian') {
      return staffAccounts
        .filter((s) => s.role === 'dietitian')
        .map((s) => ({
          id: s.staff_id,
          title: s.name,
          sub: `${s.staff_id} • ${s.department}`,
          payload: s,
        }));
    }
    return staffAccounts
      .filter((s) => s.role !== 'trainer' && s.role !== 'dietitian')
      .map((s) => ({
        id: s.staff_id,
        title: `${s.name} (${s.roleLabel})`,
        sub: `${s.staff_id} • ${s.department}`,
        payload: s,
      }));
  }, [role, members, staffAccounts]);

  const handleQuickLogin = (item) => {
    if (role === 'member') {
      setDemoAuth((prev) => ({ ...prev, memberId: item.payload.member_id }));
      navigate(ROUTES.MEMBER_DASHBOARD);
    } else {
      setDemoAuth((prev) => ({ ...prev, staffUser: item.payload }));
      navigate(ROUTES.ADMIN_DASHBOARD);
    }
  };

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    setLoginError('');
    if (passcode.trim().length < 4) {
      setLoginError('Enter a demo passcode of at least 4 characters.');
      return;
    }
    const q = identifier.trim().toLowerCase();
    if (!q) {
      setLoginError('Enter your ID or email address.');
      return;
    }

    if (role === 'member') {
      const matched = members.find(
        (m) =>
          String(m.member_id) === q ||
          m.email_id.toLowerCase() === q ||
          m.full_name.toLowerCase() === q
      );
      if (!matched) {
        setLoginError('Member not found. Try ID 1001 or switch to Sign Up.');
        return;
      }
      setDemoAuth((prev) => ({ ...prev, memberId: matched.member_id }));
      navigate(ROUTES.MEMBER_DASHBOARD);
      return;
    }

    const matchedStaff = staffAccounts.find(
      (s) =>
        s.staff_id.toLowerCase() === q ||
        s.email.toLowerCase() === q ||
        s.name.toLowerCase() === q
    );
    if (!matchedStaff) {
      setLoginError('Staff ID or email not found. Try a quick-fill card below or Sign Up.');
      return;
    }
    setDemoAuth((prev) => ({ ...prev, staffUser: matchedStaff }));
    navigate(ROUTES.ADMIN_DASHBOARD);
  };

  const handleSignUpSubmit = (e) => {
    e.preventDefault();
    setSignupError('');
    if (fullName.trim().length < 2) {
      setSignupError('Enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setSignupError('Enter a valid email address.');
      return;
    }
    if (!/^\d{10}$/.test(phone.trim())) {
      setSignupError('Enter a valid 10-digit phone number.');
      return;
    }
    if (signupCode.trim().length < 4) {
      setSignupError('Create a demo passcode of at least 4 characters.');
      return;
    }

    if (role === 'member') {
      enrollNewMember({
        full_name: fullName,
        phone_no: phone,
        email_id: email,
        gender,
        plan_id: Number(planId),
        start_date: getTodayISO(),
        goal,
        pay_mode: 'UPI Demo',
      });
      navigate(ROUTES.MEMBER_DASHBOARD);
      return;
    }

    const finalRole = role === 'staff' ? staffSubRole : role;
    registerStaffAccount({
      name: fullName,
      email,
      phone,
      role: finalRole,
      department,
    });
    navigate(ROUTES.ADMIN_DASHBOARD);
  };

  return (
    <div className={compact ? '' : 'mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8'}>
      <div className="grid overflow-hidden rounded-[2rem] border border-[var(--border-strong)] bg-[var(--surface)] shadow-2xl lg:grid-cols-12">
        {/* Left Role Showcase Panel */}
        <div
          className={`relative flex flex-col overflow-hidden bg-[#0E0F0D] p-7 sm:p-10 lg:col-span-5 ${
            role === 'member' ? 'justify-center' : 'justify-between'
          }`}
        >
          <motion.img
            key={roleInfo.photo}
            initial={{ opacity: 0.35, scale: 1.05 }}
            animate={{ opacity: 0.42, scale: 1 }}
            transition={{ duration: 0.45 }}
            src={roleInfo.photo}
            alt={roleInfo.label}
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(14,15,13,0.72) 0%, rgba(14,15,13,0.92) 70%, #0E0F0D 100%)',
            }}
          />

          <div className="relative">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#F4F1E8]/25 bg-[#0E0F0D]/80 px-3.5 py-1 font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--accent)]">
              <RoleIcon className="h-3.5 w-3.5" />
              <span>{roleInfo.badge}</span>
            </span>
            <h1 className="mt-5 font-display text-4xl uppercase leading-[0.92] text-[#F4F1E8] sm:text-5xl">
              {roleInfo.headline}
            </h1>
          </div>

          {role !== 'member' && (
            <div className="relative mt-8 space-y-4">
              <ul className="space-y-2.5 text-sm text-[#F4F1E8]/85">
                {roleInfo.perks.map((perk) => (
                  <li key={perk} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
                    <span>{perk}</span>
                  </li>
                ))}
              </ul>

              <div className="flex items-start gap-2.5 rounded-2xl border border-[#F4F1E8]/15 bg-[#0E0F0D]/85 p-3.5 text-xs text-[#B7B3A6]">
                <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
                <span>
                  Frontend demo authentication: accounts persist locally in your browser with
                  zero real passwords or bank credentials stored.
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Right Interactive Auth Card */}
        <div className="p-6 sm:p-10 lg:col-span-7">
          {/* Role Selector Pills */}
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--ink-muted)]">
              01 // Select Your Account Role
            </p>
            <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {Object.values(ROLE_CONFIG).map((item) => {
                const Icon = item.icon;
                const active = role === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setRole(item.id)}
                    className={`flex items-center justify-center gap-1.5 rounded-2xl border px-3 py-2.5 font-mono text-xs uppercase transition-all ${
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent)] font-bold text-[var(--accent-ink)]'
                        : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink-muted)] hover:border-[var(--accent)]/60 hover:text-[var(--ink)]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Login vs Sign Up Mode Switcher */}
          <div className="mt-6 flex rounded-full border border-[var(--border-strong)] bg-[var(--bg)] p-1">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`flex flex-1 items-center justify-center gap-2 rounded-full py-2.5 font-mono text-xs uppercase tracking-wider transition-colors ${
                mode === 'login'
                  ? 'bg-[var(--surface-elevated)] font-bold text-[var(--accent)]'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Sign In</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('signup')}
              className={`flex flex-1 items-center justify-center gap-2 rounded-full py-2.5 font-mono text-xs uppercase tracking-wider transition-colors ${
                mode === 'signup'
                  ? 'bg-[var(--surface-elevated)] font-bold text-[var(--accent)]'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              <UserPlus className="h-3.5 w-3.5" />
              <span>Create Account (Sign Up)</span>
            </button>
          </div>

          {mode === 'login' ? (
            <div className="mt-6">
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label className="block font-mono text-xs uppercase text-[var(--ink-muted)]">
                    {role === 'member' ? 'Member ID or Email' : 'Staff ID or Email'}
                  </label>
                  <input
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder={
                      role === 'member'
                        ? '1001 or aarav.demo@forgehouse.club'
                        : 'STF-TRN-01 or trainer.demo@forgehouse.club'
                    }
                    className="mt-1.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-4 py-3 text-sm text-[var(--ink)]"
                  />
                </div>

                <div>
                  <label className="block font-mono text-xs uppercase text-[var(--ink-muted)]">
                    Demo Passcode (4+ chars)
                  </label>
                  <div className="relative mt-1.5">
                    <input
                      type={showCode ? 'text' : 'password'}
                      value={passcode}
                      onChange={(e) => setPasscode(e.target.value)}
                      className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] py-3 pl-4 pr-11 text-sm text-[var(--ink)]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCode((s) => !s)}
                      aria-label={showCode ? 'Hide passcode' : 'Show passcode'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--ink-muted)] hover:text-[var(--ink)]"
                    >
                      {showCode ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {loginError && <p className="text-xs text-rose-400">{loginError}</p>}

                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] py-3.5 font-mono text-xs font-bold uppercase tracking-wider text-[var(--accent-ink)]"
                >
                  <span>Sign In as {roleInfo.label}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>

              {/* 1-Click Demo Quick Sign-In Cards */}
              <div className="mt-7 border-t border-[var(--border)] pt-5">
                <p className="font-mono text-[11px] uppercase tracking-widest text-[var(--ink-muted)]">
                  One-Click {roleInfo.label} Demo Access
                </p>
                <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  {quickAccounts.map((acc) => (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => handleQuickLogin(acc)}
                      className="flex items-center justify-between rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-left transition-colors hover:border-[var(--accent)]"
                    >
                      <div className="min-w-0 pr-2">
                        <p className="truncate text-sm font-semibold text-[var(--ink)]">
                          {acc.title}
                        </p>
                        <p className="truncate font-mono text-[10px] text-[var(--ink-muted)]">
                          {acc.sub}
                        </p>
                      </div>
                      <LogIn className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSignUpSubmit} className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block font-mono text-xs uppercase text-[var(--ink-muted)]">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Kabir Sharma"
                    className="mt-1.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-4 py-2.5 text-sm text-[var(--ink)]"
                  />
                </div>
                <div>
                  <label className="block font-mono text-xs uppercase text-[var(--ink-muted)]">
                    10-Digit Phone *
                  </label>
                  <input
                    type="tel"
                    maxLength={10}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="98XXXXXXXX"
                    className="mt-1.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-4 py-2.5 text-sm text-[var(--ink)]"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block font-mono text-xs uppercase text-[var(--ink-muted)]">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@forgehouse.club"
                    className="mt-1.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-4 py-2.5 text-sm text-[var(--ink)]"
                  />
                </div>
                <div>
                  <label className="block font-mono text-xs uppercase text-[var(--ink-muted)]">
                    Demo Passcode *
                  </label>
                  <div className="relative mt-1.5">
                    <input
                      type={showCode ? 'text' : 'password'}
                      value={signupCode}
                      onChange={(e) => setSignupCode(e.target.value)}
                      className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] py-2.5 pl-4 pr-10 text-sm text-[var(--ink)]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCode((s) => !s)}
                      aria-label={showCode ? 'Hide passcode' : 'Show passcode'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--ink-muted)]"
                    >
                      {showCode ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              </div>

              {role === 'member' ? (
                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block font-mono text-xs uppercase text-[var(--ink-muted)]">
                      Gender
                    </label>
                    <select
                      value={gender}
                      onChange={(e) => setGender(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2.5 text-sm"
                    >
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-mono text-xs uppercase text-[var(--ink-muted)]">
                      Goal
                    </label>
                    <select
                      value={goal}
                      onChange={(e) => setGoal(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2.5 text-sm"
                    >
                      <option value="Strength">Strength</option>
                      <option value="Hypertrophy">Hypertrophy</option>
                      <option value="Fat Loss">Fat Loss</option>
                      <option value="Conditioning">Conditioning</option>
                      <option value="Mobility">Mobility</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-mono text-xs uppercase text-[var(--ink-muted)]">
                      Plan
                    </label>
                    <select
                      value={planId}
                      onChange={(e) => setPlanId(Number(e.target.value))}
                      className="mt-1.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2.5 text-sm"
                    >
                      {membershipPlans.map((p) => (
                        <option key={p.plan_id} value={p.plan_id}>
                          {p.plan_name} ({formatINR(getDiscountedPrice(p.price, p.discount))})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  {role === 'staff' && (
                    <div>
                      <label className="block font-mono text-xs uppercase text-[var(--ink-muted)]">
                        Staff Category
                      </label>
                      <select
                        value={staffSubRole}
                        onChange={(e) => setStaffSubRole(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2.5 text-sm"
                      >
                        <option value="reception">Reception Staff</option>
                        <option value="staff">Equipment &amp; Floor Operations</option>
                        <option value="admin">Club Admin / Manager</option>
                      </select>
                    </div>
                  )}

                  <div className={role === 'staff' ? '' : 'sm:col-span-2'}>
                    <label className="block font-mono text-xs uppercase text-[var(--ink-muted)]">
                      {role === 'trainer'
                        ? 'Training Specialization'
                        : role === 'dietitian'
                          ? 'Nutrition Specialty'
                          : 'Department / Desk'}
                    </label>
                    <input
                      type="text"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      placeholder="e.g. Olympic Lifting & Conditioning"
                      className="mt-1.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-4 py-2.5 text-sm"
                    />
                  </div>
                </div>
              )}

              {signupError && <p className="text-xs text-rose-400">{signupError}</p>}

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] py-3.5 font-mono text-xs font-bold uppercase tracking-wider text-[var(--accent-ink)]"
              >
                <ShieldCheck className="h-4 w-4" />
                <span>Create {roleInfo.label} Account &amp; Enter</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
