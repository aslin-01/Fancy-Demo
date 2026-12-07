import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  Loader2,
  Search,
  Star,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import { API_BASE, api } from '../services/api';
import { CustomDropdown } from '../components/CustomDropdown';
import { Pagination, usePagination } from '../components/Pagination';
import { theme } from '../theme';

const STATUS_BADGE = {
  Pending: 'text-amber-800 bg-amber-50 border border-amber-200',
  Posted: 'text-emerald-800 bg-emerald-50 border border-emerald-200',
  Rejected: 'text-rose-800 bg-rose-50 border border-rose-200',
};

const FILTER_TABS = ['All', 'Pending', 'Posted', 'Rejected'];

const BACKEND_ORIGIN = API_BASE.replace(/\/api\/?$/, '');

function resolveReviewProductImg(review) {
  const raw = review?.productImage || '';
  if (raw.startsWith('http://') || raw.startsWith('https://') || raw.startsWith('data:')) {
    return raw;
  }
  const prodId = review?.productId?._id || review?.productId;
  if (prodId) {
    return `${BACKEND_ORIGIN}/api/products/${prodId}/image`;
  }
  if (raw.startsWith('/')) {
    return `${BACKEND_ORIGIN}${raw}`;
  }
  return '';
}

function formatDateTime(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function ReviewsPage({ onNotify, onReviewsUpdated }) {
  const [reviews, setReviews] = useState([]);
  const [counts, setCounts] = useState({ all: 0, pending: 0, posted: 0, rejected: 0 });
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [viewingReview, setViewingReview] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const onNotifyRef = useRef(onNotify);
  onNotifyRef.current = onNotify;

  const loadReviews = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await api.getReviews();
      setReviews(Array.isArray(res?.data) ? res.data : []);
      if (res?.counts) {
        setCounts(res.counts);
      }
    } catch (err) {
      onNotifyRef.current?.(err?.message || 'Failed to load reviews', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const filteredReviews = useMemo(() => {
    return reviews.filter((r) => {
      if (statusFilter !== 'All' && r.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const prodName = String(r.productId?.name || r.productName || '').toLowerCase();
        const sku = String(r.productId?.sku || r.productSku || '').toLowerCase();
        const custName = String(r.customerName || '').toLowerCase();
        const custEmail = String(r.customerEmail || '').toLowerCase();
        const comment = String(r.comment || '').toLowerCase();
        const title = String(r.title || '').toLowerCase();
        return (
          prodName.includes(q) ||
          sku.includes(q) ||
          custName.includes(q) ||
          custEmail.includes(q) ||
          comment.includes(q) ||
          title.includes(q)
        );
      }
      return true;
    });
  }, [reviews, statusFilter, search]);

  const pagination = usePagination(filteredReviews, 10);

  const handleModerate = async (reviewId, nextStatus) => {
    setBusyId(reviewId);
    try {
      const res = await api.updateReviewStatus(reviewId, nextStatus);
      onNotify?.(
        res?.message ||
          (nextStatus === 'Posted'
            ? 'Review posted to storefront.'
            : 'Review rejected.'),
        nextStatus === 'Posted' ? 'success' : 'info'
      );
      await loadReviews(true);
      onReviewsUpdated?.();
      if (viewingReview?._id === reviewId) {
        setViewingReview(null);
      }
      setDeleteTarget(null);
    } catch (err) {
      onNotify?.(err?.message || 'Failed to update review status', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (reviewId) => {
    setBusyId(reviewId);
    try {
      const res = await api.deleteReview(reviewId);
      onNotify?.(res?.message || 'Review removed from customer page.', 'info');
      await loadReviews(true);
      onReviewsUpdated?.();
      if (viewingReview?._id === reviewId) {
        setViewingReview(null);
      }
      setDeleteTarget(null);
    } catch (err) {
      onNotify?.(err?.message || 'Failed to delete review', 'error');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className={theme.cards.unified}>
        {/* Single-Row Card Header */}
        <div className={theme.cards.headerRow}>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className={theme.typography.pageTitle}>Customer Reviews</h2>
              <span className={theme.badges.tagGold}>
                {counts.all} Reviews
              </span>
              {counts.pending > 0 && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                  {counts.pending} Pending
                </span>
              )}
            </div>
            <p className={theme.typography.pageSubtitle}>
              Approve customer product reviews to publish on the storefront or delete unwanted reviews.
            </p>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0">
            <div className={theme.forms.searchWrap}>
              <Search className={theme.forms.searchIcon} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search saree, customer, comment..."
                className={theme.forms.searchInput}
              />
            </div>

            <CustomDropdown
              value={statusFilter}
              onChange={(val) => setStatusFilter(val)}
              options={FILTER_TABS.map((tab) => {
                const badgeCount =
                  tab === 'All'
                    ? counts.all
                    : tab === 'Pending'
                    ? counts.pending
                    : tab === 'Posted'
                    ? counts.posted
                    : counts.rejected;
                return {
                  value: tab,
                  label: `${tab === 'All' ? 'All Statuses' : tab} (${badgeCount})`,
                };
              })}
              allowCustom={false}
              searchable={false}
              placeholder="All Statuses"
              className="w-full sm:w-auto min-w-[170px]"
              triggerClassName="!h-10 !text-xs"
            />
          </div>
        </div>

        {/* Reviews Table */}
        <div className={theme.table.wrapper}>
          <div className={theme.table.scroll}>
            <table className={theme.table.cleanTable}>
              <thead>
                <tr className={theme.table.headRow}>
                  <th className={theme.table.headCellFirst}>Product</th>
                  <th className={theme.table.headCell}>Customer</th>
                  <th className={theme.table.headCell}>Rating</th>
                  <th className={theme.table.headCell}>Review</th>
                  <th className={theme.table.headCell}>Date</th>
                  <th className={theme.table.headCell}>Status</th>
                  <th className={theme.table.headCellLast}>Actions</th>
                </tr>
              </thead>
              <tbody className={theme.table.body}>
                {loading ? (
                  <tr>
                    <td colSpan={7} className="py-14 px-5 text-center text-[#6E5D47] text-xs">
                      <div className="inline-flex items-center justify-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin text-[#B87D14]" />
                        <span>Loading customer reviews...</span>
                      </div>
                    </td>
                  </tr>
                ) : filteredReviews.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-14 px-5 text-center text-[#6E5D47] text-xs">
                      No reviews match your filter criteria.
                    </td>
                  </tr>
                ) : (
                  pagination.paginatedItems.map((rev) => {
                    const prodName = rev.productId?.name || rev.productName || 'Saree Product';
                    const prodSku = rev.productId?.sku || rev.productSku || '';
                    const imgSrc = resolveReviewProductImg(rev);
                    const isBusy = busyId === rev._id;

                    return (
                      <tr key={rev._id} className={theme.table.rowHover}>
                        {/* Product */}
                        <td className={theme.table.cellFirst}>
                          <div className="flex items-center gap-3 min-w-[180px]">
                            {imgSrc ? (
                              <img
                                src={imgSrc}
                                alt={prodName}
                                className="w-10 h-12 rounded-lg object-cover border border-[#E6D5B8] bg-[#FAF7F2] shrink-0"
                              />
                            ) : (
                              <div className="w-10 h-12 rounded-lg border border-[#E6D5B8] bg-[#FAF7F2] flex items-center justify-center shrink-0">
                                <Star className="w-4 h-4 text-[#B87D14]" />
                              </div>
                            )}
                            <div className="min-w-0">
                              <p className={`${theme.table.cellPrimary} truncate max-w-[180px]`}>
                                {prodName}
                              </p>
                              {prodSku && (
                                <p className="text-[10px] font-mono text-[#6E5D47] mt-0.5">
                                  {prodSku}
                                </p>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* Customer */}
                        <td className={`${theme.table.cell} whitespace-nowrap`}>
                          <p className={theme.table.cellPrimary}>
                            {rev.customerName || 'Customer'}
                          </p>
                          {rev.customerEmail && (
                            <p className="text-[11px] text-[#6E5D47] mt-0.5">
                              {rev.customerEmail}
                            </p>
                          )}
                        </td>

                        {/* Rating */}
                        <td className={`${theme.table.cell} whitespace-nowrap`}>
                          <div className="flex items-center gap-1.5">
                            <div className="flex items-center gap-0.5">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <Star
                                  key={i}
                                  className={`w-3.5 h-3.5 ${
                                    i < Number(rev.rating || 0)
                                      ? 'fill-[#E5A922] text-[#E5A922]'
                                      : 'text-[#E6D5B8]'
                                  }`}
                                />
                              ))}
                            </div>
                            <span className="text-xs font-semibold text-[#8B5E0B]">
                              {rev.rating}/5
                            </span>
                          </div>
                        </td>

                        {/* Review */}
                        <td className={`${theme.table.cell} max-w-[280px]`}>
                          {rev.title && (
                            <p className="text-xs font-semibold text-[#12100D] truncate">
                              {rev.title}
                            </p>
                          )}
                          <p className="text-xs text-[#4A3E2D] line-clamp-2 leading-snug">
                            {rev.comment || '—'}
                          </p>
                        </td>

                        {/* Date */}
                        <td className={`${theme.table.cell} text-xs text-[#6E5D47] whitespace-nowrap`}>
                          {formatDateTime(rev.createdAt)}
                        </td>

                        {/* Status */}
                        <td className={`${theme.table.cell} whitespace-nowrap`}>
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                              STATUS_BADGE[rev.status] || STATUS_BADGE.Pending
                            }`}
                          >
                            {rev.status}
                          </span>
                        </td>

                        {/* Actions */}
                        <td className={theme.table.cellLast}>
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setViewingReview(rev)}
                              className={theme.buttons.iconCircle}
                              title="View review details"
                              aria-label="View review details"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>

                            {rev.status === 'Posted' && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => setDeleteTarget(rev)}
                                title="Remove from customer page"
                                aria-label="Remove from customer page"
                                className={theme.buttons.iconCircleDanger}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <Pagination
          currentPage={pagination.currentPage}
          totalPages={pagination.totalPages}
          totalItems={pagination.totalItems}
          pageSize={pagination.pageSize}
          startItem={pagination.startItem}
          endItem={pagination.endItem}
          onPageChange={pagination.setCurrentPage}
          onPageSizeChange={pagination.setPageSize}
        />

      {/* Review Detail Modal (View + Accept / Reject) */}
      {viewingReview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={() => setViewingReview(null)}
        >
          <div
            className="w-full max-w-lg rounded-xl border border-[#E6D5B8] bg-white overflow-hidden shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-5 py-4 border-b border-[#E6D5B8]/80 bg-[#FAF7F2] flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                {resolveReviewProductImg(viewingReview) ? (
                  <img
                    src={resolveReviewProductImg(viewingReview)}
                    alt={viewingReview.productId?.name || viewingReview.productName || 'Product'}
                    className="w-10 h-12 rounded-lg object-cover border border-[#E6D5B8] bg-white shrink-0"
                  />
                ) : (
                  <div className="w-10 h-12 rounded-lg border border-[#E6D5B8] bg-white flex items-center justify-center shrink-0">
                    <Star className="w-4 h-4 text-[#B87D14]" />
                  </div>
                )}
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-display text-base font-semibold text-[#12100D] truncate">
                      {viewingReview.productId?.name || viewingReview.productName || 'Saree Product'}
                    </h3>
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold shrink-0 ${
                        STATUS_BADGE[viewingReview.status] || STATUS_BADGE.Pending
                      }`}
                    >
                      {viewingReview.status}
                    </span>
                  </div>
                  <p className="text-xs text-[#6E5D47] truncate">
                    {viewingReview.productId?.sku || viewingReview.productSku
                      ? `SKU: ${viewingReview.productId?.sku || viewingReview.productSku} • `
                      : ''}
                    {formatDateTime(viewingReview.createdAt)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setViewingReview(null)}
                className={theme.buttons.iconCircle}
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-5 space-y-4">
              {/* Customer & Rating Grid */}
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-lg border border-[#E6D5B8] bg-[#FAF7F2]/60 p-3 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#6E5D47]">
                    Customer
                  </span>
                  <p className="font-semibold text-[#12100D] truncate">
                    {viewingReview.customerName || 'Customer'}
                  </p>
                  {viewingReview.customerEmail && (
                    <p className="text-[11px] text-[#8B5E0B] truncate">
                      {viewingReview.customerEmail}
                    </p>
                  )}
                </div>

                <div className="rounded-lg border border-[#E6D5B8] bg-[#FAF7F2]/60 p-3 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#6E5D47]">
                    Rating
                  </span>
                  <div className="flex items-center gap-1 pt-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${
                          i < Number(viewingReview.rating || 0)
                            ? 'fill-[#E5A922] text-[#E5A922]'
                            : 'text-[#E6D5B8]'
                        }`}
                      />
                    ))}
                    <span className="text-xs font-bold text-[#8B5E0B] ml-1">
                      {viewingReview.rating}/5
                    </span>
                  </div>
                </div>
              </div>

              {/* Review Message */}
              <div className="rounded-lg border border-[#E6D5B8] bg-[#FAF7F2]/60 p-3.5 space-y-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#6E5D47]">
                  Customer Review
                </span>
                {viewingReview.title && (
                  <p className="text-xs font-bold text-[#12100D]">
                    {viewingReview.title}
                  </p>
                )}
                <p className="text-xs text-[#4A3E2D] leading-relaxed">
                  &ldquo;{viewingReview.comment || 'No comment provided.'}&rdquo;
                </p>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="px-5 py-3.5 border-t border-[#E6D5B8]/80 bg-[#FAF7F2]/60 flex items-center justify-between gap-3">
              <div>
                {viewingReview.status === 'Posted' && (
                  <button
                    type="button"
                    disabled={busyId === viewingReview._id}
                    onClick={() => setDeleteTarget(viewingReview)}
                    className={theme.buttons.iconCircleDanger}
                    title="Remove from customer page"
                    aria-label="Remove from customer page"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                {viewingReview.status !== 'Rejected' && viewingReview.status !== 'Posted' && (
                  <button
                    type="button"
                    disabled={busyId === viewingReview._id}
                    onClick={() => handleModerate(viewingReview._id, 'Rejected')}
                    className={theme.buttons.dangerSoft}
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Reject</span>
                  </button>
                )}

                {viewingReview.status !== 'Posted' && (
                  <button
                    type="button"
                    disabled={busyId === viewingReview._id}
                    onClick={() => handleModerate(viewingReview._id, 'Posted')}
                    className={theme.buttons.solidGold}
                  >
                    {busyId === viewingReview._id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    )}
                    <span>Accept & Post</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setViewingReview(null)}
                  className={theme.buttons.neutral}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            className="w-full max-w-md rounded-xl border border-[#E6D5B8] bg-white overflow-hidden shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-[#E6D5B8]/80 bg-[#FAF7F2] flex items-center justify-between gap-3">
              <h3 className="font-display text-base font-semibold text-[#12100D]">
                Remove Review?
              </h3>
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className={theme.buttons.iconCircle}
                aria-label="Close confirmation"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-3">
              <p className="text-xs text-[#4A3E2D] leading-relaxed">
                Are you sure you want to remove this review from the customer storefront page? It will remain saved in the Admin Reviews table.
              </p>
              <div className="rounded-lg border border-[#E6D5B8] bg-[#FAF7F2]/60 p-3 space-y-1 text-xs">
                <p className="font-semibold text-[#12100D]">
                  {deleteTarget.productId?.name || deleteTarget.productName || 'Saree Product'}
                </p>
                <p className="text-[#6E5D47]">
                  By {deleteTarget.customerName || 'Customer'} ({deleteTarget.rating}/5 ★)
                </p>
              </div>
            </div>

            <div className="px-5 py-3.5 border-t border-[#E6D5B8]/80 bg-[#FAF7F2]/60 flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={busyId === deleteTarget._id}
                onClick={() => setDeleteTarget(null)}
                className={theme.buttons.neutral}
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busyId === deleteTarget._id}
                onClick={() => handleDelete(deleteTarget._id)}
                className={theme.buttons.dangerSoft}
              >
                {busyId === deleteTarget._id ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Trash2 className="w-3.5 h-3.5" />
                )}
                <span>{busyId === deleteTarget._id ? 'Removing...' : 'Yes, Remove'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ReviewsPage;
