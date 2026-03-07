"use client";

import { useParams, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import {
  useVocabularySetDetail,
  useUpdateVocabularySet,
} from "@/services/vocabularies";
import { VocabularySetForm } from "../../_components/VocabularySetForm";
import { CreateVocabularySetFormValues } from "@/schemas/vocabularies";

export default function EditVocabularySetPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: set, isLoading } = useVocabularySetDetail(Number(id));
  const { mutate: updateSet, isPending } = useUpdateVocabularySet(Number(id));

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  if (!set) return null;

  const defaultValues: CreateVocabularySetFormValues = {
    name: set.name,
    description: set.description ?? "",
    vocabularies: set.vocabularies.map((v) => ({
      id: v.id,
      word: v.word,
      meaning: v.meaning,
      partOfSpeech: v.partOfSpeech ?? "",
      pronunciation: v.pronunciation ?? "",
      exampleSentence: v.exampleSentence ?? "",
      meaningExample: v.meaningExample ?? "",
      difficulty: v.difficulty,
    })),
  };

  function handleSubmit(values: CreateVocabularySetFormValues) {
    updateSet(values, {
      onSuccess: () => router.push(`/vocabularies/${id}`),
    });
  }

  return (
    <VocabularySetForm
      title="Chỉnh sửa bộ từ vựng"
      submitLabel="Lưu thay đổi"
      isPending={isPending}
      defaultValues={defaultValues}
      onSubmit={handleSubmit}
    />
  );
}
