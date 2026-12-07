import { useState, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { Pagination } from "./Pagination";

export interface DataTableColumn<T> {
  id: string;
  header: ReactNode;
  cell: (row: T) => ReactNode;
  headerClassName?: string;
  cellClassName?: string;
}

export interface ClientPaginationConfig {
  mode?: "client";
  initialPageSize?: number;
  pageSizeOptions?: readonly number[];
}

export interface ManualPaginationConfig {
  mode: "manual";
  page: number;
  pageSize: number;
  totalItems: number;
  pageSizeOptions?: readonly number[];
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
}

export type DataTablePaginationConfig = ClientPaginationConfig | ManualPaginationConfig;

export interface DataTableProps<T> {
  data: readonly T[];
  columns: readonly DataTableColumn<T>[];
  getRowId: (row: T, index: number) => string | number;
  ariaLabel: string;
  emptyMessage?: ReactNode;
  className?: string;
  pagination?: DataTablePaginationConfig;
}

const defaultPageSizeOptions = [10, 25, 50];

export function DataTable<T>({
  data,
  columns,
  getRowId,
  ariaLabel,
  emptyMessage = "No results found.",
  className = "",
  pagination,
}: DataTableProps<T>) {
  const [clientPage, setClientPage] = useState(1);
  const [clientPageSize, setClientPageSize] = useState(
    pagination?.mode === "client" ? (pagination.initialPageSize ?? 10) : 10,
  );
  const manualPagination = pagination?.mode === "manual" ? pagination : undefined;
  const pageSizeOptions = pagination?.pageSizeOptions ?? defaultPageSizeOptions;
  const pageSize = manualPagination?.pageSize ?? clientPageSize;
  const totalItems = manualPagination?.totalItems ?? data.length;
  const pageCount = Math.ceil(totalItems / pageSize);
  const page = manualPagination
    ? Math.min(Math.max(manualPagination.page, 1), Math.max(pageCount, 1))
    : Math.min(clientPage, Math.max(pageCount, 1));
  const rows = manualPagination ? data : data.slice((page - 1) * pageSize, page * pageSize);

  const handlePageSizeChange = (nextPageSize: number) => {
    if (manualPagination) {
      manualPagination.onPageSizeChange(nextPageSize);
      return;
    }

    setClientPageSize(nextPageSize);
    setClientPage(1);
  };

  return (
    <section
      aria-label={ariaLabel}
      className={cn("overflow-hidden rounded-md border border-border bg-card", className)}
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[36rem] border-collapse text-left text-xs">
          <thead className="bg-muted/70 text-[10px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
            <tr>
              {columns.map((column) => (
                <th
                  className={cn("whitespace-nowrap px-3 py-3", column.headerClassName)}
                  key={column.id}
                  scope="col"
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.length > 0 ? (
              rows.map((row, index) => (
                <tr className="transition-colors hover:bg-accent/50" key={getRowId(row, index)}>
                  {columns.map((column) => (
                    <td
                      className={cn(
                        "px-3 py-3 align-middle text-foreground-secondary",
                        column.cellClassName,
                      )}
                      key={column.id}
                    >
                      {column.cell(row)}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td
                  className="px-3 py-10 text-center text-sm text-muted-foreground"
                  colSpan={Math.max(columns.length, 1)}
                >
                  {emptyMessage}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Pagination
        onPageChange={manualPagination ? manualPagination.onPageChange : setClientPage}
        onPageSizeChange={handlePageSizeChange}
        page={page}
        pageSize={pageSize}
        pageSizeOptions={pageSizeOptions}
        totalItems={totalItems}
      />
    </section>
  );
}
