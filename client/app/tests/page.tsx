"use client";

import { useState } from "react";
import { AppPagination } from "@/components/common/Pagination";
import { TestCard } from "./_components/TestCard";
import { TestCardSkeleton } from "./_components/TestCardSkeleton";
import { TestsFilters } from "./_components/TestsFilters";
import { PracticeDialog } from "./_components/PracticeDialog";
import { useTests } from "@/services/test";
import { IGetTestsQuery, ITestBase, TestSkill } from "@/types/test";
import { useDebounce } from "@/hooks/use-debounce";

export default function TestsPage() {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [skill, setSkill] = useState<TestSkill | "ALL">("ALL");

  // 1 state duy nhất: test đang được chọn để luyện thi (null = dialog đóng)
  const [practiceTest, setPracticeTest] = useState<ITestBase | null>(null);

  const search = useDebounce(searchInput, 400);

  const query: IGetTestsQuery = {
    page,
    limit: 12,
    ...(search ? { search } : {}),
    ...(skill !== "ALL" ? { skill } : {}),
  };

  const { data, isLoading, isError } = useTests(query);

  const handleSearch = (value: string) => {
    setSearchInput(value);
    setPage(1);
  };

  const handleSkill = (value: TestSkill | "ALL") => {
    setSkill(value);
    setPage(1);
  };

  return (
    <div className="container mx-auto py-8 px-4 max-w-6xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Bài Test</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Luyện thi TOEIC với các bài test đa dạng
          </p>
        </div>
      </div>

      {/* Filters */}
      <TestsFilters
        search={searchInput}
        skill={skill}
        onSearchChange={handleSearch}
        onSkillChange={handleSkill}
      />

      {/* Grid */}
      {isError ? (
        <div className="text-center py-16 text-muted-foreground">
          Không thể tải danh sách bài test. Vui lòng thử lại.
        </div>
      ) : isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <TestCardSkeleton key={i} />
          ))}
        </div>
      ) : data?.data.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          Không tìm thấy bài test nào.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {data?.data.map((test) => (
            <TestCard key={test.id} test={test} onPractice={setPracticeTest} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {data?.meta && <AppPagination meta={data.meta} onPageChange={setPage} />}

      {/* 1 Dialog duy nhất cho toàn trang — chỉ mount khi có test được chọn */}
      <PracticeDialog
        key={practiceTest?.id ?? "practice-dialog-empty"}
        test={practiceTest}
        onClose={() => setPracticeTest(null)}
      />
    </div>
  );
}
