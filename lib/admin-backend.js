import { NextResponse } from "next/server";
import crypto from "node:crypto";
import {
  ADMIN_SERVICE_SECRET,
  BACKEND_BASE_URL,
  LEGACY_ADMIN_API_TOKEN,
} from "@/lib/admin-config";

const backendBaseUrl = BACKEND_BASE_URL.replace(/\/$/, "");
const adminServiceSecret = ADMIN_SERVICE_SECRET;

function normalizePath(pathname) {
  if (!pathname) {
    return "/";
  }
  return pathname.startsWith("/") ? pathname : `/${pathname}`;
}

function buildSignature({ actor, ts, nonce, method, path }) {
  const payload = [
    String(actor || "").trim(),
    String(ts || "").trim(),
    String(nonce || "").trim(),
    String(method || "GET").toUpperCase(),
    normalizePath(path),
  ].join(".");

  return crypto.createHmac("sha256", adminServiceSecret).update(payload).digest("hex");
}

export async function proxyAdminToBackend({
  path,
  method = "GET",
  actor = "admin",
  bodyText,
}) {
  const normalizedPath = normalizePath(path);
  const ts = String(Date.now());
  const nonce = crypto.randomUUID();
  const signature = buildSignature({
    actor,
    ts,
    nonce,
    method,
    path: normalizedPath,
  });

  const targetUrl = `${backendBaseUrl}${normalizedPath}`;
  const response = await fetch(targetUrl, {
    method,
    headers: {
      "x-admin-actor": actor,
      "x-admin-ts": ts,
      "x-admin-nonce": nonce,
      "x-admin-signature": signature,
      ...(LEGACY_ADMIN_API_TOKEN
        ? {
            // Backward compatibility for old backend containers that still use token-based admin auth.
            "x-admin-token": LEGACY_ADMIN_API_TOKEN,
          }
        : {}),
      ...(typeof bodyText === "string" ? { "content-type": "application/json" } : {}),
    },
    body: bodyText,
    cache: "no-store",
  }).catch(() => null);

  if (!response) {
    return NextResponse.json(
      {
        ok: false,
        message: "Backend is unreachable.",
      },
      {
        status: 502,
      }
    );
  }

  const raw = await response.text();
  let payload;

  try {
    payload = raw ? JSON.parse(raw) : { ok: response.ok };
  } catch {
    payload = {
      ok: response.ok,
      message: raw || `Backend responded with ${response.status}`,
    };
  }

  return NextResponse.json(payload, { status: response.status });
}
