import { IPaginationMeta } from "@/types/pagination";
import {
  ChevronsLeftIcon,
  ChevronsRightIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "lucide-react";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
} from "@/components/ui/pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const PAGE_SIZE_OPTIONS = [10, 20, 50, 100] as const;
export type PageSizeOption = (typeof PAGE_SIZE_OPTIONS)[number];

interface PaginationTableProps {
  meta: IPaginationMeta;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: PageSizeOption) => void;
  pageSizeOptions?: readonly number[];
}

export function PaginationTable({
  meta,
  onPageChange,
  onLimitChange,
  pageSizeOptions = PAGE_SIZE_OPTIONS,
}: PaginationTableProps) {
  const { page, limit, total, totalPages, hasNextPage, hasPrevPage } = meta;

  const startItem = total === 0 ? 0 : (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, total);

  const pageNumbers = getPageNumbers(page, totalPages);

  const handleLimitChange = (value: string) => {
    const newLimit = Number(value) as PageSizeOption;
    // Reset to page 1 when limit changes — avoids out-of-bounds page
    onPageChange(1);
    onLimitChange(newLimit);
  };

  return (
    <div className="mt-3 flex flex-col gap-3 border-t pt-3 sm:flex-row sm:items-center sm:justify-between">
      {/* Left: rows info + rows-per-page selector */}
      <div className="flex flex-wrap items-center gap-3">
        <RowsPerPageSelect
          limit={limit}
          options={pageSizeOptions}
          onChange={handleLimitChange}
        />

        <p className="text-sm text-muted-foreground">
          {total === 0 ? (
            "Không có bản ghi nào"
          ) : (
            <>
              Hiển thị{" "}
              <span className="font-medium text-foreground">{startItem}</span>–
              <span className="font-medium text-foreground">{endItem}</span>{" "}
              trên tổng{" "}
              <span className="font-medium text-foreground">{total}</span> bản
              ghi
            </>
          )}
        </p>
      </div>

      {/* Right: pagination controls */}
      {totalPages > 1 && (
        <Pagination className="mx-0 w-auto justify-start sm:justify-end">
          <PaginationContent className="gap-1">
            {/* First page */}
            <PaginationItem>
              <PaginationLink
                href="#"
                aria-label="Trang đầu"
                size="icon"
                onClick={(e) => {
                  e.preventDefault();
                  if (hasPrevPage) onPageChange(1);
                }}
                aria-disabled={!hasPrevPage}
                className={
                  !hasPrevPage
                    ? "pointer-events-none opacity-40"
                    : "cursor-pointer"
                }
              >
                <ChevronsLeftIcon className="size-4" />
              </PaginationLink>
            </PaginationItem>

            {/* Previous page */}
            <PaginationItem>
              <PaginationLink
                href="#"
                aria-label="Trang trước"
                size="icon"
                onClick={(e) => {
                  e.preventDefault();
                  if (hasPrevPage) onPageChange(page - 1);
                }}
                aria-disabled={!hasPrevPage}
                className={
                  !hasPrevPage
                    ? "pointer-events-none opacity-40"
                    : "cursor-pointer"
                }
              >
                <ChevronLeftIcon className="size-4" />
                <span className="sr-only">Trang trước</span>
              </PaginationLink>
            </PaginationItem>

            {/* Page numbers */}
            {pageNumbers.map((p, i) =>
              p === "..." ? (
                <PaginationItem key={`ellipsis-${i}`}>
                  <PaginationEllipsis />
                </PaginationItem>
              ) : (
                <PaginationItem key={p}>
                  <PaginationLink
                    href="#"
                    isActive={p === page}
                    onClick={(e) => {
                      e.preventDefault();
                      if (p !== page) onPageChange(p as number);
                    }}
                    className="h-9 min-w-9 cursor-pointer px-3"
                    aria-current={p === page ? "page" : undefined}
                  >
                    {p}
                  </PaginationLink>
                </PaginationItem>
              ),
            )}

            {/* Next page */}
            <PaginationItem>
              <PaginationLink
                href="#"
                aria-label="Trang sau"
                size="icon"
                onClick={(e) => {
                  e.preventDefault();
                  if (hasNextPage) onPageChange(page + 1);
                }}
                aria-disabled={!hasNextPage}
                className={
                  !hasNextPage
                    ? "pointer-events-none opacity-40"
                    : "cursor-pointer"
                }
              >
                <ChevronRightIcon className="size-4" />
                <span className="sr-only">Trang sau</span>
              </PaginationLink>
            </PaginationItem>

            {/* Last page */}
            <PaginationItem>
              <PaginationLink
                href="#"
                aria-label="Trang cuối"
                size="icon"
                onClick={(e) => {
                  e.preventDefault();
                  if (hasNextPage) onPageChange(totalPages);
                }}
                aria-disabled={!hasNextPage}
                className={
                  !hasNextPage
                    ? "pointer-events-none opacity-40"
                    : "cursor-pointer"
                }
              >
                <ChevronsRightIcon className="size-4" />
              </PaginationLink>
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
    </div>
  );
}

// ─── Sub-component: Rows per page selector ────────────────────────────────────

function RowsPerPageSelect({
  limit,
  options,
  onChange,
}: {
  limit: number;
  options: readonly number[];
  onChange: (value: string) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-muted-foreground">Hiển thị</span>
      <Select value={String(limit)} onValueChange={onChange}>
        <SelectTrigger className="h-8 w-[70px] text-sm">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((size) => (
            <SelectItem key={size} value={String(size)} className="text-sm">
              {size}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <span className="text-sm text-muted-foreground">dòng</span>
    </div>
  );
}

// ─── Helper: compute visible page numbers ─────────────────────────────────────

function getPageNumbers(page: number, totalPages: number): (number | "...")[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  if (page <= 4) {
    return [1, 2, 3, 4, 5, "...", totalPages];
  }
  if (page >= totalPages - 3) {
    return [
      1,
      "...",
      totalPages - 4,
      totalPages - 3,
      totalPages - 2,
      totalPages - 1,
      totalPages,
    ];
  }
  return [1, "...", page - 1, page, page + 1, "...", totalPages];
}
