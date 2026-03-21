import { http } from "@/lib/http";
import { IAuthResponse } from "@/types/auth";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export const authService = {
  loginWithGoogle: () => {
    const redirectTo = encodeURIComponent(window.location.origin);
    window.location.href = `${API_URL}/auth/google?redirectTo=${redirectTo}`;
  },

  refresh: () => http.post<IAuthResponse>("/auth/refresh"),

  logout: () => http.post<void>("/auth/logout", {}, { showOverlay: true }),
};
