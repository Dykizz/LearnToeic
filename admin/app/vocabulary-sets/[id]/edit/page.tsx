"use client";

import { useParams, useRouter } from "next/navigation";
import { AdminCreateVocabularySetFormValues } from "@/schemas/vocabularies";
import {
  useUpdateVocabularySet,
  useVocabularySetDetail,
} from "@/services/vocabularies";
import { ErrorState } from "@/components/common/ErrorState";

import { VocabularySetForm } from "../../_components/VocabularySetForm";
import { FullScreenLoader } from "@/components/common/FullScreenLoader";

export default function EditVocabularySetPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const setId = Number(id);

  const {
    data: vocabularySet,
    isLoading,
    isError,
  } = useVocabularySetDetail(setId);

  const { mutate: updateSet, isPending } = useUpdateVocabularySet(setId);

  if (isLoading) {
    return (
      <FullScreenLoader
        message="Đang tải thông tin bộ từ vựng..."
        className="min-h-[80vh]!"
      />
    );
  }

  if (isError || !vocabularySet) {
    return (
      <ErrorState
        title="Không tìm thấy bộ từ vựng"
        description="Bộ từ có thể đã bị xóa hoặc bạn không có quyền truy cập."
      />
    );
  }

  const defaultValues: Partial<AdminCreateVocabularySetFormValues> = {
    name: vocabularySet.name,
    description: vocabularySet.description ?? "",
    source: vocabularySet.source,
    visibility: vocabularySet.visibility,
    vocabularies: vocabularySet.vocabularies.map((vocab) => ({
      id: vocab.id,
      word: vocab.word,
      meaning: vocab.meaning,
      partOfSpeech: vocab.partOfSpeech ?? "",
      pronunciation: vocab.pronunciation ?? "",
      exampleSentence: vocab.exampleSentence ?? undefined,
      meaningExample: vocab.meaningExample ?? undefined,
      difficulty: vocab.difficulty,
    })),
  };

  function handleSubmit(values: AdminCreateVocabularySetFormValues) {
    updateSet(values, {
      onSuccess: () => router.push(`/vocabulary-sets/${setId}`),
    });
  }

  return (
    <VocabularySetForm
      title="Chỉnh sửa bộ từ vựng"
      submitLabel="Lưu thay đổi"
      defaultValues={defaultValues}
      isPending={isPending}
      onSubmit={handleSubmit}
    />
  );
}
