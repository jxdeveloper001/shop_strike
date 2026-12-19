"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Home, Search, ShoppingBag, Tag, User } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import MobileSearchOverlay from "@/components/MobileSearchOverlay";

/**
 * Mobile-only bottom navigation (2026-12-19): Home, Offer,
 * Shop All, Search, Profile.
 *
 * The selection is ONE bubble (Framer Motion layoutId) shared by every
 * item, so switching slides/shifts the bubble continuously from the
 * old item to the new one — iOS style — instead of jumping. A soft
 * spring keeps it smooth and light, including on fast taps (the bubble
 * simply re-targets mid-flight, it never teleports).
 *
 * Everything wires to what already exists: Offer is the header/drawer
 * Offer destination (/shop?sale=1), Shop All is /shop, Search opens the
 * same mobile search overlay the header icon used to open, and Profile
 * follows the existing account / Google sign-in behavior. Desktop is
 * untouched (md:hidden) and the admin panel never shows it.
 */

type Tab = "home" | "offer" | "shop" | "search" | "profile";

function tabForPath(pathname: string | null): Tab {
  if (!pathname || pathname === "/") return "home";
  if (pathname.startsWith("/shop")) {
    // Offer is /shop?sale=1 (same pathname as Shop All), so the
    // query string decides which tab the bubble sits on.
    return typeof window !== "undefined" &&
      new URLSearchParams(window.location.search).get("sale") === "1"
      ? "offer"
      : "shop";
  }
  if (pathname.startsWith("/account") || pathname.startsWith("/login")) return "profile";
  return "home";
}

const ITEMS: { id: Tab; label: string; Icon: typeof Home }[] = [
  { id: "home", label: "Home", Icon: Home },
  { id: "offer", label: "Offer", Icon: Tag },
  { id: "shop", label: "Shop All", Icon: ShoppingBag },
  { id: "search", label: "Search", Icon: Search },
  { id: "profile", label: "Profile", Icon: User },
];

export default function MobileBottomNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, openLoginModal } = useAuth();
  const [selected, setSelected] = useState<Tab>(() => tabForPath(pathname));
  const [searchOpen, setSearchOpen] = useState(false);

  // Keep the bubble honest when navigation happens any other way
  // (links, back button, drawer...). It slides there too.
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    if (!searchOpen) setSelected(tabForPath(pathname));
  }

  // Offer (/shop?sale=1) and Shop All (/shop) share a pathname, so
  // back/forward between them never changes pathname — listen for it.
  useEffect(() => {
    const onPop = () => setSelected(tabForPath(window.location.pathname));
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  if (pathname?.startsWith("/admin")) return null;

  const go = (tab: Tab) => {
    // Select first so the bubble starts sliding on the tap itself.
    setSelected(tab);
    if (tab === "home") {
      if (pathname === "/") window.scrollTo({ top: 0, behavior: "smooth" });
      else router.push("/");
    } else if (tab === "offer") {
      router.push("/shop?sale=1");
    } else if (tab === "shop") {
      router.push("/shop");
    } else if (tab === "search") {
      setSearchOpen(true);
    } else if (user) {
      router.push("/account");
    } else {
      openLoginModal();
    }
  };

  return (
    <>
      {/* Flow spacer (footer chocolate, so the footer simply extends)
          so the floating bar never permanently covers content. */}
      <div aria-hidden="true" className="h-[calc(88px+env(safe-area-inset-bottom))] bg-chocolate md:hidden" />
      <nav
        aria-label="Mobile"
        className="fixed inset-x-3 bottom-[calc(12px+env(safe-area-inset-bottom))] z-40 md:hidden"
      >
        <div className="mx-auto flex max-w-md items-stretch gap-1 rounded-full bg-white/92 p-1.5 shadow-[0_18px_40px_-16px_rgba(59,35,20,0.45)] ring-1 ring-line backdrop-blur-xl">
          {ITEMS.map(({ id, label, Icon }) => {
            const active = selected === id;
            return (
              <button
                key={id}
                type="button"
                data-bottom-tab={id}
                aria-current={active ? "page" : undefined}
                aria-label={id === "profile" && user ? `Profile, signed in as ${user.name}` : label}
                onClick={() => go(id)}
                className={`relative flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-full px-1 py-2 transition-colors duration-300 ${
                  active ? "text-white" : "text-chocolate"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="ss-bottom-nav-bubble"
                    data-bottom-bubble
                    aria-hidden="true"
                    transition={{ type: "spring", stiffness: 420, damping: 36, mass: 0.9 }}
                    className="absolute inset-0 rounded-full bg-chocolate shadow-[0_8px_18px_-8px_rgba(59,35,20,0.7)]"
                  />
                )}
                <span className="relative z-10">
                  {id === "profile" && user ? (
                    <span
                      className={`flex h-[22px] w-[22px] items-center justify-center rounded-full text-xs font-bold ${
                        active ? "bg-white text-chocolate" : "bg-chocolate text-white"
                      }`}
                    >
                      {user.name.charAt(0)}
                    </span>
                  ) : (
                    <Icon className="h-[22px] w-[22px]" strokeWidth={active ? 2.2 : 1.8} />
                  )}
                </span>
                <span className="relative z-10 max-w-full truncate text-[10px] leading-none font-semibold tracking-wide">
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
      <MobileSearchOverlay
        open={searchOpen}
        onClose={() => {
          setSearchOpen(false);
          setSelected(tabForPath(pathname));
        }}
      />
    </>
  );
}
