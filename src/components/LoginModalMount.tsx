"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { useAuth } from "@/context/AuthContext";

// The sign-in modal (and the whole AuthForm inside it) is
// interaction-only: code-split it out of the initial bundle and load
// the chunk on first open instead of on every page view
// (2026-12-24 perf round). Once opened it stays mounted so the
// close animation still plays.
const LoginModal = dynamic(() => import("@/components/LoginModal"), {
  ssr: false,
});

export default function LoginModalMount() {
  const { loginModalOpen } = useAuth();
  const [mounted, setMounted] = useState(false);
  if (loginModalOpen && !mounted) setMounted(true);
  if (!mounted) return null;
  return <LoginModal />;
}
