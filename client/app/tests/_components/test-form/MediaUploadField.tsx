"use client";

import { useRef, useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { Link2, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useUploadImage, useUploadAudio } from "@/services/upload";
import { MediaType } from "@/types/upload";
import type { CreateTestFormValues } from "@/schemas/test";

interface MediaUploadFieldProps {
  mediaType: MediaType;
  value: string;
  onChange: (url: string) => void;
}

export function MediaUploadField({
  mediaType,
  value,
  onChange,
}: MediaUploadFieldProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState(0);

  const { control } = useFormContext<CreateTestFormValues>();
  const testTitle = useWatch({ control, name: "title" }) ?? "";
  const testSource = useWatch({ control, name: "source" }) ?? "";
  const testType = useWatch({ control, name: "type" }) ?? "";

  const slugify = (s: string) =>
    s
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "") || "_";

  const baseFolder = `learn-toeic/${slugify(testSource)}/${slugify(testType)}/${slugify(testTitle)}`;
  const folder =
    mediaType === "IMAGE" ? `${baseFolder}/images` : `${baseFolder}/audio`;

  const uploadImage = useUploadImage(folder, setProgress);
  const uploadAudio = useUploadAudio(folder, setProgress);
  const uploader = mediaType === "IMAGE" ? uploadImage : uploadAudio;

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setProgress(0);
    uploader.mutate(file, {
      onSuccess(r) {
        onChange(r.url);
        setProgress(0);
      },
    });
    // reset để có thể chọn lại cùng file
    e.target.value = "";
  }

  return (
    <div className="space-y-2">
      <Tabs defaultValue="url">
        <TabsList className="h-7">
          <TabsTrigger value="url" className="h-6 px-3 text-xs gap-1">
            <Link2 className="h-3 w-3" /> URL
          </TabsTrigger>
          <TabsTrigger value="upload" className="h-6 px-3 text-xs gap-1">
            <Upload className="h-3 w-3" /> Upload
          </TabsTrigger>
        </TabsList>

        <TabsContent value="url" className="mt-2">
          <Input
            placeholder={
              mediaType === "AUDIO"
                ? "URL audio (mp3, ogg…)"
                : "URL hình ảnh (jpg, png…)"
            }
            value={value}
            onChange={(e) => onChange(e.target.value)}
          />
        </TabsContent>

        <TabsContent value="upload" className="mt-2 space-y-2">
          <input
            ref={fileInputRef}
            type="file"
            accept={
              mediaType === "IMAGE"
                ? "image/jpeg,image/png,image/webp,image/gif"
                : "audio/*"
            }
            className="hidden"
            onChange={handleFile}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-8 gap-1.5 text-xs"
            disabled={uploader.isPending}
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="h-3 w-3" />
            {uploader.isPending ? `Đang upload ${progress}%` : "Chọn file"}
          </Button>
          {uploader.isPending && (
            <Progress value={progress} className="h-1.5" />
          )}
          {uploader.isError && (
            <p className="text-xs text-destructive">
              {uploader.error?.message}
            </p>
          )}
        </TabsContent>
      </Tabs>

      {/* Preview — hiển thị bất kể đến từ URL hay upload */}
      {value && (
        <div className="relative group rounded-md border bg-muted/30 overflow-hidden">
          {mediaType === "IMAGE" ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={value}
              alt="preview"
              className="h-36 w-full object-contain p-1"
            />
          ) : (
            <audio controls src={value} className="w-full p-1" />
          )}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="absolute top-1 right-1 h-6 w-6 opacity-0 group-hover:opacity-100 bg-background/80 hover:bg-background"
            title="Xoá media"
            onClick={() => onChange("")}
          >
            <X className="h-3 w-3" />
          </Button>
        </div>
      )}
    </div>
  );
}
