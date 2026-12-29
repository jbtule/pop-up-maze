// The sync service, all in memory, for tests.
import { handle } from '../sync/src/api.js';
import { Profile, memoryStore, Limiter, memoryLimiterStore, Space, memorySpaceStore, KEEP_DAYS } from '../sync/src/profile.js';

export const SITE = 'https://tools.tuley.name';
export const HOST = 'https://pop-up-maze-sync.asset-data.stream';
export const TOKEN = 'T'.repeat(43);
// A Durable Object's storage, for its alarm: set, read, and cleared when it goes off (expire).
export const fakeStorage = (sql) => ({ sql, at: null, async setAlarm(t) { this.at = t; }, async getAlarm() { return this.at; } });
export async function expire(profile) {
  if (profile.storage) profile.storage.at = null;
  const now = profile.now;
  profile.now = () => Date.now() + (KEEP_DAYS + 1) * 86400000;
  try { await profile.alarm(); } finally { profile.now = now; }
}
export function service() {
  const profiles = new Map(), limiters = new Map(), space = new Space({ store: memorySpaceStore() });
  const alarmAt = (id) => profiles.get(id).storage.at;
  const env = {
    PROFILE: {
      idFromName: (name) => name,
      get: (id) => {
        if (!profiles.has(id)) profiles.set(id, new Profile({ name: id, store: memoryStore(), storage: fakeStorage() }, env));
        return { fetch: (req) => profiles.get(id).fetch(req) };
      }
    },
    SPACE: { idFromName: (name) => name, get: () => ({ fetch: (url, init) => space.fetch(new Request(url, init)) }) },
    LIMITER: {
      idFromName: (name) => name,
      get: (id) => {
        if (!limiters.has(id)) limiters.set(id, new Limiter({ store: memoryLimiterStore() }));
        return { fetch: (url, init) => limiters.get(id).fetch(new Request(url, init)) };
      }
    }
  };
  // Every request counted, for checking how few a sync sends.
  const log = [];
  const call = (path, init = {}) => {
    log.push((init.method || 'GET') + ' ' + path);
    return handle(new Request(HOST + path, { ...init, headers: { origin: SITE, 'x-write-token': TOKEN, ...init.headers } }), env);
  };
  return { call, profiles, limiters, space, alarmAt, log, env };
}
