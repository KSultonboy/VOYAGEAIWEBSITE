import { requireAdminSession } from "@/lib/admin-auth";
import { proxyAdminToBackend } from "@/lib/admin-backend";

export const runtime = "nodejs";

export async function GET(request) {
  const { error, session } = await requireAdminSession();
  if (error) {
    return error;
  }

  const { searchParams } = new URL(request.url);
  const countryId = String(searchParams.get("countryId") || "").trim();
  const query = countryId ? `?countryId=${encodeURIComponent(countryId)}` : "";

  return proxyAdminToBackend({
    path: `/api/admin/regions${query}`,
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
    path: "/api/admin/regions",
    method: "POST",
    actor: session.username,
    bodyText,
  });
}
