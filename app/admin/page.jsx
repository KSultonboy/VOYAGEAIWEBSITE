import AdminPanelClient from "@/components/admin/admin-panel-client";

export const metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminPage() {
  return <AdminPanelClient />;
}
