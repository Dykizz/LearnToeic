"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BookOpen, Calendar, Pencil, Trash2, Upload } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { IVocabularySetDetail } from "@/types/vocabularies";
import { formatDate } from "@/lib/utils";
import { useDeleteVocabularySet } from "@/services/vocabularies";

interface SetDetailHeaderProps {
  set: IVocabularySetDetail;
}

export function SetDetailHeader({ set }: SetDetailHeaderProps) {
  const router = useRouter();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const { mutate: deleteSet, isPending: isDeleting } = useDeleteVocabularySet();

  const handleExport = () => {
    const payload = {
      name: set.name,
      ...(set.description ? { description: set.description } : {}),
      vocabularies: set.vocabularies.map(
        ({
          word,
          meaning,
          partOfSpeech,
          pronunciation,
          difficulty,
          exampleSentence,
          meaningExample,
        }) => ({
          word,
          meaning,
          partOfSpeech: partOfSpeech ?? "",
          pronunciation: pronunciation ?? "",
          difficulty,
          ...(exampleSentence ? { exampleSentence } : {}),
          ...(meaningExample ? { meaningExample } : {}),
        }),
      ),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${set.name
      .replace(/[^\w\s-]/g, "")
      .trim()
      .replace(/\s+/g, "_")}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDelete = () => {
    deleteSet(set.id, {
      onSuccess: () => router.push("/learn"),
    });
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-start gap-3">
        <h1 className="flex-1 text-2xl font-bold leading-snug tracking-tight">
          {set.name}
        </h1>

        <div className="flex shrink-0 items-center gap-2">
          <Button size="sm" variant="outline" onClick={handleExport}>
            <Upload className="mr-1.5 h-3.5 w-3.5" />
            Xuất JSON
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => router.push(`/vocabularies/${set.id}/edit`)}
          >
            <Pencil className="mr-1.5 h-3.5 w-3.5" />
            Chỉnh sửa
          </Button>
          <Button
            size="sm"
            variant="destructive"
            onClick={() => setShowDeleteDialog(true)}
          >
            <Trash2 className="mr-1.5 h-3.5 w-3.5" />
            Xóa
          </Button>
        </div>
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
      </div>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xóa bộ từ vựng?</AlertDialogTitle>
            <AlertDialogDescription>
              Bộ từ &quot;<strong>{set.name}</strong>&quot; và toàn bộ{" "}
              {set.totalVocabularies} từ vựng trong đó sẽ bị xóa vĩnh viễn. Hành
              động này không thể hoàn tác.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Hủy</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90 cursor-pointer"
            >
              {isDeleting ? "Đang xóa..." : "Xóa bộ từ"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
