"use client";

import { memo, useEffect, useRef } from "react";
import { ChevronRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { IGroupMedia, MediaType } from "@/types/test";
import Image from "next/image";

const PART_DIRECTIONS: Record<number, string> = {
  2: "Directions: You will hear a question or statement and three responses spoken in English. They will not be printed in your test book and will be spoken only one time. Select the best response to the question or statement and mark the letter (A), (B), or (C) on your answer sheet.",
  3: "Directions: You will hear some conversations between two or more people. You will be asked to answer three questions about what the speakers say in each conversation. Select the best response to each question and mark the letter (A), (B), (C), or (D) on your answer sheet. The conversations will not be printed in your test book and will be spoken only one time.",
  4: "Directions: You will hear some talks given by a single speaker. You will be asked to answer three questions about what the speaker says in each talk. Select the best response to each question and mark the letter (A), (B), (C), or (D) on your answer sheet. The talks will not be printed in your test book and will be spoken only one time.",
};

// ─── Types ────────────────────────────────────────────────────────────────────

export interface PartIntroData {
  partNumber: number;
  audioUrl?: string | null;
  onDismiss: () => void;
}

interface LeftPromptCardProps {
  media: IGroupMedia[];
  partNumber?: number;
  onAudioEnded?: () => void;
  intro?: PartIntroData;
}

const PART_INSTRUCTIONS: Record<number, string> = {
  1: "Select the one statement that best describes what you see in the picture.",
  2: "Select the best response to the question.",
  3: "Select the best response to each question.",
  4: "Select the best answer to complete the sentence.",
  5: "Select the best answer to complete the text.",
  6: "Read the following notice then answer the questions.",
  7: "Read the following passages then answer the questions.",
};

// ─── Sub-components ───────────────────────────────────────────────────────────

function AutoPlayAudio({
  url,
  onEnded,
}: {
  url: string;
  onEnded?: () => void;
}) {
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    el.currentTime = 0;
    const play = () => el.play().catch(() => {});
    if (el.readyState >= 2) play();
    else el.addEventListener("canplay", play, { once: true });
    return () => {
      el.removeEventListener("canplay", play);
      el.pause();
    };
  }, [url]);

  useEffect(() => {
    const el = audioRef.current;
    if (!el || !onEnded) return;
    let timer: ReturnType<typeof setTimeout>;
    const handleEnded = () => {
      timer = setTimeout(onEnded, 500);
    };
    el.addEventListener("ended", handleEnded);
    return () => {
      el.removeEventListener("ended", handleEnded);
      clearTimeout(timer);
    };
  }, [onEnded]);

  return (
    <audio
      ref={audioRef}
      src={url}
      controls
      preload="auto"
      className="w-full rounded-sm hidden"
    />
  );
}

function SinglePassageImage({ m }: { m: IGroupMedia }) {
  if (!m.url) return null;
  return (
    <div className="w-full overflow-auto rounded-sm">
      <Image
        src={m.url}
        alt={m.title ?? "Question prompt image"}
        width={0}
        height={0}
        sizes="100vw"
        className="mx-auto block max-h-[85vh]  w-auto max-w-full object-contain"
      />
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export const LeftPromptCard = memo(function LeftPromptCard({
  media,
  partNumber,
  onAudioEnded,
  intro,
}: LeftPromptCardProps) {
  if (intro) {
    const directionText =
      PART_DIRECTIONS[intro.partNumber] ??
      "Select the best answer for each question.";

    return (
      <Card className="rounded-none! pt-3!">
        <ScrollArea className="h-[calc(100vh-10rem)]">
          <CardContent className="flex flex-col gap-6 p-8">
            <div className="space-y-5 text-base leading-relaxed text-slate-700">
              <p className="text-xl font-extrabold uppercase tracking-widest text-[#072c57]">
                PART {intro.partNumber}
              </p>
              <p>{directionText}</p>
            </div>

            {intro.audioUrl && (
              <AutoPlayAudio url={intro.audioUrl} onEnded={intro.onDismiss} />
            )}

            <div className="flex justify-end">
              <button
                type="button"
                onClick={intro.onDismiss}
                className="flex items-center gap-2 rounded-md bg-[#64a933] px-8 py-3 text-sm font-bold text-white hover:bg-[#58962d] transition-colors"
              >
                Next
                <ChevronRight className="size-4" />
              </button>
            </div>
          </CardContent>
        </ScrollArea>
      </Card>
    );
  }

  // ── Normal mode ──
  const instruction =
    (partNumber ? PART_INSTRUCTIONS[partNumber] : undefined) ??
    "Select the one statement that best describes what you see in the picture.";

  const audioMedia = media.filter(
    (m) => m.mediaType === MediaType.AUDIO && Boolean(m.url),
  );
  const imageMedia = media.filter(
    (m) => m.mediaType === MediaType.IMAGE && Boolean(m.url),
  );

  return (
    <Card className="rounded-none! pt-3!">
      <ScrollArea className="h-[calc(100vh-9rem)]">
        <CardContent className="space-y-4">
          <h2 className="text-lg font-bold text-blue-800">{instruction}</h2>

          {audioMedia.length > 0 && (
            <div className="space-y-2">
              {audioMedia.map((m) => (
                <AutoPlayAudio key={m.id} url={m.url!} onEnded={onAudioEnded} />
              ))}
            </div>
          )}

          {imageMedia.length > 0 && (
            <div className="w-full rounded-sm border bg-white p-3 space-y-4">
              {imageMedia.length === 1 ? (
                <SinglePassageImage m={imageMedia[0]} />
              ) : (
                imageMedia.map((m, idx) => (
                  <div
                    key={m.id}
                    className={idx > 0 ? "border-t pt-4" : undefined}
                  >
                    <p className="mb-2 text-lg font-bold text-blue-800">
                      {`Passage ${idx + 1}`}
                    </p>
                    <SinglePassageImage m={m} />
                  </div>
                ))
              )}
            </div>
          )}
        </CardContent>
      </ScrollArea>
    </Card>
  );
});
