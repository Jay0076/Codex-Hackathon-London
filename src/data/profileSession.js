export const USER_KEY = 'wellday-demo-user';
export const GUEST_KEY = 'wellday-demo-guest';
export const PREFERENCES_KEY = 'wellness-demo-preferences';

export function readCurrentUser(storage = globalThis.localStorage) {
  try {
    const user = JSON.parse(storage.getItem(USER_KEY) || 'null');
    return user && typeof user.displayName === 'string' ? user : null;
  } catch { return null; }
}

export function profileScope(storage = globalThis.localStorage) {
  const user = readCurrentUser(storage);
  // Keep existing, unscoped profiles readable without rewriting their records.
  return user ? user.id || 'legacy' : 'guest';
}

export function storageForProfile(id, storage = globalThis.localStorage) {
  if (id === 'legacy') return storage;
  const keyFor = key => `wellday.profile.${encodeURIComponent(id)}.${key}`;
  return {
    getItem: key => storage.getItem(keyFor(key)),
    setItem: (key, value) => storage.setItem(keyFor(key), value),
    removeItem: key => storage.removeItem(keyFor(key)),
  };
}

export function profileStorage(storage = globalThis.localStorage) {
  return storageForProfile(profileScope(storage), storage);
}

export function activateProfile(user, storage = globalThis.localStorage) {
  storage.setItem(USER_KEY, JSON.stringify(user));
  storage.removeItem(GUEST_KEY);
}

export function createLocalProfile(displayName, storage = globalThis.localStorage) {
  const user = { id: crypto.randomUUID(), displayName: displayName.trim().slice(0, 32) || 'WellDay member', mode: 'fresh' };
  activateProfile(user, storage);
  return user;
}

export function endProfileSession(storage = globalThis.localStorage) {
  storage.removeItem(USER_KEY);
  storage.removeItem(GUEST_KEY);
}
