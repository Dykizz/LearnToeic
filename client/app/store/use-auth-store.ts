import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

import { IJwtPayload } from "../types/auth";
import { authService } from "@/app/services/auth";

interface AuthState {
  user: IJwtPayload | null;
  isAuthenticated: boolean;
  _hasHydrated: boolean;
  setHasHydrated: (state: boolean) => void;
  setAuth: (user: IJwtPayload, token: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      _hasHydrated: false,

      setHasHydrated: (state) => {
        set({ _hasHydrated: state });
      },

      setAuth: (user, token) => {
        localStorage.setItem("accessToken", token);
        set({ user, isAuthenticated: true });
      },

      logout: async () => {
        try {
          await authService.logout();
        } catch (error) {
          console.error("Lỗi khi gọi API logout:", error);
        } finally {
          localStorage.removeItem("accessToken");
          set({ user: null, isAuthenticated: false });
          if (typeof window !== "undefined") {
            window.location.href = "/";
          }
        }
      },
    }),
    {
      name: "auth-storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
