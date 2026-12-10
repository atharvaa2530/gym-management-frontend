const rawEnv = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : {};

export function parseEnvConfig(env = rawEnv) {
  const seedRaw = String(env.VITE_ENABLE_SEED_DATA ?? 'true')
    .trim()
    .toLowerCase();
  const enableSeedData = seedRaw !== 'false' && seedRaw !== '0' && seedRaw !== 'no';

  const rawBaseUrl = String(env.VITE_API_BASE_URL || 'http://localhost:8000/api').trim();
  const apiBaseUrl = rawBaseUrl.replace(/\/+$/, '');

  const parsedTimeout = Number(env.VITE_API_TIMEOUT_MS);
  const apiTimeoutMs =
    Number.isFinite(parsedTimeout) && parsedTimeout >= 1000 ? parsedTimeout : 10000;

  const appName = String(env.VITE_APP_NAME || 'FORGE HOUSE').trim() || 'FORGE HOUSE';

  return {
    appName,
    enableSeedData,
    apiBaseUrl,
    apiTimeoutMs,
  };
}

export const ENV_CONFIG = parseEnvConfig(rawEnv);
export const IS_SEED_MODE = ENV_CONFIG.enableSeedData;
