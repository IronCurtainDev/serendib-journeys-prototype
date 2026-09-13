"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { getPageNumbers, getTotalPages } from "@/lib/paginate";
import { cn } from "@/lib/utils";

type ListPaginationProps = {
  page: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  className?: string;
  label?: string;
};

export function ListPagination({
  page,
  totalItems,
  pageSize,
  onPageChange,
  className,
  label = "results",
}: ListPaginationProps) {
  const totalPages = getTotalPages(totalItems, pageSize);
  if (totalItems <= pageSize) return null;

  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize + 1;
  const end = Math.min(safePage * pageSize, totalItems);
  const pages = getPageNumbers(safePage, totalPages);

  return (
    <nav
      className={cn("list-pagination", className)}
      role="navigation"
      aria-label="Pagination"
    >
      <p className="list-pagination-meta">
        Showing <b>{start}</b>–<b>{end}</b> of <b>{totalItems}</b> {label}
      </p>
      <div className="list-pagination-controls">
        <button
          type="button"
          className="list-pagination-btn"
          disabled={safePage <= 1}
          onClick={() => onPageChange(safePage - 1)}
          aria-label="Previous page"
        >
          <ChevronLeft size={16} strokeWidth={1.75} />
          <span>Prev</span>
        </button>
        <ul className="list-pagination-pages">
          {pages.map((n, i) =>
            n === -1 ? (
              <li key={`e-${i}`} className="list-pagination-ellipsis" aria-hidden>
                …
              </li>
            ) : (
              <li key={n}>
                <button
                  type="button"
                  className={cn("list-pagination-page", n === safePage && "active")}
                  onClick={() => onPageChange(n)}
                  aria-label={`Page ${n}`}
                  aria-current={n === safePage ? "page" : undefined}
                >
                  {n}
                </button>
              </li>
            )
          )}
        </ul>
        <button
          type="button"
          className="list-pagination-btn"
          disabled={safePage >= totalPages}
          onClick={() => onPageChange(safePage + 1)}
          aria-label="Next page"
        >
          <span>Next</span>
          <ChevronRight size={16} strokeWidth={1.75} />
        </button>
      </div>
    </nav>
  );
}
