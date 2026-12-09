import type { ReactNode } from "react";
import { getAdminUser } from "@/lib/admin";
import { AdminShell } from "@/components/admin/AdminShell";
import { AccessScreen } from "@/components/admin/AccessScreen";

// The admin panel reads the Supabase session from the request cookies
// (getAdminUser) — it is dynamic by nature, not prerenderable. Without
// this, the build tries to prerender /admin/* and fails under
// cacheComponents (Vercel: "blocking dynamic data access").
export const instant = false;

// Admin layout — server-side gate. getAdminUser() verifies the Supabase
// session from the request cookies and requires the exact master-admin
// email. Anyone else gets the access screen, never the admin UI.
export default async function AdminLayout({ children }: { children: ReactNode }) {
  const admin = await getAdminUser();
  if (!admin) return <AccessScreen />;
  return <AdminShell>{children}</AdminShell>;
}
