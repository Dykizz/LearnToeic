"use client";

import { memo, useEffect, useRef, useState } from "react";
import { BookOpen, Clock3, Volume1, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { formatTimeToString } from "@/lib/utils";

function VolumeIcon({ volume }: { volume: number }) {
  if (volume === 0) return <VolumeX className="h-4 w-4" strokeWidth={2} />;
  if (volume < 0.5) return <Volume1 className="h-4 w-4" strokeWidth={2} />;
  return <Volume2 className="h-4 w-4" strokeWidth={2} />;
}

// ─── Countdown ───────────────────────────────────────────────────────────────

interface CountdownTimerProps {
  initialSeconds: number;
  started: boolean;
  /** Gọi mỗi giây với số giây còn lại — dùng để persist session */
  onTick?: (remaining: number) => void;
}

function CountdownTimer({
  initialSeconds,
  started,
  onTick,
}: CountdownTimerProps) {
  const spanRef = useRef<HTMLSpanElement>(null);
  const remaining = useRef(initialSeconds);

  // Khi initialSeconds thay đổi (restore từ session) → reset hiển thị
  useEffect(() => {
    remaining.current = initialSeconds;
    if (spanRef.current) {
      spanRef.current.textContent = formatTimeToString(initialSeconds);
    }
  }, [initialSeconds]);

  useEffect(() => {
    if (!started) return;
    const tick = () => {
      remaining.current = Math.max(remaining.current - 1, 0);
      if (spanRef.current) {
        spanRef.current.textContent = formatTimeToString(remaining.current);
      }
      onTick?.(remaining.current);
    };
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [started, onTick]);

  return (
    <span ref={spanRef} className="tabular-nums">
      {formatTimeToString(initialSeconds)}
    </span>
  );
}

// ─── Volume control ───────────────────────────────────────────────────────────

function VolumeControl() {
  const [volume, setVolume] = useState(1);
  const [open, setOpen] = useState(false);
  const prevVolume = useRef(1);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const applyVolume = (v: number) => {
    document.querySelectorAll<HTMLAudioElement>("audio").forEach((el) => {
      el.volume = v;
    });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = Number(e.target.value);
    setVolume(v);
    applyVolume(v);
    if (v > 0) prevVolume.current = v;
  };

  const handleToggleMute = () => {
    if (volume > 0) {
      prevVolume.current = volume;
      setVolume(0);
      applyVolume(0);
    } else {
      const restored = prevVolume.current || 1;
      setVolume(restored);
      applyVolume(restored);
    }
  };

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (!wrapperRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  return (
    <div className="relative flex items-center" ref={wrapperRef}>
      <div
        className={[
          "flex items-center gap-2 overflow-hidden transition-all duration-200 ease-in-out",
          open ? "max-w-[180px] opacity-100 mr-2" : "max-w-0 opacity-0 mr-0",
        ].join(" ")}
      >
        <span className="text-[11px] font-bold text-white/80 tabular-nums w-7 text-right shrink-0">
          {Math.round(volume * 100)}%
        </span>
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={volume}
          onChange={handleChange}
          aria-label="Volume"
          className="w-28 h-1.5 cursor-pointer accent-white shrink-0"
        />
      </div>

      <button
        type="button"
        onClick={() => {
          if (open) {
            handleToggleMute();
          } else {
            setOpen(true);
          }
        }}
        onDoubleClick={() => setOpen(false)}
        aria-label={
          open ? (volume === 0 ? "Unmute" : "Mute") : "Open volume control"
        }
        title={open ? "Click to mute · Double-click to close" : "Volume"}
        className={[
          "inline-flex items-center justify-center size-9 rounded-md text-white transition-colors shrink-0",
          open ? "bg-primary" : "bg-primary/80 hover:bg-primary",
        ].join(" ")}
      >
        <VolumeIcon volume={volume} />
      </button>
    </div>
  );
}

// ─── TestHeader ───────────────────────────────────────────────────────────────

interface TestHeaderProps {
  totalQuestions: number;
  initialSeconds: number;
  timerStarted: boolean;
  sectionLabel: string;
  questionRangeLabel: string;
  answeredCount?: number;
  onTick?: (remaining: number) => void;
  onSubmit?: () => void;
}

export const TestHeader = memo(function TestHeader({
  totalQuestions,
  initialSeconds,
  timerStarted,
  sectionLabel,
  questionRangeLabel,
  answeredCount = 0,
  onTick,
  onSubmit,
}: TestHeaderProps) {
  return (
    <header className="sticky top-0 z-20 h-17 bg-[#072c57] text-white shadow-sm">
      <div className="mx-auto flex h-full max-w-350 items-center justify-between p-4">
        <Link
          href="/"
          className="flex items-center gap-2 font-bold text-primary"
        >
          <BookOpen className="h-6 w-6" />
          <span className="text-lg tracking-tight">LearnTOEIC</span>
        </Link>

        <h1 className="text-xl font-semibold tracking-wide">
          {sectionLabel}: Questions {questionRangeLabel} of {totalQuestions}
        </h1>

        <div className="flex items-center gap-2 text-sm font-bold">
          <VolumeControl />

          <span className="inline-flex h-9 items-center gap-1 rounded-md bg-background px-3 text-primary/70">
            {answeredCount}/{totalQuestions}
          </span>

          <span className="inline-flex h-9 w-30 items-center justify-center gap-1 rounded-lg bg-primary/80 px-3">
            <Clock3 className="h-3.5 w-3.5 shrink-0" />
            <CountdownTimer
              initialSeconds={initialSeconds}
              started={timerStarted}
              onTick={onTick}
            />
          </span>

          <Button
            size="sm"
            className="h-9 bg-amber-600 px-4 hover:bg-amber-400"
            onClick={onSubmit}
          >
            Submit
          </Button>
        </div>
      </div>
    </header>
  );
});
