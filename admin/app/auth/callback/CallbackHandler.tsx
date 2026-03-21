"use client";

import { useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuthStore } from "@/stores/use-auth-store";
import { IJwtPayload, Role } from "@/types/auth";
import { authService } from "@/services/auth";

export default function CallbackHandler() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
  const didRun = useRef(false);

  useEffect(() => {
    if (didRun.current) return;
    didRun.current = true;

    const accessToken = searchParams.get("accessToken");
    const userRaw = searchParams.get("user");

    if (!accessToken || !userRaw) {
      router.replace("/login");
      return;
    }

    try {
      const user: IJwtPayload = JSON.parse(userRaw);
      const returnTo = authService.getReturnTo();
      authService.clearReturnTo();

      if (user.role !== Role.ADMIN) {
        localStorage.removeItem("accessToken");
        router.replace("/login?unauthorized=1");
        return;
      }

      setAuth(user, accessToken);
      router.replace(returnTo);
    } catch {
      authService.clearReturnTo();
      router.replace("/login");
    }
  }, [searchParams, setAuth, router]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      <p className="text-sm text-muted-foreground">Đang xử lý đăng nhập...</p>
    </div>
  );
}
