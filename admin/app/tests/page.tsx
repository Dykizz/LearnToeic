"use client";

import {
  RefreshCcw,
  Search,
  BookOpen,
  CheckCircle,
  Dumbbell,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTests } from "@/services/test";
import { TestSkill } from "@/types/test";
import { TestTableContent } from "./_components/TestTableContent";
import { useTestQuery, ALL } from "./use-test-query";
import { StatCard } from "./_components/StatCard";
import Link from "next/link";

export default function TestsManagementPage() {
  const { filters, setters, query, reset } = useTestQuery();
  const { data, isLoading, isError, error, refetch } = useTests(query);

  const tests = data?.data ?? [];
  const meta = data?.meta;

  return (
    <section className="space-y-6">
      <h1 className="text-md font-semibold md:text-2xl">Quản lý bài thi</h1>
      <div className="grid grid-cols-3 gap-3">
        <StatCard
          label="Tổng bài thi"
          value={meta?.total ?? 0}
          icon={BookOpen}
          variant="primary"
        />
        <StatCard
          label="Đã xuất bản"
          value={tests.filter((t) => t.isPublished).length}
          icon={CheckCircle}
          variant="success"
        />
        <StatCard
          label="L&R"
          value={tests.filter((t) => t.skill === TestSkill.LR).length}
          icon={Dumbbell}
          variant="warning"
        />
      </div>

      <Card>
        <CardHeader className="flex justify-between items-center">
          <CardTitle>Danh sách bài thi</CardTitle>

          <Link className="mr-2" href="/tests/create">
            <Button>
              <Plus className="size-4" />
              Thêm bài thi
            </Button>
          </Link>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-3">
            <div className="flex-1 grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,2fr)_repeat(2,minmax(0,1fr))]">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={filters.search}
                  onChange={(e) => setters.setSearch(e.target.value)}
                  placeholder="Tìm theo tiêu đề "
                  className="pl-9"
                />
              </div>

              <Select value={filters.skill} onValueChange={setters.setSkill}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Kỹ năng" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL}>Tất cả kỹ năng</SelectItem>
                  <SelectItem value={TestSkill.LR}>
                    Listening &amp; Reading
                  </SelectItem>
                  <SelectItem value={TestSkill.SW}>
                    Speaking &amp; Writing
                  </SelectItem>
                </SelectContent>
              </Select>

              <Select value={filters.status} onValueChange={setters.setStatus}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Trạng thái" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL}>Tất cả trạng thái</SelectItem>
                  <SelectItem value="PUBLISHED">Đã xuất bản</SelectItem>
                  <SelectItem value="DRAFT">Bản nháp</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Button variant="outline" size="sm" onClick={reset}>
                <RefreshCcw className="size-4" />
              </Button>
            </div>
          </div>

          <TestTableContent
            tests={tests}
            meta={meta}
            isLoading={isLoading}
            isError={isError}
            error={error}
            sort={{ sortBy: filters.sortBy, sortOrder: filters.sortOrder }}
            onSort={setters.handleSort}
            onPageChange={setters.setPage}
            onLimitChange={setters.setLimit}
            onRetry={refetch}
            onReset={reset}
          />
        </CardContent>
      </Card>
    </section>
  );
}
