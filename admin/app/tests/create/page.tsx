"use client";

import { useRouter } from "next/navigation";
import { TestForm } from "../_components/TestForm";
import { useCreateTest } from "@/services/test";
import { buildCreateTestPayload } from "../_components/test-form/payload";

export default function CreateTestPage() {
  const router = useRouter();
  const { mutate, isPending } = useCreateTest();

  return (
    <TestForm
      mode="create"
      isPending={isPending}
      onSubmit={(values) =>
        mutate(buildCreateTestPayload(values), {
          onSuccess: () => router.push("/tests"),
        })
      }
    />
  );
}
