import fs from "node:fs";
import path from "node:path";

function readLocalEnv() {
  const candidates = [".env.local", ".env"];
  const output = {};

  for (const candidate of candidates) {
    const filePath = path.resolve(process.cwd(), candidate);
    if (!fs.existsSync(filePath)) {
      continue;
    }

    const lines = fs.readFileSync(filePath, "utf8").split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) {
        continue;
      }
      const index = trimmed.indexOf("=");
      const key = trimmed.slice(0, index).trim();
      const value = trimmed.slice(index + 1).trim().replace(/^['"]|['"]$/g, "");
      if (key && !(key in output)) {
        output[key] = value;
      }
    }
  }

  return output;
}

const fileEnv = readLocalEnv();
const BASE_URL = String(
  process.env.WEBSITE_BASE_URL || fileEnv.WEBSITE_BASE_URL || "http://localhost:4173"
).replace(/\/$/, "");
const ADMIN_USERNAME = String(process.env.ADMIN_USERNAME || fileEnv.ADMIN_USERNAME || "").trim();
const ADMIN_PASSWORD = String(process.env.ADMIN_PASSWORD || fileEnv.ADMIN_PASSWORD || "").trim();

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

function readSetCookie(response) {
  if (typeof response.headers.getSetCookie === "function") {
    return response.headers.getSetCookie();
  }
  const single = response.headers.get("set-cookie");
  return single ? [single] : [];
}

function mergeCookies(existing, setCookieHeaders) {
  const jar = new Map();

  for (const chunk of String(existing || "").split(";")) {
    const trimmed = chunk.trim();
    if (!trimmed || !trimmed.includes("=")) {
      continue;
    }
    const [name, value] = trimmed.split("=");
    jar.set(name, value);
  }

  for (const header of setCookieHeaders) {
    const first = String(header || "").split(";")[0];
    if (!first || !first.includes("=")) {
      continue;
    }
    const [name, value] = first.split("=");
    jar.set(name, value);
  }

  return [...jar.entries()].map(([name, value]) => `${name}=${value}`).join("; ");
}

async function request(path, options = {}, cookie = "") {
  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      ...(options.headers || {}),
      ...(cookie ? { cookie } : {}),
    },
    redirect: "manual",
  });

  const rawText = await response.text();
  let payload = {};

  try {
    payload = rawText ? JSON.parse(rawText) : {};
  } catch {
    payload = { rawText };
  }

  return {
    response,
    payload,
    cookies: readSetCookie(response),
  };
}

async function run() {
  if (!ADMIN_USERNAME || !ADMIN_PASSWORD) {
    throw new Error("ADMIN_USERNAME and ADMIN_PASSWORD must be set.");
  }

  let cookie = "";

  const meBefore = await request("/api/admin/auth/me");
  assert(meBefore.response.status === 401, "Expected /auth/me to be unauthorized before login.");

  const login = await request("/api/admin/auth/login", {
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify({
      username: ADMIN_USERNAME,
      password: ADMIN_PASSWORD,
    }),
  });

  assert(login.response.ok, `Login failed: ${login.payload?.message || login.response.status}`);
  cookie = mergeCookies(cookie, login.cookies);
  assert(cookie.includes("voyageai_admin_session="), "Login did not return admin session cookie.");

  const meAfterLogin = await request("/api/admin/auth/me", { method: "GET" }, cookie);
  assert(meAfterLogin.response.ok, "Expected /auth/me to succeed after login.");
  assert(meAfterLogin.payload?.admin === ADMIN_USERNAME, "Logged-in admin username mismatch.");

  const logout = await request("/api/admin/auth/logout", { method: "POST" }, cookie);
  assert(logout.response.ok, "Logout failed.");
  cookie = mergeCookies(cookie, logout.cookies);

  const meAfterLogout = await request("/api/admin/auth/me", { method: "GET" }, cookie);
  assert(meAfterLogout.response.status === 401, "Expected /auth/me to be unauthorized after logout.");

  console.log("Admin auth smoke passed.");
  console.log(`- admin: ${ADMIN_USERNAME}`);
  console.log(`- baseUrl: ${BASE_URL}`);
}

run().catch((error) => {
  console.error("Admin auth smoke failed:", error.message);
  process.exit(1);
});
