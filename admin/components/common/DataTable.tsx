"use client";

import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  CircleAlert,
  Loader2,
  RefreshCcw,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PaginationTable } from "@/components/common/PaginationTable";
import { cn } from "@/lib/utils";
import type { IPaginationMeta } from "@/types/pagination";
import type { SortOrder } from "@/types/pagination";

export type { ColumnDef } from "@tanstack/react-table";

export interface SortState {
  sortBy: string | undefined;
  sortOrder: SortOrder | undefined;
}

interface DataTableProps<TRow> {
  columns: ColumnDef<TRow, unknown>[];
  data: TRow[];

  // Async states
  isLoading?: boolean;
  isError?: boolean;
  error?: unknown;

  // Pagination — server-side
  meta?: IPaginationMeta;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;

  // Sort — server-side
  sort?: SortState;
  onSort?: (field: string) => void;

  // Slot messages
  emptyTitle?: string;
  emptyDescription?: string;
  errorTitle?: string;
  loadingLabel?: string;
  emptyAction?: React.ReactNode;
  onRetry?: () => void;
}

// ── DataTable ─────────────────────────────────────────────────────────────────

export function DataTable<TRow>({
  columns,
  data,
  isLoading,
  isError,
  error,
  meta,
  onPageChange,
  onLimitChange,
  sort,
  onSort,
  emptyTitle = "Không có dữ liệu",
  emptyDescription = "Hãy thử điều chỉnh bộ lọc hoặc tìm kiếm.",
  errorTitle = "Không tải được dữ liệu",
  loadingLabel = "Đang tải dữ liệu...",
  emptyAction,
  onRetry,
}: DataTableProps<TRow>) {
  // Chuyển SortState ngoài → TanStack SortingState để header biết cột nào đang active
  const sorting: SortingState = sort?.sortBy
    ? [{ id: sort.sortBy, desc: sort.sortOrder === "desc" }]
    : [];

  const table = useReactTable({
    data,
    columns,
    state: { sorting },
    // Sort/pagination do server xử lý — tắt hết client-side
    manualSorting: true,
    manualPagination: true,
    getCoreRowModel: getCoreRowModel(),
    // Khi user click header, TanStack gọi onSortingChange.
    // Ta bắt lại và delegate sang onSort của server.
    onSortingChange: (updater) => {
      if (!onSort) return;
      const next = typeof updater === "function" ? updater(sorting) : updater;
      if (next.length > 0) onSort(next[0].id);
      else onSort(""); // reset signal
    },
  });

  // ── States ─────────────────────────────────────────────────────────────────

  if (isError) {
    return (
      <EmptyState
        icon={<CircleAlert className="size-10 text-destructive" />}
        title={errorTitle}
        description={
          error instanceof Error
            ? error.message
            : "Đã có lỗi xảy ra khi gọi API."
        }
        action={
          onRetry && (
            <Button size="sm" onClick={onRetry}>
              <RefreshCcw className="size-4" /> Thử lại
            </Button>
          )
        }
      />
    );
  }

  if (isLoading) {
    return (
      <div className="flex min-h-64 items-center justify-center rounded-xl border border-dashed">
        <span className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" />
          {loadingLabel}
        </span>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-xl border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className="bg-muted/50">
                {headerGroup.headers.map((header) => {
                  const canSort = header.column.getCanSort();
                  const sorted = header.column.getIsSorted();

                  const Icon =
                    sorted === "asc"
                      ? ArrowUp
                      : sorted === "desc"
                        ? ArrowDown
                        : ArrowUpDown;

                  return (
                    <TableHead key={header.id}>
                      {header.isPlaceholder ? null : canSort ? (
                        <button
                          type="button"
                          onClick={header.column.getToggleSortingHandler()}
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded px-1 py-0.5",
                            "text-xs font-medium uppercase tracking-wide transition-colors",
                            "hover:text-foreground",
                            sorted
                              ? "text-foreground"
                              : "text-muted-foreground",
                          )}
                        >
                          {flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}
                          <Icon
                            className={cn(
                              "size-3.5",
                              sorted ? "opacity-100" : "opacity-40",
                            )}
                          />
                        </button>
                      ) : (
                        <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                          {flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}
                        </span>
                      )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>

          <TableBody>
            {table.getRowModel().rows.map((row) => (
              <TableRow key={row.id} className="align-top">
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id} className="py-4">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {meta && (
        <PaginationTable
          meta={meta}
          onPageChange={onPageChange}
          onLimitChange={onLimitChange}
        />
      )}
    </div>
  );
}

// ── EmptyState ────────────────────────────────────────────────────────────────

function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-xl border border-dashed px-6 text-center">
      {icon}
      <div className="space-y-1">
        <p className="font-medium">{title}</p>
        <p className="max-w-md text-sm text-muted-foreground">{description}</p>
      </div>
      {action}
    </div>
  );
}
