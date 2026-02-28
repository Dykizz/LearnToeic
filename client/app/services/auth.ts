import { http } from "@/lib/http";
import { IAuthResponse } from "@/app/types/auth";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export const authService = {
  loginWithGoogle: () => {
    window.location.href = `${API_URL}/auth/google`;
  },

  refresh: () => http.post<IAuthResponse>("/auth/refresh"),

  logout: () => http.post<void>("/auth/logout", {}, { showOverlay: true }),
};
