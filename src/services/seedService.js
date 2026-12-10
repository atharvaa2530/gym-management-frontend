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
} from '../data/index.js';
import { getTodayISO } from '../utils/formatters.js';

export const DEMO_STAFF_ACCOUNTS = [
  {
    staff_id: 'STF-TRN-01',
    role: 'trainer',
    roleLabel: 'Gym Trainer',
    name: 'Vikram Rathore',
    email: 'trainer.demo@forgehouse.club',
    department: 'Strength & Barbell Pit',
    photo: '/images/trainers/coach-vikram.jpg',
    defaultTab: 'assignments',
  },
  {
    staff_id: 'STF-REC-02',
    role: 'reception',
    roleLabel: 'Reception Staff',
    name: 'Nandini Kulkarni',
    email: 'reception.demo@forgehouse.club',
    department: 'Front Desk & Check-In',
    photo: '/images/trainers/coach-ananya.jpg',
    defaultTab: 'attendance',
  },
  {
    staff_id: 'STF-DIE-03',
    role: 'dietitian',
    roleLabel: 'Club Dietitian',
    name: 'Dr. Kavya Iyer',
    email: 'dietitian.demo@forgehouse.club',
    department: 'Nutrition & Macro Lab',
    photo: '/images/trainers/dietitian-kavya.webp',
    defaultTab: 'diets',
  },
  {
    staff_id: 'STF-ADM-04',
    role: 'admin',
    roleLabel: 'Club Admin',
    name: 'Devika Menon',
    email: 'admin.demo@forgehouse.club',
    department: 'Full Club Operations',
    photo: '/images/trainers/coach-devika.avif',
    defaultTab: 'members',
  },
];

export const INITIAL_SEED_UI_STATE = {
  favourites: { trainers: [1], programs: [101] },
  proteinLog: {
    date: getTodayISO(),
    grams: 85,
    meals: ['Breakfast: Eggs & Oats (42g)', 'Post-Lift Shake (43g)'],
  },
  memberPrs: [
    { id: 1, lift: 'Back Squat', weight: 145, date: '2026-11-10' },
    { id: 2, lift: 'Back Squat', weight: 152.5, date: '2026-11-28' },
    { id: 3, lift: 'Deadlift', weight: 180, date: '2026-12-03' },
    { id: 4, lift: 'Bench Press', weight: 102.5, date: '2026-12-05' },
  ],
};

export function getSeedClubSnapshot() {
  return {
    members: initialMembers,
    trainers: initialTrainers,
    membershipPlans: initialMembershipPlans,
    equipment: initialEquipment,
    memberMemberships: initialMemberMemberships,
    workoutPlans: initialWorkoutPlans,
    dietPlans: initialDietPlans,
    membersDiets: initialMembersDiets,
    trainerSchedule: initialTrainerSchedule,
    events: initialEvents,
    payments: initialPayments,
    attendance: initialAttendance,
    memberWorkouts: initialMemberWorkouts,
    activities: initialActivities,
    staffAccounts: DEMO_STAFF_ACCOUNTS,
  };
}
