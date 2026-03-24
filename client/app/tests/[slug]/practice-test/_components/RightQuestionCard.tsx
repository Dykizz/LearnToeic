import { memo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ScrollArea } from "@/components/ui/scroll-area";
import { type IQuestionGroup } from "@/types/test";

interface RightQuestionCardProps {
  group: IQuestionGroup;
  selectedByQuestionId: Record<number, string>;
  startQuestionNumber: number;
  onSelect: (questionId: number, optionKey: string) => void;
  isIntro?: boolean;
}

export const RightQuestionCard = memo(function RightQuestionCard({
  group,
  startQuestionNumber,
  selectedByQuestionId,
  onSelect,
}: RightQuestionCardProps) {
  console.log("Rendering RightQuestionCard with group", group);
  return (
    <Card className="rounded-none! pt-3!">
      <ScrollArea className="h-[calc(100vh-10rem)]">
        <CardContent>
          <h2 className="mb-4 text-lg font-bold text-blue-800">Question</h2>

          <div className="space-y-5">
            {group.questions.map((question, idx) => {
              const options = [
                question.optionA,
                question.optionB,
                question.optionC,
                question.optionD,
              ].filter((opt): opt is string => opt != null);
              const selectedValue = selectedByQuestionId[question.id] ?? "";

              return (
                <div key={question.id} className="space-y-3 rounded-sm  p-3">
                  <p className="text-base font-semibold text-slate-700">
                    {startQuestionNumber + idx}. {question.questionText}
                  </p>

                  <RadioGroup
                    value={selectedValue}
                    onValueChange={(value) => onSelect(question.id, value)}
                    className="gap-2!"
                  >
                    {options.map((optionText, idx) => {
                      const key = String.fromCharCode(65 + idx);

                      return (
                        <Label
                          key={`${question.id}-${key}`}
                          htmlFor={`q-${question.id}-option-${key}`}
                          className="flex w-full cursor-pointer items-center gap-2 rounded-xs border-2 p-3"
                        >
                          <RadioGroupItem
                            value={key}
                            id={`q-${question.id}-option-${key}`}
                            className="size-5 border-2 border-slate-500 text-slate-500 [--radio-dot-size:0.625rem] data-[state=checked]:border-slate-600 data-[state=checked]:text-blue-800"
                          />
                          <span className="font-medium">({key})</span>
                          <span className="text-sm text-slate-700">
                            {optionText}
                          </span>
                        </Label>
                      );
                    })}
                  </RadioGroup>
                </div>
              );
            })}
          </div>
        </CardContent>
      </ScrollArea>
    </Card>
  );
});

export const EmptyRightQuestionCard = memo(function EmptyRightQuestionCard() {
  return (
    <Card className="rounded-none! pt-3!">
      <ScrollArea className="h-[calc(100vh-9rem)]"></ScrollArea>
    </Card>
  );
});
