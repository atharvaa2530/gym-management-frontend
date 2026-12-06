import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  initialActivities,
  initialAttendance,
  initialDietPlans,
  initialEquipment,
  initialEvents,
  initialMemberMemberships,
  initialMembers,
  initialMembersDiets,
  initialMembershipPlans,
  initialMemberWorkouts,
  initialPayments,
  initialTrainers,
  initialTrainerSchedule,
  initialWorkoutPlans,
} from '../data';
import { useCachedData } from '../hooks/useCachedData';
import {
  addMonthsToDate,
  getCurrentTimeHHMM,
  getDiscountedPrice,
  getTodayISO,
} from '../utils/formatters';

const ForgeContext = createContext(null);

export function ForgeProvider({ children }) {
  const [members, setMembers, resetMembers, storageMode] = useCachedData(
    'fh_v2_members',
    initialMembers
  );
  const [trainers, setTrainers, resetTrainers] = useCachedData(
    'fh_v2_trainers',
    initialTrainers
  );
  const [membershipPlans, setMembershipPlans, resetMembershipPlans] = useCachedData(
    'fh_v2_membership_plan',
    initialMembershipPlans
  );
  const [equipment, setEquipment, resetEquipment] = useCachedData(
    'fh_equipment',
    initialEquipment
  );
  const [memberMemberships, setMemberMemberships, resetMemberMemberships] = useCachedData(
    'fh_member_membership',
    initialMemberMemberships
  );
  const [workoutPlans, setWorkoutPlans, resetWorkoutPlans] = useCachedData(
    'fh_workout_plans',
    initialWorkoutPlans
  );
  const [dietPlans, setDietPlans, resetDietPlans] = useCachedData(
    'fh_dietplans',
    initialDietPlans
  );
  const [membersDiets, setMembersDiets, resetMembersDiets] = useCachedData(
    'fh_members_diets',
    initialMembersDiets
  );
  const [trainerSchedule, setTrainerSchedule, resetTrainerSchedule] = useCachedData(
    'fh_trainer_schedule',
    initialTrainerSchedule
  );
  const [events, setEvents, resetEvents] = useCachedData(
    'fh_events',
    initialEvents
  );
  const [payments, setPayments, resetPayments] = useCachedData(
    'fh_payments',
    initialPayments
  );
  const [attendance, setAttendance, resetAttendance] = useCachedData(
    'fh_attendance',
    initialAttendance
  );
  const [memberWorkouts, setMemberWorkouts, resetMemberWorkouts] = useCachedData(
    'fh_member_workouts',
    initialMemberWorkouts
  );
  const [activities, setActivities, resetActivities] = useCachedData(
    'fh_activities',
    initialActivities
  );

  // Visitor & Portal UI State
  const [favourites, setFavourites, resetFavourites] = useCachedData('fh_favourites', {
    trainers: [1],
    programs: [101],
  });
  const [eventRegistrations, setEventRegistrations, resetEventRegistrations] =
    useCachedData('fh_event_registrations', []);
  const [joinDraft, setJoinDraft, resetJoinDraft] = useCachedData('fh_join_draft', null);
  const [savedPath, setSavedPath, resetSavedPath] = useCachedData('fh_saved_path', null);
  const [workoutChecklist, setWorkoutChecklist, resetWorkoutChecklist] = useCachedData(
    'fh_workout_checklist',
    {}
  );
  const [proteinLog, setProteinLog, resetProteinLog] = useCachedData('fh_protein_log', {
    date: getTodayISO(),
    grams: 85,
    meals: ['Breakfast: Eggs & Oats (42g)', 'Post-Lift Shake (43g)'],
  });
  const [memberPrs, setMemberPrs, resetMemberPrs] = useCachedData('fh_v2_member_prs', [
    { id: 1, lift: 'Back Squat', weight: 145, date: '2026-11-10' },
    { id: 2, lift: 'Back Squat', weight: 152.5, date: '2026-11-28' },
    { id: 3, lift: 'Deadlift', weight: 180, date: '2026-12-03' },
    { id: 4, lift: 'Bench Press', weight: 102.5, date: '2026-12-05' },
  ]);
  const [theme, setTheme] = useCachedData('fh_theme', 'dark');
  const [demoAuth, setDemoAuth] = useCachedData('fh_demo_auth', {
    memberId: null,
    adminSignedIn: false,
  });

  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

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
    setDemoAuth((prev) => ({ ...prev, memberId: nextMemberId }));
    resetJoinDraft();

    return { member: newMember, subscription: newSub, payment: newPayment, plan: selectedPlan };
  };

  const checkInMember = (memberId) => {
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

  const resetAllDemoData = () => {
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
  };

  const value = useMemo(
    () => ({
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
      enrollNewMember,
      checkInMember,
      resetAllDemoData,
    }),
    [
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
    ]
  );

  return <ForgeContext.Provider value={value}>{children}</ForgeContext.Provider>;
}

export function useForgeData() {
  const ctx = useContext(ForgeContext);
  if (!ctx) throw new Error('useForgeData must be used inside ForgeProvider');
  return ctx;
}
