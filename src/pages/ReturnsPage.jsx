import React, { useState, useEffect, useCallback } from 'react';
import {
  ArrowLeftRight,
  BellRing,
  Check,
  Copy,
  Search,
  Eye,
  X,
  CheckCircle,
  XCircle,
  RefreshCw,
  PackageCheck,
  PackageSearch,
  Clock,
  Loader2,
  ShieldCheck,
  Truck,
  ArrowLeft,
} from 'lucide-react';
import { theme } from '../theme';
import { api } from '../services/api';
import { CustomDropdown } from '../components/CustomDropdown';
import { CalendarPicker } from '../components/CalendarPicker';
import { Pagination, usePagination } from '../components/Pagination';

// ─── Status Config (Full Multi-Stage Exchange Workflow) ───────────────────────
const STATUS_CONFIG = {
  'Pending Review': {
    classes: 'text-amber-800 bg-amber-50 border border-amber-200',
    icon: Clock,
  },
  Approved: {
    classes: 'text-sky-800 bg-sky-50 border border-sky-200',
    icon: CheckCircle,
  },
  'Approved for Return': {
    classes: 'text-sky-800 bg-sky-50 border border-sky-200',
    icon: Truck,
  },
  'Product Received': {
    classes: 'text-violet-800 bg-violet-50 border border-violet-200',
    icon: PackageCheck,
  },
  'Selection Unlocked': {
    classes: 'text-[#8B5E0B] bg-[#FAF7F2] border border-[#B87D14]',
    icon: BellRing,
  },
  'Replacement Ordered': {
    classes: 'text-indigo-800 bg-indigo-50 border border-indigo-200',
    icon: ShieldCheck,
  },
  Exchanged: {
    classes: 'text-emerald-800 bg-emerald-50 border border-emerald-200',
    icon: RefreshCw,
  },
  Rejected: {
    classes: 'text-rose-800 bg-rose-50 border border-rose-200',
    icon: XCircle,
  },
  'Inspection Rejected': {
    classes: 'text-rose-800 bg-rose-50 border border-rose-200',
    icon: XCircle,
  },
};

const ALL_STATUSES = [
  'All',
  'Pending Review',
  'Approved for Return',
  'Product Received',
  'Selection Unlocked',
  'Replacement Ordered',
  'Exchanged',
  'Rejected',
  'Inspection Rejected',
];

function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function formatAmount(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount || 0);
}

