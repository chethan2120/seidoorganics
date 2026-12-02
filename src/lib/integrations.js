/**
 * Backend and payment integration points.
 *
 * No order API, payment gateway or mailing service has been supplied.
 * These functions store a draft on the device and return an honest result.
 * Replace the bodies when Seido Organics connects a server. Do not show a
 * successful payment from here.
 */

const NEWSLETTER_KEY = "seido-newsletter";
const DRAFTS_KEY = "seido-order-drafts";
const CONTACT_KEY = "seido-contact-drafts";
const ACCOUNT_KEY = "seido-account-interest";

function read(key) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveNewsletter(email) {
  const list = read(NEWSLETTER_KEY);
  const exists = list.includes(email);
  if (!exists) {
    list.push(email);
    localStorage.setItem(NEWSLETTER_KEY, JSON.stringify(list));
  }
  return { ok: true, stored: "device", duplicate: exists, delivery: "not_connected" };
}

export function saveCheckoutDraft(draft) {
  const reference = `SEIDO-DRAFT-${Date.now().toString(36).toUpperCase()}`;
  const record = {
    ...draft,
    reference,
    status: "draft",
    payment: "not_connected",
    createdAt: new Date().toISOString(),
  };
  const all = read(DRAFTS_KEY);
  all.push(record);
  localStorage.setItem(DRAFTS_KEY, JSON.stringify(all));
  return record;
}

export function listCheckoutDrafts() {
  return read(DRAFTS_KEY).slice().reverse();
}

export function listContactDrafts() {
  return read(CONTACT_KEY).slice().reverse();
}

export function saveContactDraft(message) {
  const all = read(CONTACT_KEY);
  const record = { ...message, createdAt: new Date().toISOString() };
  all.push(record);
  localStorage.setItem(CONTACT_KEY, JSON.stringify(all));
  return { ok: true, stored: "device", delivery: "mailto" };
}

export function saveAccountInterest(entry) {
  const all = read(ACCOUNT_KEY);
  all.push({ ...entry, createdAt: new Date().toISOString() });
  localStorage.setItem(ACCOUNT_KEY, JSON.stringify(all));
  return { ok: true, stored: "device", accounts: "not_connected" };
}

export function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
}
