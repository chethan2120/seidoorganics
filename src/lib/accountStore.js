/**
 * Customer profile for the current tab session.
 *
 * There is no account server. These details stay in memory only, so a refresh
 * or a new tab starts empty. Do not copy this into localStorage or sessionStorage:
 * that would leave a name, phone and address on the device without an account.
 */

let profile = null;
const listeners = new Set();

export function readProfile() {
  return profile;
}

export function writeProfile(next) {
  profile = next;
  listeners.forEach((listener) => listener(profile));
  return { ok: true, storage: "memory", durable: false };
}

export function subscribeProfile(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
