import { NextResponse } from "next/server";
import {
  createSessionToken,
  setSessionCookie,
  verifyAdminCredentials,
} from "@/lib/admin-auth";
import {
  canAttemptLogin,
  clearLoginAttempts,
  registerLoginFailure,
} from "@/lib/login-rate-limit";
import { cleanText } from "@/lib/admin-store";

export const runtime = "nodejs";

export async function POST(request) {
  const ip = request.headers.get("x-forwarded-for") || "unknown";
  if (!canAttemptLogin(ip)) {
    return NextResponse.json(
      {
        ok: false,
        message: "Too many login attempts. Try again later.",
      },
      {
        status: 429,
      }
    );
  }

  const body = await request.json().catch(() => ({}));
  const username = cleanText(body?.username, 100);
  const password = typeof body?.password === "string" ? body.password : "";

  if (!username || !password) {
    return NextResponse.json(
      {
        ok: false,
        message: "Username and password are required",
      },
      {
        status: 400,
      }
    );
  }

  const valid = await verifyAdminCredentials(username, password);
  if (!valid) {
    registerLoginFailure(ip);
    return NextResponse.json(
      {
        ok: false,
        message: "Invalid credentials",
      },
      {
        status: 401,
      }
    );
  }

  clearLoginAttempts(ip);
  const token = createSessionToken(username);
  const response = NextResponse.json({
    ok: true,
    admin: username,
    token,
  });
  setSessionCookie(response, token);
  return response;
}
