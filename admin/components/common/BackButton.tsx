"use client";
import { ArrowLeft } from "lucide-react";
import { Button } from "../ui/button";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

export default function BackButton({ className }: { className?: string }) {
  const router = useRouter();
  return (
    <Button
      variant="ghost"
      size="sm"
      className={cn(
        "gap-1.5 text-muted-foreground hover:text-foreground",
        className,
      )}
      onClick={() => router.back()}
    >
      <ArrowLeft className="h-4 w-4" />
      Quay lại
    </Button>
  );
}
