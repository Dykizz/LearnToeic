"use client";

import { useRef, useState } from "react";
import { Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { signedUpload } from "@/services/upload";
import type { MediaType, UploadResult } from "@/types/upload";

const FOLDER_IMAGE = "learn-toeic/tests/images";
const FOLDER_AUDIO = "learn-toeic/tests/audio";

function mediaTypeFromMime(mime: string): MediaType | null {
  if (mime.startsWith("image/")) return "IMAGE";
  if (mime.startsWith("audio/")) return "AUDIO";
  return null;
}

interface MediaBulkUploadButtonProps {
  onUploaded: (
    results: Array<{ mediaType: MediaType; result: UploadResult }>,
  ) => void;
}

export function MediaBulkUploadButton({
  onUploaded,
}: MediaBulkUploadButtonProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<
    | { status: "idle" }
    | { status: "uploading"; done: number; total: number; error?: string }
  >({ status: "idle" });

  async function handleFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (!files.length) return;

    const validFiles = files.filter((f) => mediaTypeFromMime(f.type) !== null);
    if (!validFiles.length) return;

    setState({ status: "uploading", done: 0, total: validFiles.length });

    const results: Array<{
      mediaType: "IMAGE" | "AUDIO";
      result: UploadResult;
    }> = [];
    let failed = 0;

    for (const file of validFiles) {
      const mediaType = mediaTypeFromMime(file.type)!;
      const folder = mediaType === "IMAGE" ? FOLDER_IMAGE : FOLDER_AUDIO;
      try {
        const result = await signedUpload(file, mediaType, folder);
        results.push({ mediaType, result });
      } catch {
        failed++;
      }
      setState((prev) =>
        prev.status === "uploading" ? { ...prev, done: prev.done + 1 } : prev,
      );
    }

    onUploaded(results);
    setState(
      failed > 0
        ? {
            status: "uploading",
            done: validFiles.length,
            total: validFiles.length,
            error: `${failed} file thất bại`,
          }
        : { status: "idle" },
    );
    // Reset về idle sau 2s nếu có lỗi
    if (failed > 0) setTimeout(() => setState({ status: "idle" }), 2000);
  }

  const uploading = state.status === "uploading";
  const progress = uploading ? Math.round((state.done / state.total) * 100) : 0;

  return (
    <div className="flex flex-col gap-1">
      <input
        ref={inputRef}
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp,image/gif,audio/*"
        className="hidden"
        onChange={handleFiles}
      />
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="h-7 gap-1 text-xs"
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
      >
        <Upload className="h-3 w-3" />
        {uploading ? `${state.done}/${state.total} file…` : "Upload nhiều file"}
      </Button>
      {uploading && <Progress value={progress} className="h-1 w-full" />}
      {uploading && state.error && (
        <p className="text-xs text-destructive">{state.error}</p>
      )}
    </div>
  );
}
