import { useState } from "react";
import { type ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { IPaginationMeta } from "@/types/pagination";
import { formatDate } from "@/lib/utils";
import { DataTable, SortState } from "@/components/common/DataTable";
import Link from "next/link";
import { Edit, Eye, Loader2, Trash } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  IVocabularySet,
  VocabularySetSource,
  VocabularySetVisibility,
} from "@/types/vocabularies";

const SOURCE_CONFIG: Record<
  VocabularySetSource,
  { label: string; className: string }
> = {
  [VocabularySetSource.SYSTEM]: {
    label: "Hệ thống",
    className: "bg-success/10 text-success",
  },
  [VocabularySetSource.USER]: {
    label: "Người dùng",
    className: "bg-primary/10 text-primary",
  },
};

const VISIBILITY_CONFIG: Record<
  VocabularySetVisibility,
  { label: string; variant: "outline" | "default" }
> = {
  [VocabularySetVisibility.PUBLIC]: {
    label: "Công khai",
    variant: "default",
  },
  [VocabularySetVisibility.PRIVATE]: {
    label: "Riêng tư",
    variant: "outline",
  },
};

interface VocabularySetActionsProps {
  vocabularySet: IVocabularySet;
  onDelete: (id: number) => void;
  deletingId?: number | null;
  isDeleting?: boolean;
}

function VocabularySetActions({
  vocabularySet,
  onDelete,
  deletingId,
  isDeleting,
}: VocabularySetActionsProps) {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const isDeletingCurrentRow = isDeleting && deletingId === vocabularySet.id;

  return (
    <>
      <div className="flex gap-2">
        <Button asChild className="bg-success!" variant="outline" size="icon">
          <Link href={`/vocabulary-sets/${vocabularySet.id}`}>
            <Eye className="size-4" />
          </Link>
        </Button>

        <Button asChild size="icon">
          <Link href={`/vocabulary-sets/${vocabularySet.id}/edit`}>
            <Edit className="size-4" />
          </Link>
        </Button>

        <Button
          variant="destructive"
          size="icon"
          onClick={() => setShowDeleteDialog(true)}
          disabled={Boolean(isDeleting)}
        >
          <Trash className="size-4" />
        </Button>
      </div>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xóa bộ từ vựng?</AlertDialogTitle>
            <AlertDialogDescription>
              Bộ từ &quot;<strong>{vocabularySet.name}</strong>&quot; sẽ bị xóa
              vĩnh viễn. Hành động này không thể hoàn tác.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={Boolean(isDeleting)}>
              Hủy
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => onDelete(vocabularySet.id)}
              disabled={Boolean(isDeleting)}
              className="bg-destructive! text-destructive-foreground! hover:bg-destructive/90!"
            >
              {isDeletingCurrentRow ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" />
                  Đang xóa...
                </>
              ) : (
                "Xóa"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

const getColumns = ({
  onDelete,
  deletingId,
  isDeleting,
}: Pick<
  VocabularySetTableProps,
  "onDelete" | "deletingId" | "isDeleting"
>): ColumnDef<IVocabularySet>[] => [
  {
    id: "name",
    accessorKey: "name",
    header: "Tiêu đề",
    enableSorting: true,
    cell: ({ row }) => {
      const vocabularySet = row.original;
      return (
        <p className="font-medium text-foreground">{vocabularySet.name}</p>
      );
    },
  },
  {
    id: "description",
    header: "Mô tả",
    enableSorting: false,
    cell: ({ row }) => {
      const vocabularySet = row.original;
      return (
        <p className="text-sm text-muted-foreground">
          {vocabularySet.description || "Không có mô tả"}
        </p>
      );
    },
  },
  {
    id: "totalVocabularies",
    accessorKey: "totalVocabularies",
    header: "Số từ vựng",
    enableSorting: true,
    cell: ({ cell }) => (
      <Badge variant="secondary">{cell.getValue<number>()}</Badge>
    ),
  },
  {
    id: "source",
    header: "Nguồn",
    accessorFn: (row) => row.source,
    enableSorting: false,
    cell: ({ getValue }) => {
      const source = getValue<VocabularySetSource>();
      const config = SOURCE_CONFIG[source] ?? {
        label: "Không xác định",
        className: "bg-muted text-muted-foreground",
      };

      return <Badge className={config.className}>{config.label}</Badge>;
    },
  },
  {
    id: "visibility",
    header: "Tính công khai",
    accessorFn: (row) => row.visibility,
    enableSorting: false,
    cell: ({ getValue }) => {
      const visibility = getValue<VocabularySetVisibility>();
      const config = VISIBILITY_CONFIG[visibility] ?? {
        label: "Không xác định",
        variant: "outline" as const,
      };

      return <Badge variant={config.variant}>{config.label}</Badge>;
    },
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
      const vocabularySet = row.original;
      return (
        <VocabularySetActions
          vocabularySet={vocabularySet}
          onDelete={onDelete}
          deletingId={deletingId}
          isDeleting={isDeleting}
        />
      );
    },
  },
];

interface VocabularySetTableProps {
  vocabularySets: IVocabularySet[];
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
  onDelete: (id: number) => void;
  isDeleting?: boolean;
  deletingId?: number | null;
}

export function VocabularySetTable({
  vocabularySets,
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
  onDelete,
  isDeleting,
  deletingId,
}: VocabularySetTableProps) {
  const columns = getColumns({ onDelete, isDeleting, deletingId });

  return (
    <DataTable
      columns={columns}
      data={vocabularySets}
      isLoading={isLoading}
      isError={isError}
      error={error}
      meta={meta}
      onPageChange={onPageChange}
      onLimitChange={onLimitChange}
      sort={sort}
      onSort={onSort}
      onRetry={onRetry}
      emptyTitle="Không tìm thấy bộ từ vựng nào"
      emptyDescription="Hãy thử điều chỉnh từ khóa tìm kiếm hoặc đặt lại bộ lọc."
      emptyAction={
        <Button variant="outline" size="sm" onClick={onReset}>
          Đặt lại bộ lọc
        </Button>
      }
    />
  );
}
