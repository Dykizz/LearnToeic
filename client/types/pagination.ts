export type SortOrder = "asc" | "desc";

export interface IPaginationQuery {
  page?: number;
  limit?: number;
  search?: string;
  sortOrder?: SortOrder;
}

export interface IPaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface IPaginatedResponse<T> {
  data: T[];
  meta: IPaginationMeta;
}
