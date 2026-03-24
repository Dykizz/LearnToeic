"use client";

import { usePathname } from "next/navigation";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";

interface AppChromeProps {
  children: React.ReactNode;
}

function isTestRoute(pathname: string) {
  return /^\/tests\/[^/]+\/practice-test$/.test(pathname);
}

export function DynamicLayout({ children }: AppChromeProps) {
  const pathname = usePathname();
  const hideLayoutChrome = isTestRoute(pathname);

  if (hideLayoutChrome) {
    return <main className="min-h-screen">{children}</main>;
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
