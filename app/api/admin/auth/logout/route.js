import { NextResponse } from "next/server";
import { clearSessionCookie, requireAdminSession } from "@/lib/admin-auth";

export const runtime = "nodejs";

export async function POST() {
  const { error } = await requireAdminSession();
  if (error) {
    return error;
  }

  const response = NextResponse.json({
    ok: true,
  });
  clearSessionCookie(response);
  return response;
}
