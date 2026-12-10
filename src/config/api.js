import { ENV_CONFIG } from './env.js';

export const API_CONFIG = {
  baseUrl: ENV_CONFIG.apiBaseUrl,
  timeoutMs: ENV_CONFIG.apiTimeoutMs,
  withCredentials: false,
};

export const API_ENDPOINTS = {
  auth: {
    login: '/auth/login',
    registerMember: '/auth/register/member',
    registerStaff: '/auth/register/staff',
    logout: '/auth/logout',
    me: '/auth/me',
    refresh: '/auth/refresh',
  },
  club: {
    snapshot: '/club/snapshot',
    members: '/members',
    memberById: (id) => `/members/${id}`,
    trainers: '/trainers',
    trainerById: (id) => `/trainers/${id}`,
    membershipPlans: '/membership-plans',
    equipment: '/equipment',
    memberMemberships: '/member-memberships',
    workoutPlans: '/workout-plans',
    dietPlans: '/diet-plans',
    membersDiets: '/members-diets',
    trainerSchedule: '/trainer-schedule',
    events: '/events',
    registerEvent: (eventId) => `/events/${eventId}/register`,
    payments: '/payments',
    attendance: '/attendance',
    memberWorkouts: '/member-workouts',
    activities: '/activities',
  },
};

export function buildApiUrl(endpoint, baseUrl = API_CONFIG.baseUrl) {
  if (/^https?:\/\//i.test(endpoint)) {
    return endpoint;
  }
  const normalizedBase = String(baseUrl || '').replace(/\/+$/, '');
  const normalizedPath = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  return `${normalizedBase}${normalizedPath}`;
}
