"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { BookOpen } from "lucide-react";

import { authService } from "@/services/auth";
import { Button } from "@/components/ui/button";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4">
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.99.66-2.26 1.06-3.71 1.06-2.85 0-5.26-1.92-6.12-4.5H2.18v2.84A10.99 10.99 0 0 0 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.88 14.13A6.61 6.61 0 0 1 5.54 12c0-.74.13-1.45.34-2.13V7.03H2.18A10.99 10.99 0 0 0 1 12c0 1.77.42 3.44 1.18 4.97l3.7-2.84z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.2 1.64l3.15-3.15C17.45 2.09 14.96 1 12 1A10.99 10.99 0 0 0 2.18 7.03l3.7 2.84c.86-2.58 3.27-4.5 6.12-4.5z"
        fill="#EA4335"
      />
    </svg>
  );
}

function LoginContent() {
  const searchParams = useSearchParams();
  const [isLoading, setIsLoading] = useState(false);

  const next = useMemo(
    () => decodeURIComponent(searchParams.get("next") || "/"),
    [searchParams],
  );
  const isUnauthorized = useMemo(
    () => searchParams.get("unauthorized") === "1",
    [searchParams],
  );

  function handleLogin() {
    setIsLoading(true);
    authService.loginWithGoogle({ returnTo: next });
  }

  return (
    <div className="w-full max-w-sm space-y-6">
      <div className="flex flex-col items-center gap-2 text-center">
        <div className="flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
          <BookOpen className="size-6" />
        </div>
        <h1 className="text-xl font-semibold">LearnTOEIC Admin</h1>
        <p className="text-sm text-muted-foreground">
          Đăng nhập để tiếp tục vào trang quản trị.
        </p>
      </div>

      {isUnauthorized && (
        <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-center text-sm text-destructive">
          Tài khoản này không có quyền quản trị.
        </p>
      )}

      <Button
        className="w-full"
        size="lg"
        onClick={handleLogin}
        disabled={isLoading}
      >
        <GoogleIcon />
        Đăng nhập với Google
      </Button>
    </div>
  );
}

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-muted/30 px-4">
      <Suspense>
        <LoginContent />
      </Suspense>
    </main>
  );
}
