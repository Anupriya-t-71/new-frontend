import type { ChangeEvent } from "react";
import { cn } from "../lib/cn";

export interface PaginationProps {
  page: number;
  pageSize: number;
  totalItems: number;
  pageSizeOptions?: readonly number[];
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
  className?: string;
}

function getVisiblePages(page: number, pageCount: number) {
  if (pageCount <= 5) {
    return Array.from({ length: pageCount }, (_, index) => index + 1);
  }

  if (page <= 3) {
    return [1, 2, 3, 4, "end"] as const;
  }

  if (page >= pageCount - 2) {
    return ["start", pageCount - 3, pageCount - 2, pageCount - 1, pageCount] as const;
  }

  return ["start", page - 1, page, page + 1, "end"] as const;
}

export function Pagination({
  page,
  pageSize,
  totalItems,
  pageSizeOptions = [10, 25, 50],
  onPageChange,
  onPageSizeChange,
  className = "",
}: PaginationProps) {
  const pageCount = Math.ceil(totalItems / pageSize);
  const currentPage = Math.min(Math.max(page, 1), Math.max(pageCount, 1));
  const firstItem = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const lastItem = Math.min(currentPage * pageSize, totalItems);
  const visiblePages = getVisiblePages(currentPage, pageCount);

  const handlePageSizeChange = (event: ChangeEvent<HTMLSelectElement>) => {
    onPageSizeChange(Number(event.currentTarget.value));
  };

  return (
    <nav
      aria-label="Table pagination"
      className={cn(
        "flex flex-col gap-3 border-t border-border px-3 py-3 sm:flex-row sm:items-center sm:justify-between",
        className,
      )}
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
        <span aria-live="polite">
          Showing{" "}
          <span className="font-medium text-foreground">
            {firstItem}–{lastItem}
          </span>{" "}
          of <span className="font-medium text-foreground">{totalItems}</span>
        </span>
        <label className="flex items-center gap-2">
          Rows per page
          <select
            aria-label="Rows per page"
            className="h-8 rounded border border-border bg-card px-2 text-xs text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
            onChange={handlePageSizeChange}
            value={pageSize}
          >
            {pageSizeOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex items-center gap-1" aria-label="Pagination pages">
        <button
          aria-label="Go to previous page"
          className="inline-flex h-8 items-center rounded border border-border bg-card px-2.5 text-xs font-medium text-foreground-secondary transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
          type="button"
        >
          Previous
        </button>

        {visiblePages.map((value) => {
          if (typeof value === "string") {
            return (
              <span
                aria-hidden="true"
                className="inline-flex size-8 items-center justify-center text-xs text-muted-foreground"
                key={value}
              >
                …
              </span>
            );
          }

          return (
            <button
              aria-current={value === currentPage ? "page" : undefined}
              aria-label={`Go to page ${value}`}
              className={cn(
                "inline-flex size-8 items-center justify-center rounded border text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
                value === currentPage
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-foreground-secondary hover:bg-accent",
              )}
              key={value}
              onClick={() => onPageChange(value)}
              type="button"
            >
              {value}
            </button>
          );
        })}

        <button
          aria-label="Go to next page"
          className="inline-flex h-8 items-center rounded border border-border bg-card px-2.5 text-xs font-medium text-foreground-secondary transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
          disabled={pageCount === 0 || currentPage >= pageCount}
          onClick={() => onPageChange(currentPage + 1)}
          type="button"
        >
          Next
        </button>
      </div>
    </nav>
  );
}
