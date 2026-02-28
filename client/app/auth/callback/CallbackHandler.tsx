"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuthStore } from "@/app/store/use-auth-store";
import { IJwtPayload } from "@/app/types/auth";

export default function CallbackHandler() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);

  useEffect(() => {
    const accessToken = searchParams.get("accessToken");
    const userRaw = searchParams.get("user");

    if (!accessToken || !userRaw) {
      router.replace("/");
      return;
    }

    try {
      const user: IJwtPayload = JSON.parse(userRaw);
      setAuth(user, accessToken);
      router.replace("/");
    } catch {
      router.replace("/");
    }
  }, [searchParams, setAuth, router]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      <p className="text-sm text-muted-foreground">Đang xử lý đăng nhập...</p>
    </div>
  );
}
