"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Image as ImageIcon,
  LayoutDashboard,
  LayoutGrid,
  LogOut,
  Menu,
  Package,
  Palette,
  Settings,
  X,
  type LucideIcon,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { AdminToastProvider } from "./ui";

const NAV: { label: string; href: string; icon: LucideIcon }[] = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard },
  { label: "Customize", href: "/admin/customize", icon: Palette },
  { label: "Products", href: "/admin/products", icon: Package },
  { label: "Categories", href: "/admin/categories", icon: LayoutGrid },
  { label: "Banners", href: "/admin/banners", icon: ImageIcon },
];

const BOTTOM_NAV: { label: string; href: string; icon: LucideIcon }[] = [
  { label: "Settings", href: "/admin/settings", icon: Settings },
];

const TITLES: Record<string, string> = {
  "/admin": "Overview",
  "/admin/customize": "Customize",
  "/admin/products": "Products",
  "/admin/categories": "Categories",
  "/admin/banners": "Banners",
  "/admin/settings": "Settings",
};

function NavItems({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
  const item = (n: { label: string; href: string; icon: LucideIcon }) => {
    const active = isActive(n.href);
    const Icon = n.icon;
    return (
      <Link
        key={n.href}
        href={n.href}
        onClick={onNavigate}
        aria-current={active ? "page" : undefined}
        className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
          active
            ? "bg-chocolate text-white shadow-sm"
            : "text-chocolate/75 hover:bg-cream-deep hover:text-chocolate"
        }`}
      >
        <Icon className="h-[18px] w-[18px] shrink-0" />
        {n.label}
      </Link>
    );
  };
  return (
    <>
      <nav className="flex flex-col gap-1 px-3">{NAV.map(item)}</nav>
      <div className="mt-auto flex flex-col gap-1 border-t border-line px-3 pt-3">
        {BOTTOM_NAV.map(item)}
      </div>
    </>
  );
}

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const title = TITLES[pathname] ?? "Admin";
  const initials = (user?.name ?? "A").trim().charAt(0).toUpperCase();

  async function handleLogout() {
    setSigningOut(true);
    await logout();
    router.push("/");
  }

  return (
    <AdminToastProvider>
      <div className="min-h-screen bg-cream text-ink">
        {/* ---- Desktop sidebar ---- */}
        <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-line bg-white lg:flex">
          <SidebarHead />
          <div className="flex flex-1 flex-col gap-1 overflow-y-auto py-4">
            <NavItems />
          </div>
          <LogoutButton onClick={handleLogout} disabled={signingOut} />
        </aside>

        {/* ---- Mobile drawer ---- */}
        {drawerOpen ? (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div
              className="absolute inset-0 bg-ink/45"
              onClick={() => setDrawerOpen(false)}
            />
            <aside className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-white shadow-2xl">
              <div className="flex items-center justify-between pr-3">
                <SidebarHead />
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close menu"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-muted transition hover:bg-cream-deep hover:text-chocolate"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="flex flex-1 flex-col gap-1 overflow-y-auto py-4">
                <NavItems onNavigate={() => setDrawerOpen(false)} />
              </div>
              <LogoutButton onClick={handleLogout} disabled={signingOut} />
            </aside>
          </div>
        ) : null}

        {/* ---- Main column ---- */}
        <div className="lg:pl-64">
          <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-line bg-cream/90 px-4 py-3 backdrop-blur sm:px-6 lg:px-8">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-chocolate transition hover:bg-cream-deep lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="font-display text-xl font-semibold text-chocolate sm:text-2xl">
              {title}
            </h1>
            <div className="ml-auto flex items-center gap-3">
              <div className="hidden text-right sm:block">
                <p className="text-sm leading-tight font-semibold text-chocolate">
                  {user?.name ?? "Master Admin"}
                </p>
                <p className="text-xs leading-tight text-muted">
                  {user?.email ?? "junayedhossain.pro@gmail.com"}
                </p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-chocolate font-display text-base font-semibold text-white">
                {initials}
              </div>
            </div>
          </header>

          <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            {children}
          </main>
        </div>
      </div>
    </AdminToastProvider>
  );
}

function SidebarHead() {
  return (
    <Link href="/admin" className="flex items-center gap-2.5 px-5 pt-5 pb-4">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-chocolate font-display text-base font-bold tracking-wide text-white">
        SS
      </span>
      <span className="leading-tight">
        <span className="block font-display text-[17px] font-bold tracking-wide text-chocolate">
          SHOP STRIKE
        </span>
        <span className="block text-[11px] font-semibold tracking-[0.18em] text-tan uppercase">
          Master Admin
        </span>
      </span>
    </Link>
  );
}

function LogoutButton({
  onClick,
  disabled,
}: {
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <div className="border-t border-line p-3">
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#A33327] transition hover:bg-[#A33327]/8 disabled:opacity-60"
      >
        <LogOut className="h-[18px] w-[18px]" />
        {disabled ? "Signing out…" : "Logout"}
      </button>
    </div>
  );
}
