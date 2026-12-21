"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

function getCookieUserId(): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith("userId="));
  if (!match) return null;
  const val = decodeURIComponent(match.split("=")[1] || "").trim();
  return val || null;
}

function syncCookie(id: string) {
  if (typeof document === "undefined") return;
  const isHttps = typeof window !== "undefined" && window.location.protocol === "https:";
  document.cookie = `userId=${encodeURIComponent(id)}; path=/; max-age=2592000; SameSite=Lax${isHttps ? "; Secure" : ""}`;
}

export function useAuthGuard() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    let effectiveUserId = localStorage.getItem("userId")?.trim() || null;

    // Fallback: If localStorage is missing userId, check cookie
    if (!effectiveUserId) {
      const fromCookie = getCookieUserId();
      if (fromCookie) {
        effectiveUserId = fromCookie;
        localStorage.setItem("userId", fromCookie);
      }
    }

    if (!effectiveUserId) {
      localStorage.removeItem("userId");
      if (typeof document !== "undefined") {
        document.cookie = "userId=; path=/; max-age=0; SameSite=Lax";
      }
      router.push("/login?logout=true");
      return;
    }

    // Ensure cookie is synchronized with localStorage for Next.js middleware
    syncCookie(effectiveUserId);

    setUserId(effectiveUserId);
    setIsAuthenticated(true);
  }, [router]);

  const clearAuthAndRedirect = () => {
    localStorage.removeItem("userId");
    if (typeof document !== "undefined") {
      document.cookie = "userId=; path=/; max-age=0; SameSite=Lax";
    }
    setIsAuthenticated(false);
    setUserId(null);
    router.push("/login?logout=true");
  };

  return { isAuthenticated, userId, isMounted, clearAuthAndRedirect };
}
