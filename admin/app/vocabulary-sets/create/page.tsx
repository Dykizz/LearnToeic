"use client";

import { useRouter } from "next/navigation";
import { AdminCreateVocabularySetFormValues } from "@/schemas/vocabularies";
import { useAdminCreateVocabularySet } from "@/services/vocabularies";
import { VocabularySetForm } from "../_components/VocabularySetForm";

export default function CreateVocabularySetPage() {
  const router = useRouter();
  const { mutate: createSet, isPending } = useAdminCreateVocabularySet();

  function handleSubmit(values: AdminCreateVocabularySetFormValues) {
    createSet(values, {
      onSuccess: (set) => router.push(`/admin/vocabularies/${set.id}`),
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
