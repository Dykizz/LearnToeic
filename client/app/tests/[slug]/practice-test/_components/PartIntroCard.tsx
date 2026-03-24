"use client";

import { useEffect, useRef } from "react";
import { ChevronRight } from "lucide-react";
import Image from "next/image";

function useAutoPlayAudio(url: string | null | undefined) {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!url) return;
    const el = new Audio(url);
    audioRef.current = el;
    const play = () => el.play().catch(() => {});
    el.addEventListener("canplay", play, { once: true });
    el.load();
    return () => {
      el.pause();
      el.src = "";
    };
  }, [url]);
}

interface PartIntroCardProps {
  onContinue: () => void;
}

export function PartIntroCard({ onContinue }: PartIntroCardProps) {
  useAutoPlayAudio(
    "https://zenlishtoeic.vn/wp-content/uploads/2022/08/DIRECTION-PART-1.mp3",
  );

  return (
    <div className=" bg-[#f0f4f8]">
      <div className="flex flex-1 flex-col items-center px-6 py-10">
        <div className="w-full max-w-7xl">
          <div className="rounded-2xl bg-white px-8 py-8 shadow-md text-base leading-relaxed text-slate-700">
            <p className="text-center text-2xl font-extrabold uppercase tracking-widest text-[#072c57]">
              LISTENING TEST
            </p>
            <br />
            In the Listening test, you will be asked to demonstrate how well you
            understand spoken English. The entire Listening test will last
            approximately 45 minutes. There are four parts, and directions are
            given for each part. You must mark your answers on the separate
            answer sheet. Do not write your answers in your test book.
            <br />
            <br />
            <strong>PART 1:</strong>
            <br />
            Directions: For each question in this part, you will hear four
            statements about a picture in your test book. When you hear the
            statements, you must select the one statement that best describes
            what you see in the picture. Then find the number of the question on
            your answer sheet and mark your answer. The statements will not be
            printed in your test book and will be spoken only one time.
            <br />
            <br />
            <Image
              width={0}
              height={0}
              sizes="100vw"
              src="https://zenlishtoeic.vn/wp-content/uploads/2022/08/4.jpg"
              alt="Example"
              className="mx-auto block max-h-80 max-w-full object-contain shadow-md w-auto h-auto"
            />
            <br />
            Statement (C), &quot;They&apos;re sitting at a table,&quot; is the
            best description of the picture, so you should select answer (C) and
            mark it on your answer sheet.
            <div className="mt-8 flex justify-end">
              <button
                type="button"
                onClick={onContinue}
                className="flex items-center gap-2 cursor-pointer rounded-md bg-[#64a933] px-8 py-3 text-sm font-bold text-white hover:bg-[#58962d] transition-colors"
              >
                Next
                <ChevronRight className="size-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
