"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, ShieldCheck } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { AdminButton } from "@/components/admin/ui";

export default function AdminSettingsPage() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  async function handleLogout() {
    setSigningOut(true);
    await logout();
    router.push("/");
  }

  const initials = (user?.name ?? "A").trim().charAt(0).toUpperCase();

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <section className="rounded-3xl bg-white p-6 ring-1 ring-line">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-chocolate font-display text-xl font-semibold text-white">
            {initials}
          </div>
          <div>
            <h2 className="font-display text-xl font-semibold text-chocolate">
              {user?.name ?? "Master Admin"}
            </h2>
            <p className="text-sm text-muted">{user?.email ?? "Loading account…"}</p>
          </div>
        </div>
        <div className="mt-5 flex items-start gap-3 rounded-2xl bg-cream px-4 py-3.5">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-cocoa" />
          <p className="text-sm leading-relaxed text-ink/80">
            Only the master admin Google account —{" "}
            <span className="font-semibold text-chocolate">junayedhossain.pro@gmail.com</span>{" "}
            — can open this panel or call the admin APIs. Every other signed-in
            account stays a regular customer, and admin access is checked on the
            server for every request.
          </p>
        </div>
      </section>

      <section className="rounded-3xl bg-white p-6 ring-1 ring-line">
        <h3 className="font-display text-lg font-semibold text-chocolate">Website customization</h3>
        <p className="mt-1 text-sm text-muted">
          Change the logo, theme colors, header and footer from one place.
        </p>
        <Link
          href="/admin/customize"
          className="mt-4 inline-flex items-center rounded-full bg-chocolate px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-cocoa"
        >
          Open Customize
        </Link>
      </section>

      <section className="rounded-3xl bg-white p-6 ring-1 ring-line">
        <h3 className="font-display text-lg font-semibold text-chocolate">Sign out</h3>
        <p className="mt-1 text-sm text-muted">
          You will be signed out of the store and taken back to the homepage.
        </p>
        <AdminButton
          variant="danger"
          className="mt-4"
          onClick={handleLogout}
          disabled={signingOut}
        >
          <LogOut className="h-4 w-4" /> {signingOut ? "Signing out…" : "Sign out"}
        </AdminButton>
      </section>
    </div>
  );
}
