import { API_ENDPOINTS } from '../config/api.js';
import { IS_SEED_MODE } from '../config/env.js';
import { apiClient } from './apiClient.js';
import { getSeedClubSnapshot } from './seedService.js';

export const EMPTY_CLUB_SNAPSHOT = {
  members: [],
  trainers: [],
  membershipPlans: [],
  equipment: [],
  memberMemberships: [],
  workoutPlans: [],
  dietPlans: [],
  membersDiets: [],
  trainerSchedule: [],
  events: [],
  payments: [],
  attendance: [],
  memberWorkouts: [],
  activities: [],
  staffAccounts: [],
};

function normalizeSnapshot(raw = {}) {
  return {
    members: Array.isArray(raw.members) ? raw.members : [],
    trainers: Array.isArray(raw.trainers) ? raw.trainers : [],
    membershipPlans: Array.isArray(raw.membershipPlans)
      ? raw.membershipPlans
      : Array.isArray(raw.membership_plans)
        ? raw.membership_plans
        : [],
    equipment: Array.isArray(raw.equipment) ? raw.equipment : [],
    memberMemberships: Array.isArray(raw.memberMemberships)
      ? raw.memberMemberships
      : Array.isArray(raw.member_memberships)
        ? raw.member_memberships
        : [],
    workoutPlans: Array.isArray(raw.workoutPlans)
      ? raw.workoutPlans
      : Array.isArray(raw.workout_plans)
        ? raw.workout_plans
        : [],
    dietPlans: Array.isArray(raw.dietPlans)
      ? raw.dietPlans
      : Array.isArray(raw.diet_plans)
        ? raw.diet_plans
        : [],
    membersDiets: Array.isArray(raw.membersDiets)
      ? raw.membersDiets
      : Array.isArray(raw.members_diets)
        ? raw.members_diets
        : [],
    trainerSchedule: Array.isArray(raw.trainerSchedule)
      ? raw.trainerSchedule
      : Array.isArray(raw.trainer_schedule)
        ? raw.trainer_schedule
        : [],
    events: Array.isArray(raw.events) ? raw.events : [],
    payments: Array.isArray(raw.payments) ? raw.payments : [],
    attendance: Array.isArray(raw.attendance) ? raw.attendance : [],
    memberWorkouts: Array.isArray(raw.memberWorkouts)
      ? raw.memberWorkouts
      : Array.isArray(raw.member_workouts)
        ? raw.member_workouts
        : [],
    activities: Array.isArray(raw.activities) ? raw.activities : [],
    staffAccounts: Array.isArray(raw.staffAccounts)
      ? raw.staffAccounts
      : Array.isArray(raw.staff_accounts)
        ? raw.staff_accounts
        : [],
  };
}

export const gymService = {
  async fetchClubSnapshot({ signal } = {}) {
    if (IS_SEED_MODE) {
      return {
        ok: true,
        source: 'seed',
        data: getSeedClubSnapshot(),
        error: null,
      };
    }

    try {
      const payload = await apiClient.get(API_ENDPOINTS.club.snapshot, { signal });
      return {
        ok: true,
        source: 'api',
        data: normalizeSnapshot(payload?.data || payload),
        error: null,
      };
    } catch (error) {
      return {
        ok: false,
        source: 'api',
        data: EMPTY_CLUB_SNAPSHOT,
        error,
      };
    }
  },

  async enrollMember(formValues) {
    if (IS_SEED_MODE) return { ok: true, source: 'seed', data: null };
    try {
      const data = await apiClient.post(API_ENDPOINTS.club.members, formValues);
      return { ok: true, source: 'api', data };
    } catch (error) {
      return { ok: false, source: 'api', error };
    }
  },

  async recordPayment(paymentPayload) {
    if (IS_SEED_MODE) return { ok: true, source: 'seed', data: null };
    try {
      const data = await apiClient.post(API_ENDPOINTS.club.payments, paymentPayload);
      return { ok: true, source: 'api', data };
    } catch (error) {
      return { ok: false, source: 'api', error };
    }
  },

  async registerEvent(eventId, attendee) {
    if (IS_SEED_MODE) return { ok: true, source: 'seed', data: null };
    try {
      const data = await apiClient.post(API_ENDPOINTS.club.registerEvent(eventId), attendee);
      return { ok: true, source: 'api', data };
    } catch (error) {
      return { ok: false, source: 'api', error };
    }
  },

  async checkIn(memberId) {
    if (IS_SEED_MODE) return { ok: true, source: 'seed', data: null };
    try {
      const data = await apiClient.post(API_ENDPOINTS.club.attendance, { member_id: memberId });
      return { ok: true, source: 'api', data };
    } catch (error) {
      return { ok: false, source: 'api', error };
    }
  },

  async assignDiet(payload) {
    if (IS_SEED_MODE) return { ok: true, source: 'seed', data: null };
    try {
      const data = await apiClient.post(API_ENDPOINTS.club.membersDiets, payload);
      return { ok: true, source: 'api', data };
    } catch (error) {
      return { ok: false, source: 'api', error };
    }
  },
};
