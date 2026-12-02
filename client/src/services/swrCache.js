import { auth } from "../firebase/firebase";

const LAST_UID_KEY = "ssb_last_uid";
const CACHE_PREFIX = "ssb_swr_";

const memoryCache = new Map();
const inFlightRequests = new Map();

export function getActiveUid() {
  const currentUid = auth.currentUser?.uid;
  if (currentUid) {
    try {
      localStorage.setItem(LAST_UID_KEY, currentUid);
    } catch {
      // Ignore storage errors
    }
    return currentUid;
  }

  try {
    return localStorage.getItem(LAST_UID_KEY) || "default";
  } catch {
    return "default";
  }
}

function buildStorageKey(resourceKey, uid = getActiveUid()) {
  return `${CACHE_PREFIX}${uid}_${resourceKey}`;
}

export function getSwrCache(resourceKey, uid = getActiveUid()) {
  const storageKey = buildStorageKey(resourceKey, uid);
  if (memoryCache.has(storageKey)) {
    return memoryCache.get(storageKey);
  }

  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    memoryCache.set(storageKey, parsed);
    return parsed;
  } catch {
    return null;
  }
}

export function setSwrCache(resourceKey, data, uid = getActiveUid()) {
  const storageKey = buildStorageKey(resourceKey, uid);
  memoryCache.set(storageKey, data);

  try {
    localStorage.setItem(storageKey, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Fetch and update SWR cache with in-flight request deduplication.
 */
export async function revalidateSwr(resourceKey, fetcher, uid = getActiveUid()) {
  const storageKey = buildStorageKey(resourceKey, uid);

  if (inFlightRequests.has(storageKey)) {
    return inFlightRequests.get(storageKey);
  }

  const promise = Promise.resolve()
    .then(() => fetcher())
    .then((data) => {
      if (data !== undefined && data !== null) {
        setSwrCache(resourceKey, data, uid);
      }
      return data;
    })
    .finally(() => {
      inFlightRequests.delete(storageKey);
    });

  inFlightRequests.set(storageKey, promise);
  return promise;
}

export function clearAllSwrCache() {
  memoryCache.clear();
  inFlightRequests.clear();
  try {
    const keysToRemove = [];
    for (let i = 0; i < localStorage.length; i += 1) {
      const k = localStorage.key(i);
      if (k && (k.startsWith(CACHE_PREFIX) || k === LAST_UID_KEY)) {
        keysToRemove.push(k);
      }
    }
    keysToRemove.forEach((k) => localStorage.removeItem(k));
  } catch {
    // Ignore storage errors
  }
}
