"use client";

import { useState } from "react";
import Link from "next/link";
import { useTests } from "@/services/test";
import { IGetTestsQuery, ITestBase } from "@/types/test";
import { TestType, TestSkill } from "@/types/test";
import { AppPagination } from "@/components/common/Pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { BookOpen, FileText, HelpCircle, Plus, Search } from "lucide-react";
import { useDebounce } from "@/hooks/use-debounce";

const SKILL_LABELS: Record<TestSkill, string> = {
  [TestSkill.LR]: "Listening & Reading",
  [TestSkill.SW]: "Speaking & Writing",
  [TestSkill.MIXED]: "Mixed",
};

const SKILL_COLORS: Record<TestSkill, string> = {
  [TestSkill.LR]:
    "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
  [TestSkill.SW]:
    "bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300",
  [TestSkill.MIXED]:
    "bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300",
};

const TYPE_LABELS: Record<TestType, string> = {
  [TestType.FULL_TEST]: "Full Test",
  [TestType.PRACTICE]: "Practice",
};

function TestCardSkeleton() {
  return (
    <Card>
      <CardHeader className="pb-2">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-1/4 mt-1" />
      </CardHeader>
      <CardContent>
        <Skeleton className="h-4 w-full mb-2" />
        <div className="flex gap-2 mt-3">
          <Skeleton className="h-6 w-20" />
          <Skeleton className="h-6 w-20" />
        </div>
      </CardContent>
    </Card>
  );
}

export default function TestsListClient() {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [type, setType] = useState<TestType | "ALL">("ALL");
  const [skill, setSkill] = useState<TestSkill | "ALL">("ALL");

  const search = useDebounce(searchInput, 400);

  const query: IGetTestsQuery = {
    page,
    limit: 12,
    ...(search ? { search } : {}),
    ...(type !== "ALL" ? { type } : {}),
    ...(skill !== "ALL" ? { skill } : {}),
  };

  const { data, isLoading, isError } = useTests(query);

  const handleSearch = (value: string) => {
    setSearchInput(value);
    setPage(1);
  };

  const handleType = (value: string) => {
    setType(value as TestType | "ALL");
    setPage(1);
  };

  const handleSkill = (value: string) => {
    setSkill(value as TestSkill | "ALL");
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
        <Button asChild>
          <Link href="/tests/create">
            <Plus className="w-4 h-4 mr-2" />
            Tạo bài test
          </Link>
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Tìm kiếm bài test..."
            className="pl-9"
            value={searchInput}
            onChange={(e) => handleSearch(e.target.value)}
          />
        </div>
        <Select value={type} onValueChange={handleType}>
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue placeholder="Loại test" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Tất cả loại</SelectItem>
            <SelectItem value={TestType.FULL_TEST}>Full Test</SelectItem>
            <SelectItem value={TestType.PRACTICE}>Practice</SelectItem>
          </SelectContent>
        </Select>
        <Select value={skill} onValueChange={handleSkill}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Kỹ năng" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Tất cả kỹ năng</SelectItem>
            <SelectItem value={TestSkill.LR}>Listening & Reading</SelectItem>
            <SelectItem value={TestSkill.SW}>Speaking & Writing</SelectItem>
            <SelectItem value={TestSkill.MIXED}>Mixed</SelectItem>
          </SelectContent>
        </Select>
      </div>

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
          {data?.data.map((test: ITestBase) => (
            <Link key={test.id} href={`/tests/${test.slug}`}>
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
                    <p className="text-xs text-muted-foreground">
                      {test.source}
                    </p>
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
                    <Badge variant="secondary" className="text-xs">
                      <FileText className="w-3 h-3 mr-1" />
                      {TYPE_LABELS[test.type]}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}

      {/* Pagination */}
      {data?.meta && <AppPagination meta={data.meta} onPageChange={setPage} />}
    </div>
  );
}
