const ATTEMPTS = new Map();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 20;

function cleanup(now) {
  for (const [key, value] of ATTEMPTS.entries()) {
    if (value.expiresAt < now) {
      ATTEMPTS.delete(key);
    }
  }
}

export function canAttemptLogin(identifier) {
  const now = Date.now();
  cleanup(now);

  const key = String(identifier || "unknown");
  const item = ATTEMPTS.get(key);
  if (!item) {
    return true;
  }

  return item.count < MAX_ATTEMPTS;
}

export function registerLoginFailure(identifier) {
  const now = Date.now();
  const key = String(identifier || "unknown");
  const prev = ATTEMPTS.get(key);

  if (!prev || prev.expiresAt < now) {
    ATTEMPTS.set(key, {
      count: 1,
      expiresAt: now + WINDOW_MS,
    });
    return;
  }

  ATTEMPTS.set(key, {
    count: prev.count + 1,
    expiresAt: prev.expiresAt,
  });
}

export function clearLoginAttempts(identifier) {
  const key = String(identifier || "unknown");
  ATTEMPTS.delete(key);
}
