import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";

const DATA_DIR = path.join(process.cwd(), "data");
const STORE_PATH = path.join(DATA_DIR, "store.json");

function nowIso() {
  return new Date().toISOString();
}

function defaultStore() {
  return {
    users: [],
    places: [],
    apiKeys: [],
    limits: {
      dailyTokenLimit: 50000,
      perUserDailyLimit: 2000,
      maxRequestsPerMinute: 120,
      maxPlacesPerTrip: 16,
      updatedAt: nowIso(),
    },
    audit: [],
  };
}

function normalizeStore(parsed) {
  return {
    users: Array.isArray(parsed?.users) ? parsed.users : [],
    places: Array.isArray(parsed?.places) ? parsed.places : [],
    apiKeys: Array.isArray(parsed?.apiKeys) ? parsed.apiKeys : [],
    limits: {
      dailyTokenLimit: Number(parsed?.limits?.dailyTokenLimit) || 50000,
      perUserDailyLimit: Number(parsed?.limits?.perUserDailyLimit) || 2000,
      maxRequestsPerMinute: Number(parsed?.limits?.maxRequestsPerMinute) || 120,
      maxPlacesPerTrip: Number(parsed?.limits?.maxPlacesPerTrip) || 16,
      updatedAt: parsed?.limits?.updatedAt || nowIso(),
    },
    audit: Array.isArray(parsed?.audit) ? parsed.audit : [],
  };
}

export function cleanText(value, max = 140) {
  if (typeof value !== "string") {
    return "";
  }
  return value.trim().slice(0, max);
}

export async function ensureStore() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(STORE_PATH);
  } catch {
    await fs.writeFile(STORE_PATH, `${JSON.stringify(defaultStore(), null, 2)}\n`, "utf8");
  }
}

export async function readStore() {
  await ensureStore();
  try {
    const raw = await fs.readFile(STORE_PATH, "utf8");
    const parsed = JSON.parse(raw);
    return normalizeStore(parsed);
  } catch {
    return defaultStore();
  }
}

export async function writeStore(store) {
  await ensureStore();
  await fs.writeFile(STORE_PATH, `${JSON.stringify(store, null, 2)}\n`, "utf8");
}

export function appendAudit(store, action, by, details = "") {
  store.audit.unshift({
    id: crypto.randomUUID(),
    action,
    by,
    details,
    at: nowIso(),
  });

  if (store.audit.length > 200) {
    store.audit = store.audit.slice(0, 200);
  }
}

export function nowTimestamp() {
  return nowIso();
}
