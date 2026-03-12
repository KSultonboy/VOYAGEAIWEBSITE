import { requireAdminSession } from "@/lib/admin-auth";
import { proxyAdminToBackend } from "@/lib/admin-backend";

export const runtime = "nodejs";

export async function GET() {
  const { error, session } = await requireAdminSession();
  if (error) {
    return error;
  }

  return proxyAdminToBackend({
    path: "/api/admin/dashboard",
    method: "GET",
    actor: session.username,
  });
}
