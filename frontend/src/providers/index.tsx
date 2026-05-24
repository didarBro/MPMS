"use client";

import { useEffect, type ReactNode } from "react";
import { Toaster } from "@/components/ui/sonner";
import { useAuthStore } from "@/src/store";
import { authService } from "@/src/services/auth.service";

function AuthInitializer() {
  const { isAuthenticated, setUser, clearAuth } = useAuthStore();

  useEffect(() => {
    if (!isAuthenticated) return;
    authService
      .getMe()
      .then(setUser)
      .catch(() => clearAuth());
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}

export function Providers({ children }: { children: ReactNode }) {
  return (
    <>
      <AuthInitializer />
      {children}
      <Toaster richColors position="top-right" />
    </>
  );
}
