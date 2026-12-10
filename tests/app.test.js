import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

import { API_ENDPOINTS, buildApiUrl } from '../src/config/api.js';
import { parseEnvConfig } from '../src/config/env.js';
import {
  ApiError,
  apiRequest,
  clearAuthToken,
  getAuthToken,
  setAuthToken,
} from '../src/services/apiClient.js';
import { EMPTY_CLUB_SNAPSHOT } from '../src/services/gymService.js';
import { getSeedClubSnapshot } from '../src/services/seedService.js';
import { ROUTES } from '../src/utils/routes.js';

const ROOT_DIR = process.cwd();

test('ROUTES defines every application route without undefined entries', () => {
  const expectedKeys = [
    'HOME',
    'PROGRAMS',
    'TRAINERS',
    'TRAINER_DETAIL',
    'MEMBERSHIP',
    'SCHEDULE',
    'EVENTS',
    'EVENT_DETAIL',
    'FACILITIES',
    'JOIN',
    'FIND_MY_PATH',
    'AUTH',
    'PAYMENTS',
    'MEMBER_DASHBOARD',
    'ADMIN_DASHBOARD',
  ];

  for (const key of expectedKeys) {
    assert.equal(typeof ROUTES[key], 'string', `ROUTES.${key} must be a string`);
    assert.ok(ROUTES[key].startsWith('/'), `ROUTES.${key} must start with '/'`);
  }
});

test('parseEnvConfig cleanly toggles seed mode and normalizes API URL', () => {
  const defaultCfg = parseEnvConfig({});
  assert.equal(defaultCfg.enableSeedData, true);
  assert.equal(defaultCfg.apiBaseUrl, 'http://localhost:8000/api');
  assert.equal(defaultCfg.apiTimeoutMs, 10000);

  const prodApiCfg = parseEnvConfig({
    VITE_ENABLE_SEED_DATA: 'false',
    VITE_API_BASE_URL: 'https://api.forgehouse.club/v1///',
    VITE_API_TIMEOUT_MS: '15000',
  });
  assert.equal(prodApiCfg.enableSeedData, false);
  assert.equal(prodApiCfg.apiBaseUrl, 'https://api.forgehouse.club/v1');
  assert.equal(prodApiCfg.apiTimeoutMs, 15000);
});

test('buildApiUrl builds clean URLs without double slashes', () => {
  assert.equal(
    buildApiUrl(API_ENDPOINTS.club.snapshot, 'https://api.example.com/api/'),
    'https://api.example.com/api/club/snapshot'
  );
  assert.equal(
    buildApiUrl(API_ENDPOINTS.club.registerEvent(5), 'https://api.example.com/api'),
    'https://api.example.com/api/events/5/register'
  );
});

test('apiRequest attaches auth token, handles JSON, FormData, 401, and network errors', async () => {
  setAuthToken('test-jwt-token');
  assert.equal(getAuthToken(), 'test-jwt-token');

  let capturedInit;
  const okRes = await apiRequest('/members', {
    method: 'POST',
    baseUrl: 'https://api.example.com',
    body: { full_name: 'Aarav' },
    fetchImpl: async (_url, init) => {
      capturedInit = init;
      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      });
    },
  });
  assert.deepEqual(okRes, { ok: true });
  assert.equal(capturedInit.headers.Authorization, 'Bearer test-jwt-token');
  assert.equal(capturedInit.headers['Content-Type'], 'application/json');

  // Multipart FormData omits explicit Content-Type so boundary is preserved
  const form = new FormData();
  form.append('name', 'Aarav');
  await apiRequest('/upload', {
    method: 'POST',
    baseUrl: 'https://api.example.com',
    body: form,
    fetchImpl: async (_url, init) => {
      capturedInit = init;
      return new Response(JSON.stringify({ uploaded: true }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      });
    },
  });
  assert.equal(capturedInit.headers['Content-Type'], undefined);

  // 401 Unauthorized clears token and flags isUnauthorized
  await assert.rejects(
    () =>
      apiRequest('/protected', {
        baseUrl: 'https://api.example.com',
        fetchImpl: async () =>
          new Response(JSON.stringify({ message: 'Expired token' }), {
            status: 401,
            headers: { 'content-type': 'application/json' },
          }),
      }),
    (err) => err instanceof ApiError && err.isUnauthorized === true && err.status === 401
  );
  assert.equal(getAuthToken(), null);

  // Network/CORS failure raises structured ApiError
  await assert.rejects(
    () =>
      apiRequest('/offline', {
        baseUrl: 'https://api.example.com',
        fetchImpl: async () => {
          throw new TypeError('Failed to fetch');
        },
      }),
    (err) => err instanceof ApiError && err.isNetworkError === true && err.isCorsError === true
  );

  clearAuthToken();
});

test('Seed snapshot and empty snapshot are cleanly separated', () => {
  const seed = getSeedClubSnapshot();
  assert.ok(seed.members.length > 0);
  assert.ok(seed.trainers.length > 0);
  assert.ok(seed.membershipPlans.length > 0);
  assert.ok(seed.events.length > 0);

  for (const [key, list] of Object.entries(EMPTY_CLUB_SNAPSHOT)) {
    assert.ok(Array.isArray(list), `${key} must be an array`);
    assert.equal(list.length, 0, `EMPTY_CLUB_SNAPSHOT.${key} must contain zero fake records`);
  }
});

test('All local image and video assets referenced in src/ exist in public/', () => {
  const srcDir = path.join(ROOT_DIR, 'src');
  const assetRefs = new Set();

  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (/\.(js|jsx)$/.test(entry.name)) {
        const text = fs.readFileSync(fullPath, 'utf8');
        const matches = text.match(/['"]\/(images|videos)\/[^'"]+['"]/g) || [];
        for (const m of matches) {
          assetRefs.add(m.slice(1, -1));
        }
      }
    }
  }

  walk(srcDir);
  assert.ok(assetRefs.size > 0, 'Expected local media references in src/');
  for (const rel of assetRefs) {
    const abs = path.join(ROOT_DIR, 'public', rel.replace(/^\//, ''));
    assert.ok(fs.existsSync(abs), `Missing public asset: ${rel}`);
  }
});

test('vercel.json includes SPA fallback rewrite to /index.html', () => {
  const vercelRaw = fs.readFileSync(path.join(ROOT_DIR, 'vercel.json'), 'utf8');
  const vercelCfg = JSON.parse(vercelRaw);
  assert.ok(
    Array.isArray(vercelCfg.rewrites) &&
      vercelCfg.rewrites.some((r) => r.destination === '/index.html')
  );
});
