import { API_ENDPOINTS } from '../config/api.js';
import { IS_SEED_MODE } from '../config/env.js';
import { apiClient, clearAuthToken, setAuthToken } from './apiClient.js';

export const authService = {
  async login(credentials) {
    if (IS_SEED_MODE) {
      return { ok: true, source: 'seed', data: credentials };
    }
    try {
      const res = await apiClient.post(API_ENDPOINTS.auth.login, credentials);
      if (res?.token) setAuthToken(res.token);
      return { ok: true, source: 'api', data: res };
    } catch (error) {
      return { ok: false, source: 'api', error };
    }
  },

  async registerMember(payload) {
    if (IS_SEED_MODE) {
      return { ok: true, source: 'seed', data: payload };
    }
    try {
      const res = await apiClient.post(API_ENDPOINTS.auth.registerMember, payload);
      if (res?.token) setAuthToken(res.token);
      return { ok: true, source: 'api', data: res };
    } catch (error) {
      return { ok: false, source: 'api', error };
    }
  },

  async registerStaff(payload) {
    if (IS_SEED_MODE) {
      return { ok: true, source: 'seed', data: payload };
    }
    try {
      const res = await apiClient.post(API_ENDPOINTS.auth.registerStaff, payload);
      if (res?.token) setAuthToken(res.token);
      return { ok: true, source: 'api', error: null, data: res };
    } catch (error) {
      return { ok: false, source: 'api', error };
    }
  },

  async logout() {
    clearAuthToken();
    if (IS_SEED_MODE) return { ok: true, source: 'seed' };
    try {
      await apiClient.post(API_ENDPOINTS.auth.logout);
      return { ok: true, source: 'api' };
    } catch (error) {
      return { ok: false, source: 'api', error };
    }
  },
};
