"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Role } from "@/types/auth";
import { useAuthStore } from "@/stores/use-auth-store";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/common/AppSidebar";
import { AdminHeader } from "@/components/common/AdminHeader";
import { FullScreenLoader } from "./FullScreenLoader";

const AUTH_ROUTES = new Set(["/login", "/auth/callback"]);

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { isAuthenticated, user, _hasHydrated } = useAuthStore();

  const isAuthRoute = AUTH_ROUTES.has(pathname);
  const isAuthorizedAdmin = isAuthenticated && user?.role === Role.ADMIN;

  useEffect(() => {
    if (!_hasHydrated) {
      return;
    }

    if (pathname === "/auth/callback") {
      return;
    }

    if (pathname === "/login") {
      if (isAuthorizedAdmin) {
        router.replace("/");
      }
      return;
    }

    if (!isAuthorizedAdmin) {
      const next = encodeURIComponent(pathname);
      router.replace(`/login?next=${next}`);
    }
  }, [_hasHydrated, isAuthorizedAdmin, pathname, router]);

  if (!_hasHydrated) {
    return <FullScreenLoader message="Đang khởi tạo phiên đăng nhập..." />;
  }

  if (isAuthRoute) {
    return <>{children}</>;
  }

  if (!isAuthorizedAdmin) {
    return <FullScreenLoader message="Đang chuyển đến trang đăng nhập..." />;
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <AdminHeader />
        <div className="flex flex-1 flex-col gap-4 p-4 md:p-6 max-w-7xl mx-auto w-full">
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
