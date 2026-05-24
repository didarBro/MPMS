"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { User } from "../types";

const ACCESS_MAX_AGE = 15 * 60; // 15 min in seconds

function setClientCookies(accessToken: string, role: string): void {
  if (typeof document === "undefined") return;
  const opts = `path=/; max-age=${ACCESS_MAX_AGE}; SameSite=Lax`;
  document.cookie = `access_token=${accessToken}; ${opts}`;
  document.cookie = `user_role=${role}; ${opts}`;
  localStorage.setItem("access_token", accessToken);
}

function clearClientCookies(): void {
  if (typeof document === "undefined") return;
  document.cookie = "access_token=; path=/; max-age=0; SameSite=Lax";
  document.cookie = "user_role=; path=/; max-age=0; SameSite=Lax";
  localStorage.removeItem("access_token");
}

interface AuthStore {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  setAuth: (user: User, token: string) => void;
  clearAuth: () => void;
  setUser: (user: User) => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      isAuthenticated: false,

      setAuth: (user, accessToken) => {
        setClientCookies(accessToken, user.role);
        set({ user, accessToken, isAuthenticated: true });
      },

      clearAuth: () => {
        clearClientCookies();
        set({ user: null, accessToken: null, isAuthenticated: false });
      },

      setUser: (user) => set({ user }),
    }),
    {
      name: "mpms-auth",
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        isAuthenticated: state.isAuthenticated,
      }),
      onRehydrateStorage: () => (state) => {
        // Re-sync cookies from persisted state on page load
        if (state?.isAuthenticated && state.accessToken && state.user) {
          setClientCookies(state.accessToken, state.user.role);
        }
      },
    }
  )
);
