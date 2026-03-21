"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { IQuestionGroup } from "@/types/test";
import {
  HelpCircle,
  Info,
  Languages,
  LayoutList,
  PenLine,
  ScrollText,
} from "lucide-react";
import { LRQuestion } from "./LRQuestion";
import { MediaBlock } from "./MediaBlock";
import { SWQuestion } from "./SWQuestion";

export function GroupBlock({
  group,
  index,
  questionStartIndex,
}: {
  group: IQuestionGroup;
  index: number;
  questionStartIndex: number;
}) {
  const hasLR = group.questions.length > 0;
  const hasSW = group.swQuestions.length > 0;

  return (
    <AccordionItem value={`group-${group.id}`}>
      <AccordionTrigger className="px-5 py-3 hover:no-underline hover:bg-muted/40 transition-colors">
        <div className="flex items-center gap-2.5 flex-wrap min-w-0">
          <span className="font-semibold text-sm text-foreground shrink-0">
            Nhóm {index + 1}
          </span>
          {group.media.length > 0 && (
            <Badge variant="outline" className="text-xs gap-1 shrink-0">
              <LayoutList className="size-3" />
              {group.media.length} media
            </Badge>
          )}
          {hasLR && (
            <Badge variant="outline" className="text-xs gap-1 shrink-0">
              <HelpCircle className="size-3" />
              {group.questions.length} câu
            </Badge>
          )}
          {hasSW && (
            <Badge variant="outline" className="text-xs gap-1 shrink-0">
              <PenLine className="size-3" />
              {group.swQuestions.length} câu SW
            </Badge>
          )}
          {group.contextNote && (
            <span className="text-xs text-muted-foreground italic truncate max-w-45">
              {group.contextNote}
            </span>
          )}
        </div>
      </AccordionTrigger>

      <AccordionContent className="px-5 pb-5 pt-1">
        <div className="space-y-4">
          {group.media.length > 0 && (
            <section className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Media
              </p>
              <div className="space-y-2">
                {[...group.media]
                  .sort((a, b) => a.ordering - b.ordering)
                  .map((m) => (
                    <MediaBlock key={m.id} item={m} />
                  ))}
              </div>
            </section>
          )}

          {(group.transcript || group.translation) && (
            <Accordion
              type="multiple"
              className="rounded-lg border border-border overflow-hidden"
            >
              {group.transcript && (
                <AccordionItem
                  value="transcript"
                  className="border-b last:border-b-0"
                >
                  <AccordionTrigger className="px-4 py-2.5 hover:no-underline hover:bg-muted/40 text-sm font-semibold">
                    <span className="flex items-center gap-2">
                      <ScrollText className="size-4 text-primary" />
                      Transcript
                    </span>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="px-4 pb-3 pt-0">
                      <p className="text-sm text-foreground whitespace-pre-wrap leading-relaxed">
                        {group.transcript}
                      </p>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              )}
              {group.translation && (
                <AccordionItem
                  value="translation"
                  className="border-b last:border-b-0"
                >
                  <AccordionTrigger className="px-4 py-2.5 hover:no-underline hover:bg-muted/40 text-sm font-semibold">
                    <span className="flex items-center gap-2">
                      <Languages className="size-4 text-primary" />
                      Dịch nghĩa
                    </span>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="px-4 pb-3 pt-0">
                      <p className="text-sm whitespace-pre-wrap leading-relaxed">
                        {group.translation}
                      </p>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              )}
            </Accordion>
          )}

          {group.contextNote && (
            <div className="flex gap-2 rounded-md bg-accent/40 border border-border p-3">
              <Info className="size-4 shrink-0 text-muted-foreground mt-0.5" />
              <p className="text-sm text-foreground">{group.contextNote}</p>
            </div>
          )}

          {hasLR && (
            <section className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Câu hỏi
              </p>
              <div className="space-y-2">
                {[...group.questions]
                  .sort((a, b) => a.ordering - b.ordering)
                  .map((q, i) => (
                    <LRQuestion
                      key={q.id}
                      q={q}
                      globalNumber={questionStartIndex + i + 1}
                    />
                  ))}
              </div>
            </section>
          )}

          {hasSW && (
            <section className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Câu hỏi
              </p>
              <div className="space-y-2">
                {[...group.swQuestions]
                  .sort((a, b) => a.ordering - b.ordering)
                  .map((q, i) => (
                    <SWQuestion
                      key={q.id}
                      q={q}
                      globalNumber={questionStartIndex + i + 1}
                    />
                  ))}
              </div>
            </section>
          )}
        </div>
      </AccordionContent>
    </AccordionItem>
  );
}
