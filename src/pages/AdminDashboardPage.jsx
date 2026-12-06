import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  LogOut,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Trash2,
  Wrench,
  X,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useForgeData } from '../context/ForgeContext';
import { downloadCSV } from '../utils/export';
import { formatINR, getTodayISO } from '../utils/formatters';

export default function AdminDashboardPage() {
  const {
    members,
    setMembers,
    payments,
    setPayments,
    attendance,
    setAttendance,
    activities,
    setActivities,
    memberWorkouts,
    setMemberWorkouts,
    equipment,
    setEquipment,
    trainers,
    workoutPlans,
    demoAuth,
    setDemoAuth,
    resetAllDemoData,
  } = useForgeData();

  const [tab, setTab] = useState('members');
  const [search, setSearch] = useState('');
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberPhone, setNewMemberPhone] = useState('');
  const [newMemberEmail, setNewMemberEmail] = useState('');
  const [activityNote, setActivityNote] = useState('');
  const [editingRow, setEditingRow] = useState(null);

  // Revenue Chart Data
  const revenueData = useMemo(() => {
    const grouped = {};
    payments.forEach((p) => {
      const month = String(p.pay_date || '2026-12').slice(0, 7);
      grouped[month] = (grouped[month] || 0) + Number(p.amount || 0);
    });
    return Object.entries(grouped)
      .sort(([a], [b]) => (a > b ? 1 : -1))
      .map(([month, revenue]) => ({ month, revenue }));
  }, [payments]);

  // Peak-Hour Chart Data
  const peakHourData = useMemo(() => {
    const buckets = { '06–09': 0, '09–12': 0, '12–16': 0, '16–20': 0, '20–23': 0 };
    attendance.forEach((a) => {
      const hour = Number(String(a.in_time || '07:00').slice(0, 2));
      if (hour < 9) buckets['06–09'] += 1;
      else if (hour < 12) buckets['09–12'] += 1;
      else if (hour < 16) buckets['12–16'] += 1;
      else if (hour < 20) buckets['16–20'] += 1;
      else buckets['20–23'] += 1;
    });
    return Object.entries(buckets).map(([window, checkIns]) => ({ window, checkIns }));
  }, [attendance]);

  const serviceAlerts = useMemo(
    () => equipment.filter((e) => e.status !== 'working'),
    [equipment]
  );

  // Demo Staff Login Gate
  if (!demoAuth.adminSignedIn) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <div className="rounded-[2rem] border border-[var(--border-strong)] bg-[var(--surface)] p-8 text-center sm:p-12">
          <span className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-full bg-[var(--accent)]/15 text-[var(--accent)]">
            <ShieldCheck className="h-8 w-8" />
          </span>
          <p className="mt-5 font-mono text-xs uppercase tracking-[0.22em] text-[var(--accent)]">
            PROTECTED STAFF CONSOLE // DEMO LOGIN
          </p>
          <h1 className="mt-2 font-display text-5xl uppercase">ADMIN COMMAND CENTER</h1>
          <p className="mt-3 text-sm text-[var(--ink-muted)]">
            Member contact info and payment records stay off public pages. Enter the demo
            staff console to manage members, payments, attendance, assignments, equipment
            service alerts, and CSV exports.
          </p>
          <button
            type="button"
            onClick={() => setDemoAuth((prev) => ({ ...prev, adminSignedIn: true }))}
            className="mt-8 rounded-full bg-[var(--accent)] px-8 py-4 font-mono text-xs font-bold uppercase tracking-wider text-[var(--accent-ink)]"
          >
            Enter Demo Staff Console
          </button>
        </div>
      </div>
    );
  }

  const totalRevenue = payments.reduce((sum, p) => sum + Number(p.amount || 0), 0);

  const activeRowsMap = {
    members,
    payments,
    attendance,
    activities,
    assignments: memberWorkouts,
    equipment,
  };

  const currentRows = (activeRowsMap[tab] || []).filter((row) =>
    !search.trim()
      ? true
      : JSON.stringify(row).toLowerCase().includes(search.toLowerCase())
  );

  const handleAddQuickMember = (e) => {
    e.preventDefault();
    if (!newMemberName.trim() || !newMemberPhone.trim()) return;
    const nextId =
      members.reduce((max, m) => Math.max(max, Number(m.member_id)), 1000) + 1;
    setMembers((prev) => [
      {
        member_id: nextId,
        full_name: newMemberName.trim(),
        phone_no: newMemberPhone.trim(),
        email_id: newMemberEmail.trim() || `member${nextId}@forgehouse.club`,
        join_date: getTodayISO(),
        member_status: 'active',
        gender: 'other',
      },
      ...prev,
    ]);
    setNewMemberName('');
    setNewMemberPhone('');
    setNewMemberEmail('');
  };

  const handleAddActivity = (e) => {
    e.preventDefault();
    if (!activityNote.trim()) return;
    const nextId =
      activities.reduce((max, a) => Math.max(max, Number(a.activity_id)), 9500) + 1;
    setActivities((prev) => [
      {
        activity_id: nextId,
        member_id: members[0]?.member_id || 1001,
        trainer_id: trainers[0]?.trainer_id || 1,
        activity_type: 'Coach Note',
        activity_date: getTodayISO(),
        remarks: activityNote.trim(),
        status: 'completed',
      },
      ...prev,
    ]);
    setActivityNote('');
  };

  const handleDeleteRow = (row) => {
    if (tab === 'members') {
      setMembers((prev) => prev.filter((m) => m.member_id !== row.member_id));
    } else if (tab === 'payments') {
      setPayments((prev) => prev.filter((p) => p.payment_id !== row.payment_id));
    } else if (tab === 'attendance') {
      setAttendance((prev) => prev.filter((a) => a.att_id !== row.att_id));
    } else if (tab === 'activities') {
      setActivities((prev) => prev.filter((a) => a.activity_id !== row.activity_id));
    } else if (tab === 'assignments') {
      setMemberWorkouts((prev) =>
        prev.filter((w) => w.mem_work_id !== row.mem_work_id)
      );
    } else if (tab === 'equipment') {
      setEquipment((prev) => prev.filter((eq) => eq.equip_id !== row.equip_id));
    }
  };

  const markEquipmentServiced = (equipId) => {
    setEquipment((prev) =>
      prev.map((e) =>
        e.equip_id === equipId
          ? {
              ...e,
              status: 'working',
              service_date: getTodayISO(),
              condition_note: 'Serviced & verified in Admin Console.',
            }
          : e
      )
    );
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!editingRow) return;
    if (tab === 'members') {
      setMembers((prev) =>
        prev.map((m) => (m.member_id === editingRow.member_id ? editingRow : m))
      );
    } else if (tab === 'payments') {
      setPayments((prev) =>
        prev.map((p) => (p.payment_id === editingRow.payment_id ? editingRow : p))
      );
    } else if (tab === 'attendance') {
      setAttendance((prev) =>
        prev.map((a) => (a.att_id === editingRow.att_id ? editingRow : a))
      );
    } else if (tab === 'activities') {
      setActivities((prev) =>
        prev.map((a) => (a.activity_id === editingRow.activity_id ? editingRow : a))
      );
    } else if (tab === 'assignments') {
      setMemberWorkouts((prev) =>
        prev.map((w) => (w.mem_work_id === editingRow.mem_work_id ? editingRow : w))
      );
    } else if (tab === 'equipment') {
      setEquipment((prev) =>
        prev.map((eq) => (eq.equip_id === editingRow.equip_id ? editingRow : eq))
      );
    }
    setEditingRow(null);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] pb-6">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.22em] text-[var(--accent)]">
            ADMIN COMMAND CENTER // GYM_MANAGEMENT_SYSTEM
          </span>
          <h1 className="mt-1 font-display text-5xl uppercase">CLUB OPERATIONS</h1>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => downloadCSV(`forge-house-${tab}.csv`, currentRows)}
            className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-4 py-2.5 font-mono text-xs font-bold uppercase text-[var(--accent-ink)]"
          >
            <Download className="h-4 w-4" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={resetAllDemoData}
            className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-2.5 font-mono text-xs uppercase text-[var(--ink)] hover:border-amber-400"
          >
            <RotateCcw className="h-4 w-4 text-amber-300" />
            <span>Reset Demo Data</span>
          </button>

          <button
            type="button"
            onClick={() => setDemoAuth((prev) => ({ ...prev, adminSignedIn: false }))}
            className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] px-4 py-2.5 font-mono text-xs uppercase text-[var(--ink-muted)]"
          >
            <LogOut className="h-4 w-4" />
            <span>Exit</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-3xl border border-[var(--border-strong)] bg-[var(--surface)] p-5">
          <p className="font-mono text-[10px] uppercase text-[var(--ink-muted)]">Total Members</p>
          <p className="mt-1 font-display text-4xl">{members.length}</p>
        </div>
        <div className="rounded-3xl border border-[var(--border-strong)] bg-[var(--surface)] p-5">
          <p className="font-mono text-[10px] uppercase text-[var(--ink-muted)]">
            Collected Revenue
          </p>
          <p className="mt-1 font-display text-4xl text-[var(--accent)]">
            {formatINR(totalRevenue)}
          </p>
        </div>
        <div className="rounded-3xl border border-[var(--border-strong)] bg-[var(--surface)] p-5">
          <p className="font-mono text-[10px] uppercase text-[var(--ink-muted)]">
            Attendance Logs
          </p>
          <p className="mt-1 font-display text-4xl">{attendance.length}</p>
        </div>
        <div className="rounded-3xl border border-[var(--border-strong)] bg-[var(--surface)] p-5">
          <p className="font-mono text-[10px] uppercase text-[var(--ink-muted)]">
            Service Alerts
          </p>
          <p className="mt-1 font-display text-4xl text-amber-300">
            {serviceAlerts.length}
          </p>
        </div>
      </div>

      {/* Analytics & Equipment Service Reminders */}
      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        <div className="rounded-3xl border border-[var(--border-strong)] bg-[var(--surface)] p-6 lg:col-span-4">
          <h2 className="font-display text-2xl uppercase">REVENUE BY MONTH</h2>
          <div className="mt-4 h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(244,241,232,0.08)" />
                <XAxis dataKey="month" stroke="#A6A296" fontSize={11} />
                <YAxis stroke="#A6A296" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#161814',
                    border: '1px solid rgba(244,241,232,0.2)',
                    borderRadius: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#D4FF3F"
                  fill="rgba(212,255,63,0.2)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-3xl border border-[var(--border-strong)] bg-[var(--surface)] p-6 lg:col-span-4">
          <h2 className="font-display text-2xl uppercase">PEAK HOURS</h2>
          <div className="mt-4 h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={peakHourData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(244,241,232,0.08)" />
                <XAxis dataKey="window" stroke="#A6A296" fontSize={11} />
                <YAxis stroke="#A6A296" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#161814',
                    border: '1px solid rgba(244,241,232,0.2)',
                    borderRadius: '12px',
                  }}
                />
                <Bar dataKey="checkIns" fill="#F4F1E8" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-3xl border border-[var(--border-strong)] bg-[var(--surface)] p-6 lg:col-span-4">
          <h2 className="flex items-center gap-2 font-display text-2xl uppercase">
            <Wrench className="h-5 w-5 text-amber-300" />
            <span>EQUIPMENT SERVICE REMINDERS</span>
          </h2>
          <div className="mt-4 space-y-3">
            {serviceAlerts.length > 0 ? (
              serviceAlerts.map((eq) => (
                <div
                  key={eq.equip_id}
                  className="rounded-2xl border border-amber-400/40 bg-amber-400/10 p-3.5 text-xs"
                >
                  <p className="font-semibold text-[var(--ink)]">{eq.equip_name}</p>
                  <p className="mt-1 text-[var(--ink-muted)]">{eq.condition_note}</p>
                  <button
                    type="button"
                    onClick={() => markEquipmentServiced(eq.equip_id)}
                    className="mt-2.5 inline-flex items-center gap-1 rounded-full bg-[var(--accent)] px-3 py-1 font-mono text-[10px] font-bold uppercase text-[var(--accent-ink)]"
                  >
                    <CheckCircle2 className="h-3 w-3" />
                    <span>Mark Serviced</span>
                  </button>
                </div>
              ))
            ) : (
              <p className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4 text-xs text-[var(--accent)]">
                All floor equipment verified working!
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Table Switcher & Search */}
      <div className="mt-10 rounded-[2rem] border border-[var(--border-strong)] bg-[var(--surface)] p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'members', label: 'Members' },
              { id: 'payments', label: 'Payments' },
              { id: 'attendance', label: 'Attendance' },
              { id: 'activities', label: 'Activities' },
              { id: 'assignments', label: 'Assignments' },
              { id: 'equipment', label: 'Equipment' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`rounded-full border px-4 py-2 font-mono text-xs uppercase ${
                  tab === item.id
                    ? 'border-[var(--accent)] bg-[var(--accent)] font-bold text-[var(--accent-ink)]'
                    : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink-muted)]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="relative w-full max-w-xs">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search ${tab}...`}
              className="w-full rounded-full border border-[var(--border-strong)] bg-[var(--bg)] py-2 pl-10 pr-4 text-xs"
            />
          </div>
        </div>

        {/* Quick Add Bar for Members or Activities */}
        {tab === 'members' && (
          <form onSubmit={handleAddQuickMember} className="mt-5 grid gap-3 sm:grid-cols-4">
            <input
              type="text"
              value={newMemberName}
              onChange={(e) => setNewMemberName(e.target.value)}
              placeholder="New member full name"
              className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-xs"
            />
            <input
              type="tel"
              value={newMemberPhone}
              onChange={(e) => setNewMemberPhone(e.target.value)}
              placeholder="10-digit phone"
              maxLength={10}
              className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-xs"
            />
            <input
              type="email"
              value={newMemberEmail}
              onChange={(e) => setNewMemberEmail(e.target.value)}
              placeholder="demo email"
              className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-xs"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 font-mono text-xs font-bold uppercase text-[var(--accent-ink)]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Member</span>
            </button>
          </form>
        )}

        {tab === 'activities' && (
          <form onSubmit={handleAddActivity} className="mt-5 flex gap-3">
            <input
              type="text"
              value={activityNote}
              onChange={(e) => setActivityNote(e.target.value)}
              placeholder="Log a new coach remark or floor check..."
              className="flex-1 rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-4 py-2 text-xs"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 font-mono text-xs font-bold uppercase text-[var(--accent-ink)]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Log Activity</span>
            </button>
          </form>
        )}

        {/* Data Table */}
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] font-mono uppercase text-[var(--ink-muted)]">
                {currentRows[0] &&
                  Object.keys(currentRows[0])
                    .filter((k) => k !== 'photo')
                    .slice(0, 6)
                    .map((col) => (
                      <th key={col} className="px-3 py-3">
                        {col}
                      </th>
                    ))}
                <th className="px-3 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {currentRows.map((row, idx) => (
                <tr key={idx} className="hover:bg-[var(--bg)]/50">
                  {Object.keys(row)
                    .filter((k) => k !== 'photo')
                    .slice(0, 6)
                    .map((col) => {
                      let val = row[col];
                      if (col === 'wplan_id') {
                        val = workoutPlans.find((w) => w.wplan_id === val)?.title || val;
                      }
                      return (
                        <td key={col} className="px-3 py-3 text-[var(--ink)]/90">
                          {String(val ?? '—')}
                        </td>
                      );
                    })}
                  <td className="px-3 py-3 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => setEditingRow({ ...row })}
                      aria-label="Edit row"
                      className="mr-1.5 inline-flex items-center gap-1 rounded-lg border border-[var(--border-strong)] px-2.5 py-1 text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteRow(row)}
                      aria-label="Delete row"
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 px-2.5 py-1 text-rose-300 hover:bg-rose-500/15"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {currentRows.length === 0 && (
            <p className="py-8 text-center font-mono text-xs text-[var(--ink-muted)]">
              No records match your search.
            </p>
          )}
        </div>
      </div>

      {/* Edit Row Modal */}
      {editingRow && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setEditingRow(null)}
        >
          <form
            onSubmit={handleSaveEdit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-3xl border border-[var(--border-strong)] bg-[var(--surface)] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
              <h3 className="font-display text-3xl uppercase">EDIT {tab} RECORD</h3>
              <button
                type="button"
                onClick={() => setEditingRow(null)}
                aria-label="Close edit modal"
                className="rounded-full p-1 text-[var(--ink-muted)] hover:text-[var(--ink)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 max-h-80 space-y-3 overflow-y-auto pr-1">
              {Object.keys(editingRow)
                .filter((k) => k !== 'photo')
                .map((field) => {
                  const isId = field.endsWith('_id');
                  return (
                    <label key={field} className="block">
                      <span className="font-mono text-[10px] uppercase text-[var(--ink-muted)]">
                        {field}
                      </span>
                      <input
                        type="text"
                        disabled={isId}
                        value={editingRow[field] ?? ''}
                        onChange={(e) =>
                          setEditingRow((prev) => ({
                            ...prev,
                            [field]: e.target.value,
                          }))
                        }
                        className="mt-1 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-xs text-[var(--ink)] disabled:opacity-50"
                      />
                    </label>
                  );
                })}
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingRow(null)}
                className="rounded-full border border-[var(--border-strong)] px-4 py-2 font-mono text-xs uppercase"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-[var(--accent)] px-5 py-2 font-mono text-xs font-bold uppercase text-[var(--accent-ink)]"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