function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG['Pending Review'];
  const Icon = cfg.icon;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wide whitespace-nowrap ${cfg.classes}`}
    >
      <Icon className="w-3 h-3" />
      {status}
    </span>
  );
}

// ─── Detail & Inspection Inner Page ───────────────────────────────────────────
function ExchangeDetailPage({ request, onBack, onUpdateStatus }) {
  const [updating, setUpdating] = useState(false);
  const [notes, setNotes] = useState(request?.adminNotes || '');
  const [trackingNo, setTrackingNo] = useState(request?.replacementTrackingNumber || '');
  const [copiedId, setCopiedId] = useState(false);

  useEffect(() => {
    setNotes(request?.adminNotes || '');
    setTrackingNo(request?.replacementTrackingNumber || '');
  }, [request]);

  if (!request) return null;

  const handleAction = async (status, extra = {}) => {
    setUpdating(true);
    await onUpdateStatus(request._id, status, notes.trim(), extra);
    setUpdating(false);
    onBack();
  };

  const st = request.status;
  const isPending = st === 'Pending Review';
  const isReturning = st === 'Approved for Return' || st === 'Approved';
  const isInspecting = st === 'Product Received';
  const isUnlocked = st === 'Selection Unlocked';
  const isReplacementOrdered = st === 'Replacement Ordered';

  return (
    <div className="space-y-6">
      <div className={theme.cards.unifiedClipped}>
        {/* Page Header */}
        <div className={theme.cards.detailHeaderGrid}>
          <div className="min-w-0 md:justify-self-start">
            <h1 className={theme.typography.detailTitle}>
              {request.requestNumber}
            </h1>
          </div>

          <div className="md:justify-self-center">
            <StatusBadge status={st} />
          </div>

          <div className="flex items-center gap-2.5 shrink-0 md:justify-self-end">
            <button
              type="button"
              onClick={onBack}
              className={theme.buttons.neutral}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Exchanges</span>
            </button>
          </div>
        </div>

        {/* Page Body */}
        <div className="p-6 space-y-5 bg-white">
          {request.exchangeId && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E6D5B8] bg-[#FAF7F2] px-4 py-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#8B5E0B]">
                  Exchange Product ID
                </p>
                <p className="text-sm font-bold text-[#12100D] tracking-wide mt-0.5">
                  {request.exchangeId}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(request.exchangeId);
                  setCopiedId(true);
                  setTimeout(() => setCopiedId(false), 1800);
                }}
                className="inline-flex items-center gap-1.5 h-8 rounded-lg border border-[#B87D14] bg-white px-3 text-xs font-semibold text-[#8B5E0B] hover:bg-[#B87D14] hover:text-white transition-colors cursor-pointer"
              >
                {copiedId ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedId ? 'Copied' : 'Copy ID'}</span>
              </button>
            </div>
          )}

          {/* Customer & Order Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl border border-[#E6D5B8] bg-[#FAF7F2]/60 p-4 space-y-1.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#6E5D47]">
                Customer Info
              </p>
              <p className="text-sm font-semibold text-[#12100D] pt-0.5">
                {request.customerName}
              </p>
              <p className="text-xs text-[#6E5D47] break-all">{request.customerEmail}</p>
              <p className="text-xs text-[#6E5D47] tabular-nums">{request.customerPhone}</p>
              {(request.shippingCity || request.shippingState) && (
                <p className="text-xs text-[#6E5D47]">
                  {[request.shippingCity, request.shippingState].filter(Boolean).join(', ')}
                </p>
              )}
            </div>

            <div className="rounded-xl border border-[#E6D5B8] bg-[#FAF7F2]/60 p-4 space-y-1.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#6E5D47]">
                Returned Product
              </p>
              <p className="text-xs font-semibold text-[#8B5E0B] pt-0.5">
                Order: {request.orderNumber}
              </p>
              <p className="text-xs font-medium text-[#12100D]">
                {request.productName} (Qty: {request.qty || 1})
              </p>
              {Array.isArray(request.selectedItems) && request.selectedItems.length > 1 && (
                <ul className="space-y-0.5 pl-3 text-[11px] text-[#6E5D47] list-disc">
                  {request.selectedItems.map((it, idx) => (
                    <li key={idx}>
                      {it.productName} × {it.qty} ({formatAmount(it.lineTotal)})
                    </li>
                  ))}
                </ul>
              )}
              <p className="text-xs font-bold text-[#12100D] tabular-nums">
                Credit Value: <span className="text-[#8B5E0B]">{formatAmount(request.originalAmount)}</span>
              </p>
              <p className="text-[11px] text-[#6E5D47]">
                Requested: {formatDate(request.requestedAt || request.createdAt)}
              </p>
            </div>
          </div>

          {/* Reason, Details & Proof Photo */}
          <div className="rounded-xl border border-[#E6D5B8] bg-white p-4 space-y-2">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#6E5D47]">
              Customer Reason &amp; Issue Details
            </p>
            <p className="text-sm font-semibold text-[#12100D]">{request.reason}</p>
            {request.description && (
              <p className="text-xs text-[#6E5D47] leading-relaxed">{request.description}</p>
            )}
            {request.proofImage && (
              <div className="pt-2">
                <p className="text-[11px] text-[#6E5D47] mb-1.5">Attached Proof Photo:</p>
                <img
                  src={request.proofImage}
                  alt="Customer proof"
                  className="h-28 w-28 rounded-xl border border-[#E6D5B8] object-cover"
                />
              </div>
            )}
          </div>

          {/* Customer Replacement Selection Details (once selected) */}
          {request.replacementProductName && (
            <div className="rounded-xl border border-[#E6D5B8] border-l-4 border-l-[#B87D14] bg-[#FAF7F2]/50 p-4 space-y-2">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#6E5D47]">
                Customer Selected Replacement &amp; Balance Payment
              </p>
              <p className="text-sm font-semibold text-[#12100D]">
                {request.replacementProductName} — {formatAmount(request.replacementAmount)}
              </p>
              <div className="flex flex-wrap gap-4 text-xs text-[#6E5D47]">
                <span>
                  Extra Balance Paid:{' '}
                  <strong className="text-[#8B5E0B] tabular-nums">
                    {formatAmount(request.extraAmountPaid || 0)}
                  </strong>
                </span>
                <span>
                  Payment: <strong className="text-[#12100D]">{request.extraPaymentStatus || 'Not Required'}</strong>
                  {request.extraPaymentMethod ? ` (${request.extraPaymentMethod.toUpperCase()})` : ''}
                </span>
                {request.replacementOrderNumber && (
                  <span>
                    Replacement Order: <strong className="text-[#12100D]">{request.replacementOrderNumber}</strong>
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Waiting Banner for Selection Unlocked */}
          {isUnlocked && (
            <div className="flex items-start gap-2.5 rounded-xl border border-[#E6D5B8] bg-[#FAF7F2] p-3.5 text-xs text-[#8B5E0B]">
              <BellRing className="w-4 h-4 shrink-0 mt-0.5" />
              <p>
                <strong>Alert Sent to Customer ({request.exchangeId || 'ID Generated'}):</strong> Waiting for customer to add product(s) worth{' '}
                <strong>{formatAmount(request.originalAmount)}</strong> or above to Cart and redeem Exchange ID at Checkout.
              </p>
            </div>
          )}

          {/* Admin / Inspection Notes Input */}
          {(isPending || isReturning || isInspecting || isReplacementOrdered) && (
            <div className={`${theme.cards.detailSubcard} !bg-[#FAF7F2]/40 !space-y-3`}>
              <div>
                <label className={`${theme.typography.sectionHeadingLg} block mb-1.5`}>
                  Admin / Owner Inspection Notes
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Enter approval note, inspection result, or rejection reason..."
                  className={theme.forms.controlTextarea}
                />
              </div>

              {isReplacementOrdered && (
                <div>
                  <label className={`${theme.typography.sectionHeadingLg} block mb-1.5`}>
                    Replacement Courier Tracking Number
                  </label>
                  <input
                    type="text"
                    value={trackingNo}
                    onChange={(e) => setTrackingNo(e.target.value)}
                    placeholder="e.g. IND-EX-8849201"
                    className={theme.forms.controlInput}
                  />
                </div>
              )}
            </div>
          )}

          {request.resolvedAt && (
            <div className="flex items-center gap-2 text-xs text-[#6E5D47]">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
              Closed on {formatDate(request.resolvedAt)}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        {(isPending || isReturning || isInspecting || isReplacementOrdered) && (
          <div className={`${theme.cards.detailFooterRow} !justify-end`}>
            <div className="flex flex-wrap items-center gap-2.5">
              {isPending && (
                <>
                  <button
                    onClick={() => handleAction('Rejected')}
                    disabled={updating}
                    className={theme.buttons.dangerSoft}
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    Reject Request
                  </button>
                  <button
                    onClick={() => handleAction('Approved for Return')}
                    disabled={updating}
                    className={theme.buttons.solidGold}
                  >
                    <CheckCircle className="w-3.5 h-3.5" />
                    Accept Request (Return to Owner)
                  </button>
                </>
              )}

              {isReturning && (
                <button
                  onClick={() => handleAction('Product Received')}
                  disabled={updating}
                  className={theme.buttons.solidGold}
                >
                  <PackageCheck className="w-3.5 h-3.5" />
                  Mark Product Returned to Owner
                </button>
              )}

              {isInspecting && (
                <>
                  <button
                    onClick={() => handleAction('Inspection Rejected')}
                    disabled={updating}
                    className={theme.buttons.dangerSoft}
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    Reject After Inspection
                  </button>
                  <button
                    onClick={() => handleAction('Selection Unlocked')}
                    disabled={updating}
                    className={theme.buttons.solidGold}
                  >
                    <BellRing className="w-3.5 h-3.5" />
                    Reason Valid — Send Alert to Select Product
                  </button>
                </>
              )}

              {isReplacementOrdered && (
                <button
                  onClick={() =>
                    handleAction('Exchanged', {
                      replacementTrackingNumber: trackingNo.trim(),
                    })
                  }
                  disabled={updating}
                  className={theme.buttons.solidGold}
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Mark as Exchanged / Delivered
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export function ReturnsPage({ onNotify }) {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeStatus, setActiveStatus] = useState('All');
  const [dateFilter, setDateFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRequest, setSelectedRequest] = useState(null);

  const loadExchanges = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.getExchanges();
      if (res.success && Array.isArray(res.data)) {
        setRequests(res.data);
      } else {
        setRequests([]);
      }
    } catch {
      setRequests([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadExchanges();
  }, [loadExchanges]);

  const total = requests.length;
  const pending = requests.filter((r) => r.status === 'Pending Review').length;
  const inspecting = requests.filter((r) =>
    ['Approved for Return', 'Approved', 'Product Received'].includes(r.status)
  ).length;
  const unlockedOrOrdered = requests.filter((r) =>
    ['Selection Unlocked', 'Replacement Ordered', 'Exchanged'].includes(r.status)
  ).length;

  const filtered = requests.filter((r) => {
    const matchStatus = activeStatus === 'All' || r.status === activeStatus;
    const matchDate = (() => {
      if (!dateFilter) return true;
      const rawDate = r.requestedAt || r.createdAt;
      if (!rawDate) return false;
      const d = new Date(rawDate);
      if (Number.isNaN(d.getTime())) return true;
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      return `${yyyy}-${mm}-${dd}` === dateFilter;
    })();
    const q = searchQuery.toLowerCase();
    const matchSearch =
      !q ||
      (r.requestNumber || '').toLowerCase().includes(q) ||
      (r.exchangeId || '').toLowerCase().includes(q) ||
      (r.customerName || '').toLowerCase().includes(q) ||
      (r.orderNumber || '').toLowerCase().includes(q) ||
      (r.productName || '').toLowerCase().includes(q) ||
      (r.replacementProductName || '').toLowerCase().includes(q) ||
      (r.reason || '').toLowerCase().includes(q);
    return matchStatus && matchDate && matchSearch;
  });

  const {
    currentPage,
    setCurrentPage,
    totalPages,
    paginatedItems: paginatedRequests,
    startItem,
    endItem,
  } = usePagination(filtered, 10);

  const handleUpdateStatus = async (id, status, adminNotes = '', extraFields = {}) => {
    setRequests((prev) =>
      prev.map((r) =>
        r._id === id || r.requestNumber === id
          ? {
            ...r,
            status,
            adminNotes,
            ...extraFields,
            resolvedAt: ['Exchanged', 'Rejected', 'Inspection Rejected'].includes(status)
              ? new Date().toISOString()
              : r.resolvedAt,
          }
          : r
      )
    );

    try {
      const res = await api.updateExchangeStatus(id, status, adminNotes, extraFields);
      if (res?.success && res?.data) {
        setRequests((prev) =>
          prev.map((r) => (r._id === id ? res.data : r))
        );
        if (onNotify) {
          const genIdMsg =
            status === 'Selection Unlocked' && res.data.exchangeId
              ? ` Exchange Product ID: ${res.data.exchangeId}`
              : '';
          onNotify(`Exchange request updated to "${status}".${genIdMsg}`, 'success');
          return;
        }
      }
    } catch (err) {
      console.warn('Status update API error:', err);
    }

    if (onNotify) {
      onNotify(`Exchange request updated to "${status}" successfully.`, 'success');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 className="w-6 h-6 animate-spin text-[#8B5E0B]" />
        <span className="ml-3 text-sm text-muted-foreground">Loading exchange requests…</span>
      </div>
    );
  }

  if (selectedRequest) {
    const activeRequest = requests.find((r) => r._id === selectedRequest._id) || selectedRequest;
    return (
      <ExchangeDetailPage
        request={activeRequest}
        onBack={() => setSelectedRequest(null)}
        onUpdateStatus={handleUpdateStatus}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className={theme.cards.unified}>
        {/* Single-Row Header */}
        <div className={theme.cards.headerRow}>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className={`${theme.typography.pageTitle} mr-0.5`}>
                Exchange Requests
              </h1>
              <span className={theme.badges.pill}>
                <PackageSearch className="w-3 h-3 text-[#8B5E0B]" />
                {total} Total
              </span>
              {pending > 0 && (
                <span className={theme.badges.pillAmber}>
                  <Clock className="w-3 h-3 text-amber-600" />
                  {pending} Pending
                </span>
              )}
              {inspecting > 0 && (
                <span className={theme.badges.pillViolet}>
                  <PackageCheck className="w-3 h-3 text-violet-600" />
                  {inspecting} Inspection
                </span>
              )}
              <span className={theme.badges.pillEmerald}>
                <RefreshCw className="w-3 h-3 text-emerald-600" />
                {unlockedOrOrdered} Exchanged
              </span>
            </div>
            <p className={theme.typography.pageSubtitle}>
              Accept or reject 5-day exchange requests, inspect returned products, and alert customers to choose a replacement.
            </p>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0">
            <div className={theme.forms.searchWrap}>
              <Search className={theme.forms.searchIcon} />
              <input
                type="text"
                placeholder="Search name, order, product..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={theme.forms.searchInput}
              />
            </div>

            <CalendarPicker
              value={dateFilter}
              onChange={(val) => setDateFilter(val)}
              placeholder="dd/mm/yyyy"
              className="w-full sm:w-auto min-w-[180px]"
            />

            <CustomDropdown
              value={activeStatus}
              onChange={(val) => setActiveStatus(val)}
              options={ALL_STATUSES.map((s) => ({
                value: s,
                label:
                  s === 'All'
                    ? `All Statuses (${total})`
                    : `${s} (${requests.filter((r) => r.status === s).length})`,
              }))}
              allowCustom={false}
              searchable={false}
              placeholder="All Statuses"
              className="w-full sm:w-auto min-w-[180px]"
              triggerClassName="!h-10 !text-xs"
            />
          </div>
        </div>

        {/* Requests Table */}
        <div className={theme.table.wrapper}>
          <div className={theme.table.scroll}>
            <table className={theme.table.cleanTable}>
              <thead>
                <tr className={theme.table.headRow}>
                  <th className={`${theme.table.headCellFirst} !pr-3.5`}>Date</th>
                  <th className={`${theme.table.headCell} !px-3.5`}>Order ID</th>
                  <th className={`${theme.table.headCell} !px-3.5`}>Request ID</th>
                  <th className={`${theme.table.headCell} !px-3.5`}>Exchange ID</th>
                  <th className={`${theme.table.headCell} !px-3.5`}>Customer</th>
                  <th className={`${theme.table.headCell} !px-3.5`}>Returned Product</th>
                  <th className={`${theme.table.headCell} !px-3.5`}>Replacement</th>
                  <th className={`${theme.table.headCell} !px-3.5`}>Reason</th>
                  <th className={`${theme.table.headCellLast} !pl-3.5`}>Actions</th>
                </tr>
              </thead>
              <tbody className={theme.table.body}>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-16 px-5 text-center text-[#6E5D47] text-xs">
                      <PackageSearch className="w-8 h-8 mx-auto mb-3 opacity-30" />
                      No exchange requests found for the selected filter.
                    </td>
                  </tr>
                ) : (
                  paginatedRequests.map((req) => (
                    <tr key={req._id} className={theme.table.rowHover}>
                      <td className={`${theme.table.cellFirst} !pr-3.5 text-xs text-[#6E5D47] whitespace-nowrap`}>
                        {formatDate(req.requestedAt || req.createdAt)}
                      </td>
                      <td className={`${theme.table.cell} !px-3.5 font-mono text-xs text-[#6E5D47] whitespace-nowrap`}>
                        {req.orderNumber}
                      </td>
                      <td className={`${theme.table.cell} !px-3.5 font-semibold tracking-wide text-xs text-[#8B5E0B] whitespace-nowrap`}>
                        {req.requestNumber}
                      </td>
                      <td className={`${theme.table.cell} !px-3.5 whitespace-nowrap`}>
                        {req.exchangeId ? (
                          <span className={`${theme.badges.tagGold} font-bold`}>
                            {req.exchangeId}
                          </span>
                        ) : (
                          <span className="text-xs text-[#6E5D47]">—</span>
                        )}
                      </td>
                      <td className={`${theme.table.cell} !px-3.5`}>
                        <p className="font-semibold text-xs text-[#12100D] leading-snug whitespace-nowrap">{req.customerName}</p>
                        <p className="text-[11px] text-[#6E5D47] truncate max-w-[160px] mt-0.5">{req.customerEmail}</p>
                      </td>
                      <td className={`${theme.table.cell} !px-3.5 max-w-[170px]`}>
                        <p className="truncate font-medium text-[#12100D] text-xs">{req.productName}</p>
                        <p className="text-[11px] text-[#8B5E0B] font-semibold tabular-nums mt-0.5">
                          {formatAmount(req.originalAmount)}
                        </p>
                      </td>
                      <td className={`${theme.table.cell} !px-3.5 max-w-[170px]`}>
                        {req.replacementProductName ? (
                          <div>
                            <p className="truncate text-xs font-medium text-[#12100D]">
                              {req.replacementProductName}
                            </p>
                            <p className="text-[11px] text-emerald-700 font-semibold tabular-nums mt-0.5">
                              Extra Paid: {formatAmount(req.extraAmountPaid || 0)}
                            </p>
                          </div>
                        ) : (
                          <span className="text-[11px] text-[#6E5D47] italic">
                            Awaiting verification / selection
                          </span>
                        )}
                      </td>
                      <td className={`${theme.table.cell} !px-3.5 whitespace-nowrap`}>
                        <span className={theme.badges.pill}>
                          {req.reason}
                        </span>
                      </td>
                      <td className={`${theme.table.cellLast} !pl-3.5`}>
                        <button
                          type="button"
                          onClick={() => setSelectedRequest(req)}
                          className={theme.buttons.iconCircle}
                          title="Inspect / View"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={filtered.length}
          startItem={startItem}
          endItem={endItem}
          onPageChange={setCurrentPage}
          itemLabel="exchange requests"
          rightMeta={
            pending > 0 ? (
              <span className="text-xs text-amber-700 font-semibold">
                • {pending} pending review
              </span>
            ) : null
          }
        />
        </div>
      </div>
    </div>
  );
}

export default ReturnsPage;
