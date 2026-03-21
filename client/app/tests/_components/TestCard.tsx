import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ITestBase } from "@/types/test";
import { BookOpen, HelpCircle } from "lucide-react";
import { SKILL_COLORS, SKILL_LABELS } from "./test-skill-ui";

interface TestCardProps {
  test: ITestBase;
}

export function TestCard({ test }: TestCardProps) {
  return (
    <Card className="h-full hover:shadow-md transition-shadow cursor-pointer group">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-base leading-snug group-hover:text-primary transition-colors line-clamp-2">
            {test.title}
          </CardTitle>
          {!test.isPublished && (
            <Badge variant="outline" className="text-xs shrink-0">
              Nháp
            </Badge>
          )}
        </div>
        {test.source && (
          <p className="text-xs text-muted-foreground">{test.source}</p>
        )}
      </CardHeader>
      <CardContent>
        {test.description && (
          <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
            {test.description}
          </p>
        )}

        <div className="flex items-center gap-3 text-xs text-muted-foreground mb-3">
          <span className="flex items-center gap-1">
            <BookOpen className="w-3.5 h-3.5" />
            {test.totalParts} parts
          </span>
          <span className="flex items-center gap-1">
            <HelpCircle className="w-3.5 h-3.5" />
            {test.totalQuestions} câu
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          <span
            className={`text-xs font-medium px-2 py-0.5 rounded-full ${SKILL_COLORS[test.skill]}`}
          >
            {SKILL_LABELS[test.skill]}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
