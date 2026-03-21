"use client";

import { useParams, useRouter } from "next/navigation";
import { TestForm } from "../../_components/TestForm";
import { useTestDetailById, useUpdateTest } from "@/services/test";
import { buildUpdateTestPayload } from "../../_components/test-form/payload";
import { mapTestDetailToFormValues } from "../../_components/test-form/mappers";
import { Loader2 } from "lucide-react";

export default function EditTestPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { data, isLoading } = useTestDetailById(Number(params.id));
  const { mutate, isPending } = useUpdateTest(Number(params.id));

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <TestForm
      mode="edit"
      defaultValues={data ? mapTestDetailToFormValues(data) : undefined}
      isPending={isPending}
      onSubmit={(values) =>
        mutate(buildUpdateTestPayload(values), {
          onSuccess: () => router.push("/tests"),
        })
      }
    />
  );
}
