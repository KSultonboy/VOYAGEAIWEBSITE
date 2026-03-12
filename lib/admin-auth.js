import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { cookies, headers } from "next/headers";
import { NextResponse } from "next/server";
import {
  ADMIN_PASSWORD,
  ADMIN_SESSION_SECRET,
  ADMIN_USERNAME,
} from "@/lib/admin-config";

const SESSION_COOKIE = "voyageai_admin_session";
const SESSION_MAX_AGE_MS = 1000 * 60 * 60 * 8;

function b64Encode(input) {
  return Buffer.from(input, "utf8").toString("base64url");
}

function b64Decode(input) {
  return Buffer.from(input, "base64url").toString("utf8");
}

function signPayload(payload) {
  return crypto
    .createHmac("sha256", ADMIN_SESSION_SECRET)
    .update(payload)
    .digest("base64url");
}

export function createSessionToken(username) {
  const payload = JSON.stringify({
    username,
    exp: Date.now() + SESSION_MAX_AGE_MS,
  });
  const encoded = b64Encode(payload);
  const signature = signPayload(encoded);
  return `${encoded}.${signature}`;
}

export function verifySessionToken(token) {
  if (!token || typeof token !== "string" || !token.includes(".")) {
    return null;
  }

  const [encoded, signature] = token.split(".");
  if (!encoded || !signature) {
    return null;
  }

  const expected = signPayload(encoded);
  if (signature !== expected) {
    return null;
  }

  try {
    const parsed = JSON.parse(b64Decode(encoded));
    if (!parsed?.username || parsed.exp < Date.now()) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function extractBearerToken(value) {
  const text = String(value || "").trim();
  if (!text) {
    return "";
  }

  if (text.toLowerCase().startsWith("bearer ")) {
    return text.slice(7).trim();
  }

  return "";
}

export async function verifyAdminCredentials(username, password) {
  if (!username || !password || username !== ADMIN_USERNAME) {
    return false;
  }

  if (
    ADMIN_PASSWORD.startsWith("$2a$") ||
    ADMIN_PASSWORD.startsWith("$2b$") ||
    ADMIN_PASSWORD.startsWith("$2y$")
  ) {
    return bcrypt.compare(password, ADMIN_PASSWORD);
  }

  return password === ADMIN_PASSWORD;
}

export async function getAdminSession() {
  const store = await cookies();
  const cookieToken = store.get(SESSION_COOKIE)?.value;
  const fromCookie = verifySessionToken(cookieToken);
  if (fromCookie) {
    return fromCookie;
  }

  const requestHeaders = await headers();
  const authHeader = requestHeaders.get("authorization");
  const headerToken = extractBearerToken(authHeader);
  if (headerToken) {
    return verifySessionToken(headerToken);
  }

  return null;
}

export function unauthorized(message = "Unauthorized") {
  return NextResponse.json(
    {
      ok: false,
      message,
    },
    {
      status: 401,
    }
  );
}

export async function requireAdminSession() {
  const session = await getAdminSession();
  if (!session) {
    return {
      error: unauthorized(),
      session: null,
    };
  }

  return {
    error: null,
    session,
  };
}

export function setSessionCookie(response, token) {
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: Math.floor(SESSION_MAX_AGE_MS / 1000),
  });
}

export function clearSessionCookie(response) {
  response.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export function getSessionCookieName() {
  return SESSION_COOKIE;
}
