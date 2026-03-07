"use client";

import { useRouter } from "next/navigation";
import { CreateVocabularySetFormValues } from "@/schemas/vocabularies";
import { useCreateVocabularySet } from "@/services/vocabularies";
import { VocabularySetForm } from "../_components/VocabularySetForm";

export default function CreateVocabularySetPage() {
  const router = useRouter();
  const { mutate: createSet, isPending } = useCreateVocabularySet();

  function handleSubmit(values: CreateVocabularySetFormValues) {
    createSet(values, {
      onSuccess: (set) => router.push(`/vocabularies/${set.id}`),
    });
  }

  return (
    <VocabularySetForm
      title="Tạo bộ từ vựng mới"
      submitLabel="Tạo bộ từ vựng"
      isPending={isPending}
      onSubmit={handleSubmit}
    />
  );
}
