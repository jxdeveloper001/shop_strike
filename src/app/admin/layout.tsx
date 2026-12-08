import type { ReactNode } from "react";
import { getAdminUser } from "@/lib/admin";
import { AdminShell } from "@/components/admin/AdminShell";
import { AccessScreen } from "@/components/admin/AccessScreen";

// Admin layout — server-side gate. getAdminUser() verifies the Supabase
// session from the request cookies and requires the exact master-admin
// email. Anyone else gets the access screen, never the admin UI.
export default async function AdminLayout({ children }: { children: ReactNode }) {
  const admin = await getAdminUser();
  if (!admin) return <AccessScreen />;
  return <AdminShell>{children}</AdminShell>;
}
