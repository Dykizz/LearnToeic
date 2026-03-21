import { type ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ITestBase, TestSkill } from "@/types/test";
import type { IPaginationMeta } from "@/types/pagination";
import { formatDate } from "@/lib/utils";
import { DataTable, SortState } from "@/components/common/DataTable";
import Link from "next/link";
import { Edit, Eye, Trash } from "lucide-react";

const SKILL_LABELS: Record<TestSkill, string> = {
  [TestSkill.LR]: "Listening & Reading",
  [TestSkill.SW]: "Speaking & Writing",
};

const columns: ColumnDef<ITestBase>[] = [
  {
    id: "title",
    accessorKey: "title",
    header: "Bài thi",
    enableSorting: true,
    cell: ({ row }) => {
      const test = row.original;
      return <p className="font-medium text-foreground">{test.title}</p>;
    },
  },
  {
    id: "skill",
    accessorKey: "skill",
    header: "Kỹ năng",
    enableSorting: false,
    cell: ({ getValue }) => (
      <Badge variant="secondary">{SKILL_LABELS[getValue<TestSkill>()]}</Badge>
    ),
  },
  {
    id: "isPublished",
    accessorKey: "isPublished",
    header: "Trạng thái",
    enableSorting: false,
    cell: ({ getValue }) =>
      getValue<boolean>() ? (
        <Badge>Đã xuất bản</Badge>
      ) : (
        <Badge variant="secondary">Bản nháp</Badge>
      ),
  },
  {
    id: "createdAt",
    accessorKey: "createdAt",
    header: "Tạo lúc",
    enableSorting: true,
    cell: ({ getValue }) => (
      <span className="text-sm text-muted-foreground">
        {formatDate(getValue<string>())}
      </span>
    ),
  },
  {
    header: "Hành động",
    cell: ({ row }) => {
      const test = row.original;

      return (
        <div className="flex gap-2">
          <Button className="bg-success!" variant="outline" size="icon">
            <Link href={`/tests/${test.id}`}>
              <Eye className="size-4" />
            </Link>
          </Button>
          <Button size="icon">
            <Link href={`/tests/${test.id}/edit`}>
              <Edit className="size-4" />
            </Link>
          </Button>
          <Button variant="destructive" size="icon">
            <Trash className="size-4" />
          </Button>
        </div>
      );
    },
  },
];

interface TestTableContentProps {
  tests: ITestBase[];
  meta?: IPaginationMeta;
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  sort: SortState;
  onSort: (field: string) => void;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
  onRetry: () => void;
  onReset: () => void;
}

export function TestTableContent({
  tests,
  meta,
  isLoading,
  isError,
  error,
  sort,
  onSort,
  onPageChange,
  onLimitChange,
  onRetry,
  onReset,
}: TestTableContentProps) {
  return (
    <DataTable
      columns={columns}
      data={tests}
      isLoading={isLoading}
      isError={isError}
      error={error}
      meta={meta}
      onPageChange={onPageChange}
      onLimitChange={onLimitChange}
      sort={sort}
      onSort={onSort}
      onRetry={onRetry}
      emptyTitle="Không có bài thi phù hợp"
      emptyDescription="Hãy thử điều chỉnh từ khóa tìm kiếm hoặc đặt lại bộ lọc."
      emptyAction={
        <Button variant="outline" size="sm" onClick={onReset}>
          Đặt lại bộ lọc
        </Button>
      }
    />
  );
}
