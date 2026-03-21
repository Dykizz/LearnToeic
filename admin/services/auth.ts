import { http } from "@/lib/http";
import { IAuthResponse } from "@/types/auth";

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const AUTH_RETURN_TO_KEY = "auth:returnTo";

export const authService = {
  loginWithGoogle: ({ returnTo = "/" }: { returnTo?: string } = {}) => {
    if (typeof window === "undefined") {
      return;
    }

    sessionStorage.setItem(AUTH_RETURN_TO_KEY, returnTo);
    const redirectTo = encodeURIComponent(window.location.origin);
    window.location.href = `${API_URL}/auth/google?redirectTo=${redirectTo}`;
  },

  refresh: () => http.post<IAuthResponse>("/auth/refresh"),

  logout: () => http.post<void>("/auth/logout", {}, { showOverlay: true }),

  getReturnTo: () => {
    if (typeof window === "undefined") {
      return "/";
    }

    return sessionStorage.getItem(AUTH_RETURN_TO_KEY) || "/";
  },

  clearReturnTo: () => {
    if (typeof window === "undefined") {
      return;
    }

    sessionStorage.removeItem(AUTH_RETURN_TO_KEY);
  },
};
