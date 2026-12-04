import React, { useState, useMemo, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { theme } from '../theme';

/**
 * Reusable pagination state hook for table & list views.
 */
export function usePagination(items = [], pageSize = 10) {
  const [currentPage, setCurrentPage] = useState(1);

  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

  useEffect(() => {
    setCurrentPage((prev) => (prev > totalPages ? 1 : prev));
  }, [totalItems, totalPages]);

  const safePage = Math.min(Math.max(1, currentPage), totalPages);

  const paginatedItems = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return items.slice(start, start + pageSize);
  }, [items, safePage, pageSize]);

  const startItem = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endItem = Math.min(safePage * pageSize, totalItems);

  return {
    currentPage: safePage,
    setCurrentPage,
    totalPages,
    totalItems,
    paginatedItems,
    startItem,
    endItem,
  };
}

/**
 * Builds page numbers with ellipsis for large page counts.
 */
function getPageNumbers(currentPage, totalPages) {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const pages = [1];
  if (currentPage > 3) pages.push('ellipsis-start');

  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);
  for (let i = start; i <= end; i += 1) {
    pages.push(i);
  }

  if (currentPage < totalPages - 2) pages.push('ellipsis-end');
  pages.push(totalPages);
  return pages;
}

/**
 * Shared flat Heritage Gold pagination footer bar for all table pages.
 */
export function Pagination({
  currentPage,
  totalPages,
  totalItems,
  startItem,
  endItem,
  onPageChange,
  itemLabel = 'items',
  rightMeta = null,
}) {
  if (!totalItems) return null;

  const pages = getPageNumbers(currentPage, totalPages);

  const navBtnClass =
    'inline-flex items-center justify-center h-8 w-8 rounded-lg border border-[#E6D5B8] bg-white text-[#4A3E2D] hover:border-[#B87D14] hover:bg-[#FAF7F2] hover:text-[#8B5E0B] transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:border-[#E6D5B8] disabled:hover:bg-white disabled:hover:text-[#4A3E2D]';

  return (
    <div className={`${theme.cards.footerBar} flex-wrap gap-3`}>
      <div className="flex items-center gap-3 flex-wrap">
        <p className="text-xs text-[#6E5D47] tabular-nums">
          Showing <span className="font-semibold text-[#12100D]">{startItem}–{endItem}</span> of{' '}
          <span className="font-semibold text-[#12100D]">{totalItems}</span> {itemLabel}
        </p>
        {rightMeta}
      </div>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          className={navBtnClass}
          title="Previous page"
          aria-label="Previous page"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {pages.map((page, idx) =>
          typeof page === 'string' ? (
            <span
              key={`${page}-${idx}`}
              className="px-1.5 text-xs font-medium text-[#6E5D47] select-none"
            >
              …
            </span>
          ) : (
            <button
              key={page}
              type="button"
              onClick={() => onPageChange(page)}
              className={`inline-flex items-center justify-center min-w-8 h-8 px-2 rounded-lg border text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                page === currentPage
                  ? 'bg-[#8B5E0B] border-[#8B5E0B] text-white'
                  : 'bg-white border-[#E6D5B8] text-[#4A3E2D] hover:border-[#B87D14] hover:bg-[#FAF7F2] hover:text-[#8B5E0B]'
              }`}
              aria-current={page === currentPage ? 'page' : undefined}
            >
              {page}
            </button>
          )
        )}

        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          className={navBtnClass}
          title="Next page"
          aria-label="Next page"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
