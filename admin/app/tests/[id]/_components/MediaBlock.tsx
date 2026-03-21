"use client";

import { IGroupMedia, MediaType } from "@/types/test";
import { FileText } from "lucide-react";
import Image from "next/image";

export function MediaBlock({ item }: { item: IGroupMedia }) {
  if (item.mediaType === MediaType.AUDIO) {
    return (
      <div className="rounded-lg border border-border bg-muted/40 p-3 flex items-center gap-3">
        <div className="flex-1 min-w-0 space-y-1">
          {item.title && (
            <p className="text-sm font-medium text-foreground">{item.title}</p>
          )}
          {item.url ? (
            <audio controls className="w-full h-9">
              <source src={item.url} />
            </audio>
          ) : (
            <span className="text-xs text-muted-foreground italic">
              Chưa có audio
            </span>
          )}
        </div>
      </div>
    );
  }

  if (item.mediaType === MediaType.IMAGE) {
    return (
      <div className="rounded-lg border border-border bg-muted/40 p-3 space-y-2">
        <div className="flex items-center gap-2">
          {item.title && (
            <span className="text-sm font-medium text-foreground">
              {item.title}
            </span>
          )}
        </div>
        {item.url ? (
          <div className="relative w-full rounded-md overflow-hidden border border-border">
            <Image
              src={item.url}
              alt={item.title ?? "image"}
              width={800}
              height={600}
              className="w-full h-auto max-h-96 object-contain"
            />
          </div>
        ) : (
          <span className="text-xs text-muted-foreground italic">
            Chưa có ảnh
          </span>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-border bg-muted/40 p-4 space-y-2">
      <div className="flex items-center gap-2">
        <FileText className="size-4 text-primary" />
        {item.title && (
          <span className="text-sm font-semibold text-foreground">
            {item.title}
          </span>
        )}
      </div>
      {item.content && (
        <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">
          {item.content}
        </p>
      )}
    </div>
  );
}
