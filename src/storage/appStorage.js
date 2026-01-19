import * as FileSystem from 'expo-file-system/legacy';

const STORAGE_KEY = 'hackahub:app_state_v1';
const FILE_PATH = `${FileSystem.documentDirectory ?? ''}hackahub-app-state.json`;

let memoryCache = null;

function isWeb() {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

export async function getAppState() {
  if (memoryCache) {
    return memoryCache;
  }

  if (isWeb()) {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      memoryCache = raw ? JSON.parse(raw) : {};
      return memoryCache;
    } catch {
      memoryCache = {};
      return memoryCache;
    }
  }

  try {
    const info = await FileSystem.getInfoAsync(FILE_PATH);
    if (!info.exists) {
      memoryCache = {};
      return memoryCache;
    }
    const raw = await FileSystem.readAsStringAsync(FILE_PATH);
    memoryCache = raw ? JSON.parse(raw) : {};
    return memoryCache;
  } catch {
    memoryCache = {};
    return memoryCache;
  }
}

export async function setAppState(nextState) {
  memoryCache = nextState ?? {};

  if (isWeb()) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(memoryCache));
    } catch {
      // ignore
    }
    return;
  }

  try {
    await FileSystem.writeAsStringAsync(FILE_PATH, JSON.stringify(memoryCache));
  } catch {
    // ignore
  }
}

export async function setAppStateKey(key, value) {
  const state = await getAppState();
  const next = { ...state, [key]: value };
  await setAppState(next);
  return next;
}

export async function getAppStateKey(key, fallback = null) {
  const state = await getAppState();
  return Object.prototype.hasOwnProperty.call(state, key) ? state[key] : fallback;
}

