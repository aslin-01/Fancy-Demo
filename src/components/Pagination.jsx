import React, { useState, useMemo, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react';

/**
 * Reusable pagination state hook for table views.
 */
export function usePagination(items = [], initialPageSize = 10) {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSizeState] = useState(initialPageSize);

  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

  useEffect(() => {
    setCurrentPage((prev) => (prev > totalPages ? 1 : prev));
  }, [totalItems, totalPages]);

  const setPageSize = (nextSize) => {
    const parsed = Number(nextSize);
    if (!Number.isFinite(parsed) || parsed <= 0) return;
    setPageSizeState(parsed);
    setCurrentPage(1);
  };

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
    pageSize,
    setPageSize,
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
 * Shared external 3-part pagination bar (No. of Rows | Page Numbers | Jump to Page).
 */
export function Pagination({
  currentPage,
  totalPages,
  totalItems,
  pageSize = 10,
  onPageChange,
  onPageSizeChange,
}) {
  const [rowsInput, setRowsInput] = useState(String(pageSize));
  const [jumpValue, setJumpValue] = useState('');

  useEffect(() => {
    setRowsInput(String(pageSize));
  }, [pageSize]);

  if (!totalItems || totalItems <= 10) return null;

  const pages = getPageNumbers(currentPage, totalPages);

  const commitRows = () => {
    const trimmed = rowsInput.trim();
    const parsed = Number(trimmed);
    if (trimmed && !Number.isNaN(parsed) && parsed >= 1) {
      const clamped = Math.min(Math.floor(parsed), 500);
      onPageSizeChange?.(clamped);
      setRowsInput(String(clamped));
    } else {
      setRowsInput(String(pageSize));
    }
  };

  const handleRowsSubmit = (e) => {
    e.preventDefault();
    commitRows();
  };

  const commitJump = () => {
    const trimmed = jumpValue.trim();
    if (!trimmed) return;
    const parsed = Number(trimmed);
    if (!Number.isNaN(parsed)) {
      const clamped = Math.min(Math.max(1, Math.floor(parsed)), totalPages);
      onPageChange(clamped);
    }
    setJumpValue('');
  };

  const handleJumpSubmit = (e) => {
    e.preventDefault();
    commitJump();
  };

  const navBtnClass =
    'inline-flex items-center justify-center w-8 h-8 rounded-lg border border-[#E6D5B8] bg-white text-[#4A3E2D] hover:border-[#B87D14] hover:bg-[#FAF7F2] hover:text-[#8B5E0B] transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:border-[#E6D5B8] disabled:hover:bg-white disabled:hover:text-[#4A3E2D]';

  return (
    <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-3">
      {/* Left: No. of Rows */}
      <form
        onSubmit={handleRowsSubmit}
        className="inline-flex items-center gap-2.5 rounded-xl border border-[#E6D5B8] bg-white px-3.5 py-2"
      >
        <span className="text-xs font-medium text-[#6E5D47] whitespace-nowrap">
          No. of Rows
        </span>
        <div className="relative flex items-center">
          <input
            type="number"
            min={1}
            max={500}
            value={rowsInput}
            onChange={(e) => setRowsInput(e.target.value)}
            onBlur={commitRows}
            aria-label="Number of rows per page"
            className="h-7 w-16 rounded-md border border-[#E6D5B8] bg-white pl-2.5 pr-7 text-xs font-semibold text-[#12100D] outline-none focus:border-[#B87D14] tabular-nums"
          />
          <button
            type="submit"
            className="absolute right-1.5 text-[#8B5E0B] hover:text-[#B87D14] cursor-pointer flex items-center justify-center"
            title="Apply rows per page"
            aria-label="Apply rows per page"
          >
            <Search className="w-3.5 h-3.5" />
          </button>
        </div>
      </form>

      {/* Center: Prev / Page Numbers / Next */}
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
                  : 'bg-transparent border-transparent text-[#4A3E2D] hover:bg-white hover:border-[#E6D5B8] hover:text-[#8B5E0B]'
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

      {/* Right: Jump to Page */}
      <form
        onSubmit={handleJumpSubmit}
        className="inline-flex items-center gap-2.5 rounded-xl border border-[#E6D5B8] bg-white px-3.5 py-2"
      >
        <span className="text-xs font-medium text-[#6E5D47] whitespace-nowrap">
          Jump to Page
        </span>
        <input
          type="number"
          min={1}
          max={totalPages}
          value={jumpValue}
          onChange={(e) => setJumpValue(e.target.value)}
          onBlur={commitJump}
          placeholder={`1-${totalPages}`}
          aria-label="Jump to page"
          className="h-7 w-14 rounded-md border border-[#E6D5B8] bg-white px-2 text-center text-xs font-semibold text-[#12100D] placeholder:text-[#A89D8B] outline-none focus:border-[#B87D14] tabular-nums"
        />
      </form>
    </div>
  );
}
