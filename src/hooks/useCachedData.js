import { useCallback, useEffect, useState } from 'react';

const memoryFallback = new Map();

function canUseLocalStorage() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    const probeKey = '__fh_probe__';
    window.localStorage.setItem(probeKey, '1');
    window.localStorage.removeItem(probeKey);
    return true;
  } catch {
    return false;
  }
}

export function readStorage(key, fallback) {
  try {
    if (canUseLocalStorage()) {
      const raw = window.localStorage.getItem(key);
      if (raw === null) return fallback;
      const parsed = JSON.parse(raw);
      return parsed ?? fallback;
    }
    return memoryFallback.has(key) ? memoryFallback.get(key) : fallback;
  } catch {
    return fallback;
  }
}

export function writeStorage(key, value) {
  try {
    if (canUseLocalStorage()) {
      window.localStorage.setItem(key, JSON.stringify(value));
      return { ok: true, mode: 'localStorage' };
    }
    memoryFallback.set(key, value);
    return { ok: true, mode: 'memory' };
  } catch {
    memoryFallback.set(key, value);
    return { ok: false, mode: 'memory' };
  }
}

export function removeStorage(key) {
  try {
    if (canUseLocalStorage()) {
      window.localStorage.removeItem(key);
    }
  } catch {
    // Ignore storage block errors gracefully
  }
  memoryFallback.delete(key);
}

/**
 * Reusable cached state hook backed by localStorage with safe fallback
 * when storage is missing, blocked, full, or corrupted.
 */
export function useCachedData(key, initialValue) {
  const [storageMode, setStorageMode] = useState(() =>
    canUseLocalStorage() ? 'localStorage' : 'memory'
  );

  const [data, setData] = useState(() => {
    const resolvedInitial =
      typeof initialValue === 'function' ? initialValue() : initialValue;
    const cached = readStorage(key, undefined);
    if (cached !== undefined) {
      if (Array.isArray(resolvedInitial) && !Array.isArray(cached)) {
        return resolvedInitial;
      }
      return cached;
    }
    writeStorage(key, resolvedInitial);
    return resolvedInitial;
  });

  useEffect(() => {
    const result = writeStorage(key, data);
    setStorageMode(result.mode);
  }, [key, data]);

  const updateData = useCallback((updater) => {
    setData((prev) => (typeof updater === 'function' ? updater(prev) : updater));
  }, []);

  const resetData = useCallback(() => {
    const resolvedInitial =
      typeof initialValue === 'function' ? initialValue() : initialValue;
    writeStorage(key, resolvedInitial);
    setData(resolvedInitial);
  }, [key, initialValue]);

  return [data, updateData, resetData, storageMode];
}
