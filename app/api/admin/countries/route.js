import { requireAdminSession } from "@/lib/admin-auth";
import { proxyAdminToBackend } from "@/lib/admin-backend";

export const runtime = "nodejs";

export async function GET() {
  const { error, session } = await requireAdminSession();
  if (error) {
    return error;
  }

  return proxyAdminToBackend({
    path: "/api/admin/countries",
    method: "GET",
    actor: session.username,
  });
}

export async function POST(request) {
  const { error, session } = await requireAdminSession();
  if (error) {
    return error;
  }

  const bodyText = await request.text();
  return proxyAdminToBackend({
    path: "/api/admin/countries",
    method: "POST",
    actor: session.username,
    bodyText,
  });
}
