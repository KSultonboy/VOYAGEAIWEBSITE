import { requireAdminSession } from "@/lib/admin-auth";
import { proxyAdminToBackend } from "@/lib/admin-backend";

export const runtime = "nodejs";

export async function DELETE(_request, { params }) {
  const { error, session } = await requireAdminSession();
  if (error) {
    return error;
  }

  const resolved = await params;
  const id = String(resolved?.id || "").trim();
  return proxyAdminToBackend({
    path: `/api/admin/countries/${encodeURIComponent(id)}`,
    method: "DELETE",
    actor: session.username,
  });
}
