import { requireAdminSession } from "@/lib/admin-auth";
import { proxyAdminToBackend } from "@/lib/admin-backend";

export const runtime = "nodejs";

export async function PATCH(request, { params }) {
  const { error, session } = await requireAdminSession();
  if (error) {
    return error;
  }

  const resolved = await params;
  const id = String(resolved?.id || "").trim();
  const bodyText = await request.text();
  return proxyAdminToBackend({
    path: `/api/admin/services/${encodeURIComponent(id)}`,
    method: "PATCH",
    actor: session.username,
    bodyText,
  });
}

export async function DELETE(_request, { params }) {
  const { error, session } = await requireAdminSession();
  if (error) {
    return error;
  }

  const resolved = await params;
  const id = String(resolved?.id || "").trim();
  return proxyAdminToBackend({
    path: `/api/admin/services/${encodeURIComponent(id)}`,
    method: "DELETE",
    actor: session.username,
  });
}
