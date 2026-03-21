import Link from "next/link";
import { BookOpen } from "lucide-react";

const FOOTER_LINKS = [
  { href: "/about", label: "Giới thiệu" },
  { href: "/privacy", label: "Chính sách" },
  { href: "/terms", label: "Điều khoản" },
  { href: "/contact", label: "Liên hệ" },
];

export default function Footer() {
  return (
    <footer className="border-t border-border bg-background">
      <div className="container mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-6 sm:flex-row sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2 text-sm font-semibold text-primary"
        >
          <BookOpen className="h-4 w-4" />
          LearnTOEIC
        </Link>

        <nav className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
          {FOOTER_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()} LearnTOEIC. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
