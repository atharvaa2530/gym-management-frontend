import { API_CONFIG, buildApiUrl } from '../config/api.js';

const TOKEN_STORAGE_KEY = 'fh_auth_token';
let inMemoryToken = null;

export class ApiError extends Error {
  constructor(
    message,
    {
      status = 0,
      code = 'API_ERROR',
      details = null,
      isNetworkError = false,
      isCorsError = false,
      isTimeout = false,
      isUnauthorized = false,
    } = {}
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
    this.isNetworkError = isNetworkError;
    this.isCorsError = isCorsError;
    this.isTimeout = isTimeout;
    this.isUnauthorized = isUnauthorized;
  }
}

export function getAuthToken() {
  if (inMemoryToken) return inMemoryToken;
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      return window.sessionStorage.getItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage access errors in restricted browsers
  }
  return null;
}

export function setAuthToken(token) {
  inMemoryToken = token || null;
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      if (token) {
        window.sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
      } else {
        window.sessionStorage.removeItem(TOKEN_STORAGE_KEY);
      }
    }
  } catch {
    // Ignore storage access errors
  }
}

export function clearAuthToken() {
  setAuthToken(null);
}

function notifyAuthExpired(error) {
  clearAuthToken();
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('forge:auth-expired', { detail: error }));
  }
}

function isFormDataBody(body) {
  return typeof FormData !== 'undefined' && body instanceof FormData;
}

export async function apiRequest(
  endpoint,
  {
    method = 'GET',
    body,
    headers = {},
    timeoutMs = API_CONFIG.timeoutMs,
    baseUrl = API_CONFIG.baseUrl,
    token,
    signal,
    fetchImpl = typeof fetch !== 'undefined' ? fetch : null,
  } = {}
) {
  if (!fetchImpl) {
    throw new ApiError('Fetch API is not available in this environment.', {
      code: 'NO_FETCH',
      isNetworkError: true,
    });
  }

  const url = buildApiUrl(endpoint, baseUrl);
  const controller = new AbortController();
  let timedOut = false;

  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  const forwardAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) {
      clearTimeout(timer);
      throw new ApiError('Request aborted.', { code: 'ABORTED' });
    }
    signal.addEventListener('abort', forwardAbort, { once: true });
  }

  const authToken = token !== undefined ? token : getAuthToken();
  const isMultipart = isFormDataBody(body);

  const requestHeaders = {
    Accept: 'application/json',
    ...(!isMultipart && body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
    ...headers,
  };

  try {
    const response = await fetchImpl(url, {
      method,
      headers: requestHeaders,
      credentials: API_CONFIG.withCredentials ? 'include' : 'same-origin',
      body:
        body === undefined
          ? undefined
          : isMultipart || typeof body === 'string'
            ? body
            : JSON.stringify(body),
      signal: controller.signal,
    });

    const contentType = response.headers?.get?.('content-type') || '';
    let payload = null;
    if (response.status !== 204) {
      if (contentType.includes('application/json')) {
        payload = await response.json().catch(() => null);
      } else {
        const text = await response.text().catch(() => '');
        payload = text ? { message: text } : null;
      }
    }

    if (!response.ok) {
      const message =
        payload?.message ||
        payload?.error ||
        `Request failed with status ${response.status}.`;
      const apiErr = new ApiError(message, {
        status: response.status,
        code: payload?.code || `HTTP_${response.status}`,
        details: payload,
        isUnauthorized: response.status === 401,
      });

      if (response.status === 401) {
        notifyAuthExpired(apiErr);
      }

      throw apiErr;
    }

    return payload;
  } catch (err) {
    if (err instanceof ApiError) {
      throw err;
    }
    if (timedOut || err?.name === 'AbortError') {
      throw new ApiError(
        `Request timed out after ${Math.round(timeoutMs / 1000)}s. Please check backend connectivity.`,
        {
          code: 'TIMEOUT',
          isTimeout: true,
          isNetworkError: true,
        }
      );
    }

    const msg = String(err?.message || '');
    const looksLikeCorsOrOffline =
      err instanceof TypeError || /failed to fetch|networkerror|cors|load failed/i.test(msg);

    throw new ApiError(
      looksLikeCorsOrOffline
        ? 'Unable to reach backend API. Verify the server is running and CORS allows this origin.'
        : msg || 'Unexpected network error.',
      {
        code: looksLikeCorsOrOffline ? 'NETWORK_OR_CORS' : 'NETWORK_ERROR',
        isNetworkError: true,
        isCorsError: looksLikeCorsOrOffline,
      }
    );
  } finally {
    clearTimeout(timer);
    if (signal) {
      signal.removeEventListener('abort', forwardAbort);
    }
  }
}

export const apiClient = {
  get: (endpoint, opts) => apiRequest(endpoint, { ...opts, method: 'GET' }),
  post: (endpoint, body, opts) => apiRequest(endpoint, { ...opts, method: 'POST', body }),
  put: (endpoint, body, opts) => apiRequest(endpoint, { ...opts, method: 'PUT', body }),
  patch: (endpoint, body, opts) => apiRequest(endpoint, { ...opts, method: 'PATCH', body }),
  delete: (endpoint, opts) => apiRequest(endpoint, { ...opts, method: 'DELETE' }),
};
