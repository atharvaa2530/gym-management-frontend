import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { IS_SEED_MODE } from '../config/env';
import { useCachedData } from '../hooks/useCachedData';
import {
  DEMO_STAFF_ACCOUNTS,
  EMPTY_CLUB_SNAPSHOT,
  INITIAL_SEED_UI_STATE,
  clearAuthToken,
  getSeedClubSnapshot,
  gymService,
} from '../services';
import {
  addMonthsToDate,
  getCurrentTimeHHMM,
  getDiscountedPrice,
  getTodayISO,
} from '../utils/formatters';

export { DEMO_STAFF_ACCOUNTS };

const ForgeContext = createContext(null);

function useDomainState(cacheKey, seedValue) {
  const [cached, setCached, resetCached, storageMode] = useCachedData(
    cacheKey,
    IS_SEED_MODE ? seedValue : []
  );
  const [live, setLive] = useState(() => (IS_SEED_MODE ? seedValue : []));

  if (IS_SEED_MODE) {
    return [cached, setCached, resetCached, storageMode];
  }

  return [live, setLive, () => setLive([]), 'api'];
}

export function ForgeProvider({ children }) {
  const seedSnapshot = useMemo(() => (IS_SEED_MODE ? getSeedClubSnapshot() : EMPTY_CLUB_SNAPSHOT), []);

  const [members, setMembers, resetMembers, storageMode] = useDomainState(
    'fh_v2_members',
    seedSnapshot.members
  );
  const [trainers, setTrainers, resetTrainers] = useDomainState(
    'fh_v4_trainers',
    seedSnapshot.trainers
  );
  const [membershipPlans, setMembershipPlans, resetMembershipPlans] = useDomainState(
    'fh_v2_membership_plan',
    seedSnapshot.membershipPlans
  );
  const [equipment, setEquipment, resetEquipment] = useDomainState(
    'fh_equipment',
    seedSnapshot.equipment
  );
  const [memberMemberships, setMemberMemberships, resetMemberMemberships] = useDomainState(
    'fh_member_membership',
    seedSnapshot.memberMemberships
  );
  const [workoutPlans, setWorkoutPlans, resetWorkoutPlans] = useDomainState(
    'fh_workout_plans',
    seedSnapshot.workoutPlans
  );
  const [dietPlans, setDietPlans, resetDietPlans] = useDomainState(
    'fh_v3_dietplans',
    seedSnapshot.dietPlans
  );
  const [membersDiets, setMembersDiets, resetMembersDiets] = useDomainState(
    'fh_v3_members_diets',
    seedSnapshot.membersDiets
  );
  const [trainerSchedule, setTrainerSchedule, resetTrainerSchedule] = useDomainState(
    'fh_v2_trainer_schedule',
    seedSnapshot.trainerSchedule
  );
  const [events, setEvents, resetEvents] = useDomainState(
    'fh_events',
    seedSnapshot.events
  );
  const [payments, setPayments, resetPayments] = useDomainState(
    'fh_payments',
    seedSnapshot.payments
  );
  const [attendance, setAttendance, resetAttendance] = useDomainState(
    'fh_attendance',
    seedSnapshot.attendance
  );
  const [memberWorkouts, setMemberWorkouts, resetMemberWorkouts] = useDomainState(
    'fh_member_workouts',
    seedSnapshot.memberWorkouts
  );
  const [activities, setActivities, resetActivities] = useDomainState(
    'fh_activities',
    seedSnapshot.activities
  );
  const [staffAccounts, setStaffAccounts, resetStaffAccounts] = useDomainState(
    'fh_v4_staff_accounts',
    seedSnapshot.staffAccounts
  );

  // Visitor & Portal UI State
  const [favourites, setFavourites, resetFavourites] = useCachedData(
    'fh_favourites',
    IS_SEED_MODE ? INITIAL_SEED_UI_STATE.favourites : { trainers: [], programs: [] }
  );
  const [eventRegistrations, setEventRegistrations, resetEventRegistrations] =
    useCachedData('fh_event_registrations', []);
  const [joinDraft, setJoinDraft, resetJoinDraft] = useCachedData('fh_join_draft', null);
  const [savedPath, setSavedPath, resetSavedPath] = useCachedData('fh_saved_path', null);
  const [workoutChecklist, setWorkoutChecklist, resetWorkoutChecklist] = useCachedData(
    'fh_workout_checklist',
    {}
  );
  const [proteinLog, setProteinLog, resetProteinLog] = useCachedData(
    'fh_protein_log',
    IS_SEED_MODE
      ? INITIAL_SEED_UI_STATE.proteinLog
      : { date: getTodayISO(), grams: 0, meals: [] }
  );
  const [memberPrs, setMemberPrs, resetMemberPrs] = useCachedData(
    'fh_v2_member_prs',
    IS_SEED_MODE ? INITIAL_SEED_UI_STATE.memberPrs : []
  );
  const [theme, setTheme] = useCachedData('fh_theme', 'dark');
  const [demoAuth, setDemoAuth] = useCachedData('fh_v3_demo_auth', {
    memberId: null,
    staffUser: null,
  });

  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [apiLoading, setApiLoading] = useState(!IS_SEED_MODE);
  const [apiError, setApiError] = useState(null);
  const [sessionExpired, setSessionExpired] = useState(false);

  const applySnapshot = useCallback(
    (snapshot) => {
      setMembers(snapshot.members || []);
      setTrainers(snapshot.trainers || []);
      setMembershipPlans(snapshot.membershipPlans || []);
      setEquipment(snapshot.equipment || []);
      setMemberMemberships(snapshot.memberMemberships || []);
      setWorkoutPlans(snapshot.workoutPlans || []);
      setDietPlans(snapshot.dietPlans || []);
      setMembersDiets(snapshot.membersDiets || []);
      setTrainerSchedule(snapshot.trainerSchedule || []);
      setEvents(snapshot.events || []);
      setPayments(snapshot.payments || []);
      setAttendance(snapshot.attendance || []);
      setMemberWorkouts(snapshot.memberWorkouts || []);
      setActivities(snapshot.activities || []);
      setStaffAccounts(snapshot.staffAccounts || []);
    },
    [
      setMembers,
      setTrainers,
      setMembershipPlans,
      setEquipment,
      setMemberMemberships,
      setWorkoutPlans,
      setDietPlans,
      setMembersDiets,
      setTrainerSchedule,
      setEvents,
      setPayments,
      setAttendance,
      setMemberWorkouts,
      setActivities,
      setStaffAccounts,
    ]
  );

  const refreshClubData = useCallback(
    async ({ signal } = {}) => {
      if (IS_SEED_MODE) {
        setApiLoading(false);
        setApiError(null);
        return { ok: true, source: 'seed' };
      }

      setApiLoading(true);
      setApiError(null);
      const res = await gymService.fetchClubSnapshot({ signal });
      if (signal?.aborted) return res;

      if (res.ok) {
        applySnapshot(res.data);
        setApiError(null);
      } else {
        applySnapshot(EMPTY_CLUB_SNAPSHOT);
        setApiError(res.error);
      }
      setApiLoading(false);
      return res;
    },
    [applySnapshot]
  );

  useEffect(() => {
    if (IS_SEED_MODE) return undefined;
    const controller = new AbortController();
    refreshClubData({ signal: controller.signal });
    return () => controller.abort();
  }, [refreshClubData]);

  useEffect(() => {
    const onAuthExpired = () => {
      clearAuthToken();
      setDemoAuth({ memberId: null, staffUser: null });
      setSessionExpired(true);
    };
    window.addEventListener('forge:auth-expired', onAuthExpired);
    return () => window.removeEventListener('forge:auth-expired', onAuthExpired);
  }, [setDemoAuth]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme === 'light' ? 'light' : 'dark');
  }, [theme]);

  useEffect(() => {
    const goOnline = () => setIsOnline(true);
    const goOffline = () => setIsOnline(false);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  const toggleFavouriteTrainer = (trainerId) => {
    setFavourites((prev) => {
      const exists = prev.trainers.includes(trainerId);
      return {
        ...prev,
        trainers: exists
          ? prev.trainers.filter((id) => id !== trainerId)
          : [...prev.trainers, trainerId],
      };
    });
  };

  const toggleFavouriteProgram = (wplanId) => {
    setFavourites((prev) => {
      const exists = prev.programs.includes(wplanId);
      return {
        ...prev,
        programs: exists
          ? prev.programs.filter((id) => id !== wplanId)
          : [...prev.programs, wplanId],
      };
    });
  };

  const registerForEvent = (eventId, attendee) => {
    if (!IS_SEED_MODE) {
      return {
        ok: false,
        message: 'Live backend registration requires an active API endpoint connection.',
      };
    }

    const target = events.find((ev) => ev.event_id === eventId);
    if (!target) return { ok: false, message: 'Event not found.' };
    if (target.registered_count >= target.max_people) {
      return { ok: false, message: 'Event is already full.' };
    }
    const already = eventRegistrations.find(
      (reg) =>
        reg.event_id === eventId &&
        reg.email.toLowerCase() === attendee.email.trim().toLowerCase()
    );
    if (already) {
      return { ok: false, message: 'You are already registered with this email.' };
    }

    const registration = {
      reg_id: Date.now(),
      event_id: eventId,
      name: attendee.name.trim(),
      email: attendee.email.trim(),
      phone: attendee.phone.trim(),
      created_at: new Date().toISOString(),
    };
    setEventRegistrations((prev) => [registration, ...prev]);
    setEvents((prev) =>
      prev.map((ev) =>
        ev.event_id === eventId
          ? { ...ev, registered_count: Math.min(ev.max_people, ev.registered_count + 1) }
          : ev
      )
    );
    return { ok: true, registration };
  };

  const enrollNewMember = (formValues) => {
    const selectedPlan =
      membershipPlans.find((p) => p.plan_id === Number(formValues.plan_id)) ||
      membershipPlans[0];

    if (!IS_SEED_MODE) {
      return {
        ok: false,
        message: 'Seed mode is disabled. Connect your backend API to complete live enrollment.',
      };
    }

    if (!selectedPlan) {
      return { ok: false, message: 'No membership plans available.' };
    }

    const startDate = formValues.start_date || getTodayISO();
    const endDate = addMonthsToDate(startDate, selectedPlan.months);
    const amount = getDiscountedPrice(selectedPlan.price, selectedPlan.discount);

    const nextMemberId =
      members.reduce((max, m) => Math.max(max, Number(m.member_id)), 1000) + 1;
    const nextSubId =
      memberMemberships.reduce((max, s) => Math.max(max, Number(s.mem_sub_id)), 5000) + 1;
    const nextPayId =
      payments.reduce((max, p) => Math.max(max, Number(p.payment_id)), 9000) + 1;

    const newMember = {
      member_id: nextMemberId,
      full_name: formValues.full_name.trim(),
      phone_no: formValues.phone_no.trim(),
      email_id: formValues.email_id.trim(),
      join_date: startDate,
      member_status: 'active',
      gender: formValues.gender || 'other',
    };

    const newSub = {
      mem_sub_id: nextSubId,
      member_id: nextMemberId,
      plan_id: selectedPlan.plan_id,
      start_date: startDate,
      end_date: endDate,
      paid_flag: true,
      mem_sub_status: 'active',
    };

    const newPayment = {
      payment_id: nextPayId,
      member_id: nextMemberId,
      mem_sub_id: nextSubId,
      amount,
      pay_mode: formValues.pay_mode || 'UPI Demo',
      pay_date: `${getTodayISO()} ${getCurrentTimeHHMM()}:00`,
      status: 'paid',
    };

    const matchedWorkout =
      workoutPlans.find((w) => w.goal === formValues.goal) || workoutPlans[0];
    const matchedDiet =
      dietPlans.find((d) => d.goal === formValues.goal) || dietPlans[0];

    const nextWorkId =
      memberWorkouts.reduce((max, w) => Math.max(max, Number(w.mem_work_id)), 8000) + 1;
    const nextDietId =
      membersDiets.reduce((max, d) => Math.max(max, Number(d.mem_diet_id)), 8500) + 1;

    setMembers((prev) => [newMember, ...prev]);
    setMemberMemberships((prev) => [newSub, ...prev]);
    setPayments((prev) => [newPayment, ...prev]);
    if (matchedWorkout) {
      setMemberWorkouts((prev) => [
        {
          mem_work_id: nextWorkId,
          member_id: nextMemberId,
          wplan_id: matchedWorkout.wplan_id,
          trainer_id: matchedWorkout.trainer_id,
          start_date: startDate,
          end_date: endDate,
          status: 'active',
        },
        ...prev,
      ]);
    }
    if (matchedDiet) {
      setMembersDiets((prev) => [
        {
          mem_diet_id: nextDietId,
          member_id: nextMemberId,
          dplan_id: matchedDiet.dplan_id,
          trainer_id: matchedDiet.trainer_id,
          start_date: startDate,
          end_date: endDate,
          status: 'active',
        },
        ...prev,
      ]);
    }
    setDemoAuth((prev) => ({ ...prev, memberId: nextMemberId }));
    resetJoinDraft();

    return { ok: true, member: newMember, subscription: newSub, payment: newPayment, plan: selectedPlan };
  };

  const checkInMember = (memberId) => {
    if (!IS_SEED_MODE) {
      return { ok: false, message: 'Live check-in requires an active backend API connection.' };
    }
    const today = getTodayISO();
    const activeSub = memberMemberships.find(
      (s) => s.member_id === memberId && s.mem_sub_status === 'active'
    );
    if (!activeSub) return { ok: false, message: 'No active membership found.' };
    const existingOpen = attendance.find(
      (a) => a.member_id === memberId && a.visit_date === today && a.status === 'checked_in'
    );
    if (existingOpen) {
      setAttendance((prev) =>
        prev.map((a) =>
          a.att_id === existingOpen.att_id
            ? { ...a, out_time: getCurrentTimeHHMM(), status: 'checked_out' }
            : a
        )
      );
      return { ok: true, action: 'checked_out' };
    }
    const nextAttId =
      attendance.reduce((max, a) => Math.max(max, Number(a.att_id)), 7000) + 1;
    const newAtt = {
      att_id: nextAttId,
      member_id: memberId,
      mem_sub_id: activeSub.mem_sub_id,
      visit_date: today,
      in_time: getCurrentTimeHHMM(),
      out_time: null,
      status: 'checked_in',
    };
    setAttendance((prev) => [newAtt, ...prev]);
    return { ok: true, action: 'checked_in', record: newAtt };
  };

  const recordDemoPayment = ({ member_id, plan_id, amount, pay_mode, note }) => {
    if (!IS_SEED_MODE) {
      return { ok: false, message: 'Backend API required to process live payments.' };
    }

    const member = members.find((m) => m.member_id === Number(member_id));
    if (!member) return { ok: false, message: 'Member not found.' };

    const plan = membershipPlans.find((p) => p.plan_id === Number(plan_id)) || null;
    const existingSub = memberMemberships.find((s) => s.member_id === member.member_id);

    let subToLink = existingSub;
    if (plan) {
      const baseStart =
        existingSub && existingSub.end_date > getTodayISO()
          ? existingSub.end_date
          : getTodayISO();
      const newEnd = addMonthsToDate(baseStart, plan.months);
      if (existingSub) {
        subToLink = {
          ...existingSub,
          plan_id: plan.plan_id,
          end_date: newEnd,
          paid_flag: true,
          mem_sub_status: 'active',
        };
        setMemberMemberships((prev) =>
          prev.map((s) => (s.mem_sub_id === existingSub.mem_sub_id ? subToLink : s))
        );
      } else {
        const nextSubId =
          memberMemberships.reduce((max, s) => Math.max(max, Number(s.mem_sub_id)), 5000) + 1;
        subToLink = {
          mem_sub_id: nextSubId,
          member_id: member.member_id,
          plan_id: plan.plan_id,
          start_date: getTodayISO(),
          end_date: newEnd,
          paid_flag: true,
          mem_sub_status: 'active',
        };
        setMemberMemberships((prev) => [subToLink, ...prev]);
      }
    }

    const nextPayId =
      payments.reduce((max, p) => Math.max(max, Number(p.payment_id)), 9000) + 1;
    const finalAmount =
      Number(amount) || (plan ? getDiscountedPrice(plan.price, plan.discount) : 500);

    const newPayment = {
      payment_id: nextPayId,
      member_id: member.member_id,
      mem_sub_id: subToLink?.mem_sub_id || null,
      amount: finalAmount,
      pay_mode: pay_mode || 'UPI Demo',
      pay_date: `${getTodayISO()} ${getCurrentTimeHHMM()}:00`,
      status: 'paid',
      note: note || (plan ? `Plan: ${plan.plan_name}` : 'Club Add-on'),
    };

    setPayments((prev) => [newPayment, ...prev]);
    return { ok: true, payment: newPayment, member, plan, subscription: subToLink };
  };

  const assignDietToMember = ({ member_id, dplan_id }) => {
    if (!IS_SEED_MODE) return;
    const startDate = getTodayISO();
    const endDate = addMonthsToDate(startDate, 2);
    const plan = dietPlans.find((d) => d.dplan_id === Number(dplan_id));
    if (!plan) return;
    setMembersDiets((prev) => {
      const existing = prev.find((md) => md.member_id === Number(member_id));
      if (existing) {
        return prev.map((md) =>
          md.member_id === Number(member_id)
            ? {
                ...md,
                dplan_id: plan.dplan_id,
                trainer_id: plan.trainer_id,
                start_date: startDate,
                end_date: endDate,
                status: 'active',
              }
            : md
        );
      }
      const nextId =
        prev.reduce((max, d) => Math.max(max, Number(d.mem_diet_id)), 8500) + 1;
      return [
        {
          mem_diet_id: nextId,
          member_id: Number(member_id),
          dplan_id: plan.dplan_id,
          trainer_id: plan.trainer_id,
          start_date: startDate,
          end_date: endDate,
          status: 'active',
        },
        ...prev,
      ];
    });
  };

  const registerStaffAccount = ({ name, email, phone, role, department }) => {
    if (!IS_SEED_MODE) return null;
    const roleMeta = {
      trainer: {
        roleLabel: 'Gym Trainer',
        photo: '/images/trainers/coach-ananya.jpg',
        defaultTab: 'assignments',
        prefix: 'TRN',
      },
      dietitian: {
        roleLabel: 'Club Dietitian',
        photo: '/images/trainers/dietitian-kavya.webp',
        defaultTab: 'diets',
        prefix: 'DIE',
      },
      reception: {
        roleLabel: 'Reception Staff',
        photo: '/images/gym-07.jpg',
        defaultTab: 'attendance',
        prefix: 'REC',
      },
      staff: {
        roleLabel: 'Club Staff',
        photo: '/images/gym-05.jpg',
        defaultTab: 'equipment',
        prefix: 'STF',
      },
      admin: {
        roleLabel: 'Club Admin',
        photo: '/images/gym-18.jpeg',
        defaultTab: 'members',
        prefix: 'ADM',
      },
    };
    const meta = roleMeta[role] || roleMeta.staff;
    const nextNum = staffAccounts.length + 1;
    const newStaff = {
      staff_id: `STF-${meta.prefix}-${String(nextNum).padStart(2, '0')}`,
      role,
      roleLabel: meta.roleLabel,
      name: name.trim(),
      email: email.trim(),
      phone: (phone || '9800000000').trim(),
      department: department?.trim() || meta.roleLabel,
      photo: meta.photo,
      defaultTab: meta.defaultTab,
    };

    setStaffAccounts((prev) => [newStaff, ...prev]);

    if (role === 'trainer' || role === 'dietitian') {
      const nextTrainerId =
        trainers.reduce((max, t) => Math.max(max, Number(t.trainer_id)), 0) + 1;
      setTrainers((prev) => [
        ...prev,
        {
          trainer_id: nextTrainerId,
          trainer_name: newStaff.name,
          phone_no: newStaff.phone,
          email_id: newStaff.email,
          specialization: newStaff.department,
          trainer_status: 'active',
          hire_date: getTodayISO(),
          photo: meta.photo,
          tagline: `${meta.roleLabel} specialist at Forge House.`,
          bio: `${newStaff.name} joined Forge House focusing on ${newStaff.department}.`,
          certifications: [meta.roleLabel],
          experience_years: 3,
        },
      ]);
    }

    setDemoAuth((prev) => ({ ...prev, staffUser: newStaff }));
    return newStaff;
  };

  const resetAllDemoData = () => {
    if (!IS_SEED_MODE) {
      refreshClubData();
      return;
    }
    resetMembers();
    resetTrainers();
    resetMembershipPlans();
    resetEquipment();
    resetMemberMemberships();
    resetWorkoutPlans();
    resetDietPlans();
    resetMembersDiets();
    resetTrainerSchedule();
    resetEvents();
    resetPayments();
    resetAttendance();
    resetMemberWorkouts();
    resetActivities();
    resetFavourites();
    resetEventRegistrations();
    resetJoinDraft();
    resetSavedPath();
    resetWorkoutChecklist();
    resetProteinLog();
    resetMemberPrs();
    resetStaffAccounts();
  };

  const value = useMemo(
    () => ({
      isSeedMode: IS_SEED_MODE,
      apiLoading,
      apiError,
      sessionExpired,
      dismissSessionExpired: () => setSessionExpired(false),
      refreshClubData,
      storageMode,
      isOnline,
      theme,
      toggleTheme,
      members,
      setMembers,
      trainers,
      setTrainers,
      membershipPlans,
      setMembershipPlans,
      equipment,
      setEquipment,
      memberMemberships,
      setMemberMemberships,
      workoutPlans,
      setWorkoutPlans,
      dietPlans,
      setDietPlans,
      membersDiets,
      setMembersDiets,
      trainerSchedule,
      setTrainerSchedule,
      events,
      setEvents,
      payments,
      setPayments,
      attendance,
      setAttendance,
      memberWorkouts,
      setMemberWorkouts,
      activities,
      setActivities,
      favourites,
      toggleFavouriteTrainer,
      toggleFavouriteProgram,
      eventRegistrations,
      registerForEvent,
      joinDraft,
      setJoinDraft,
      resetJoinDraft,
      savedPath,
      setSavedPath,
      workoutChecklist,
      setWorkoutChecklist,
      proteinLog,
      setProteinLog,
      memberPrs,
      setMemberPrs,
      demoAuth,
      setDemoAuth,
      staffAccounts,
      registerStaffAccount,
      enrollNewMember,
      recordDemoPayment,
      assignDietToMember,
      checkInMember,
      resetAllDemoData,
    }),
    [
      apiLoading,
      apiError,
      sessionExpired,
      refreshClubData,
      storageMode,
      isOnline,
      theme,
      members,
      trainers,
      membershipPlans,
      equipment,
      memberMemberships,
      workoutPlans,
      dietPlans,
      membersDiets,
      trainerSchedule,
      events,
      payments,
      attendance,
      memberWorkouts,
      activities,
      favourites,
      eventRegistrations,
      joinDraft,
      savedPath,
      workoutChecklist,
      proteinLog,
      memberPrs,
      demoAuth,
      staffAccounts,
    ]
  );

  return <ForgeContext.Provider value={value}>{children}</ForgeContext.Provider>;
}

export function useForgeData() {
  const ctx = useContext(ForgeContext);
  if (!ctx) throw new Error('useForgeData must be used inside ForgeProvider');
  return ctx;
}
