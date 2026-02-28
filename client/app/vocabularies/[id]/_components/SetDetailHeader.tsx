import { BookOpen, Calendar, Globe, Lock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { IVocabularySetDetail } from "@/app/types/vocabularies";
import { formatDate } from "@/lib/utils";

interface SetDetailHeaderProps {
  set: IVocabularySetDetail;
}

export function SetDetailHeader({ set }: SetDetailHeaderProps) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-start gap-3">
        <h1 className="flex-1 text-2xl font-bold leading-snug tracking-tight">
          {set.name}
        </h1>
        {set.isPublic ? (
          <Badge
            variant="secondary"
            className="flex shrink-0 items-center gap-1"
          >
            <Globe className="h-3 w-3" /> Công khai
          </Badge>
        ) : (
          <Badge variant="outline" className="flex shrink-0 items-center gap-1">
            <Lock className="h-3 w-3" /> Riêng tư
          </Badge>
        )}
      </div>

      {set.description && (
        <p className="text-muted-foreground">{set.description}</p>
      )}

      <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <BookOpen className="h-4 w-4" />
          {set.totalVocabularies} từ
        </span>
        <span className="flex items-center gap-1.5">
          <Calendar className="h-4 w-4" />
          {formatDate(set.createdAt)}
        </span>
        <Badge variant="secondary" className="uppercase tracking-wide">
          {set.language}
        </Badge>
      </div>
    </div>
  );
}
