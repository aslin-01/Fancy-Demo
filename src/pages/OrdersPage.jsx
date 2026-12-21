import React, { useState } from 'react';
import {
  Search,
  X,
  Printer,
  ShoppingBag,
  Clock,
  Eye,
  User,
  MapPin,
  Truck,
  Package,
  ArrowLeft,
} from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import { CustomDropdown } from '../components/CustomDropdown';
import { CalendarPicker } from '../components/CalendarPicker';
import { Pagination, usePagination } from '../components/Pagination';
import { api } from '../services/api';
import { theme } from '../theme';

export const OrdersPage = ({ orders, onOrderUpdated, onNotify }) => {
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);

  const statuses = ['All', 'Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

  const filteredOrders = (orders || []).filter((o) => {
    const matchesStatus = statusFilter === 'All' || o.orderStatus === statusFilter;
    const matchesDate = (() => {
      if (!dateFilter) return true;
      const d = o.createdAt ? new Date(o.createdAt) : new Date();
      if (Number.isNaN(d.getTime())) return true;
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      return `${yyyy}-${mm}-${dd}` === dateFilter;
    })();
    const matchesSearch =
      o.orderNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.customerEmail?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.customerPhone?.includes(searchTerm);
    return matchesStatus && matchesDate && matchesSearch;
  });

  const {
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    totalPages,
    paginatedItems: paginatedOrders,
  } = usePagination(filteredOrders, 10);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await api.updateOrderStatus(orderId, { orderStatus: newStatus });
      onOrderUpdated();
      onNotify(`Order status changed to ${newStatus}`);
      if (selectedOrder && selectedOrder._id === orderId) {
        setSelectedOrder((prev) => ({ ...prev, orderStatus: newStatus }));
      }
    } catch (err) {
      onNotify(err.message || 'Error updating order status', 'error');
    }
  };

  const handleTrackingSave = async (orderId, trackingNumber) => {
    try {
      await api.updateOrderStatus(orderId, { trackingNumber });
      onOrderUpdated();
      onNotify('Courier tracking number updated');
      if (selectedOrder && selectedOrder._id === orderId) {
        setSelectedOrder((prev) => ({ ...prev, trackingNumber }));
      }
    } catch (err) {
      onNotify(err.message || 'Error updating tracking number', 'error');
    }
  };

  const pendingCount = orders.filter((o) => o.orderStatus === 'Pending').length;

  if (selectedOrder) {
    const activeOrder = orders.find((o) => o._id === selectedOrder._id) || selectedOrder;
    return (
      <OrderDetailPage
        order={activeOrder}
        onBack={() => setSelectedOrder(null)}
        onStatusChange={handleStatusChange}
        onTrackingSave={handleTrackingSave}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className={theme.cards.unified}>
        {/* Single-Row Header */}
        <div className={theme.cards.headerRow}>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className={theme.typography.pageTitle}>
                Customer Orders
              </h1>
              <span className={theme.badges.pill}>
                <ShoppingBag className="w-3 h-3 text-[#8B5E0B]" />
                {orders.length} {orders.length === 1 ? 'Order' : 'Orders'}
              </span>
              {pendingCount > 0 && (
                <span className={theme.badges.pillAmber}>
                  <Clock className="w-3 h-3 text-amber-600" />
                  {pendingCount} Pending
                </span>
              )}
            </div>
            <p className={theme.typography.pageSubtitle}>
              Track customer deliveries, update fulfillment status, and generate shipping invoices.
            </p>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0">
            <div className={theme.forms.searchWrap}>
              <Search className={theme.forms.searchIcon} />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search order, customer..."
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
              value={statusFilter}
              onChange={(val) => setStatusFilter(val)}
              options={statuses.map((s) => ({
                value: s,
                label:
                  s === 'All'
                    ? `All Statuses (${orders.length})`
                    : `${s} (${orders.filter((o) => o.orderStatus === s).length})`,
              }))}
              allowCustom={false}
              searchable={false}
              placeholder="All Statuses"
              className="w-full sm:w-auto min-w-[170px]"
              triggerClassName="!h-10 !text-xs"
            />
          </div>
        </div>

        {/* Orders Table */}
        <div className={theme.table.wrapper}>
          <div className={theme.table.scroll}>
            <table className={theme.table.cleanTable}>
              <thead>
                <tr className={theme.table.headRow}>
                  <th className={theme.table.headCellFirst}>Order ID</th>
                  <th className={theme.table.headCell}>Date</th>
                  <th className={theme.table.headCell}>Customer</th>
                  <th className={theme.table.headCell}>Items</th>
                  <th className={theme.table.headCell}>Payment</th>
                  <th className={theme.table.headCell}>Total Amount</th>
                  <th className={theme.table.headCell}>Order Status</th>
                  <th className={theme.table.headCellLast}>Actions</th>
                </tr>
              </thead>
              <tbody className={theme.table.body}>
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="py-14 px-5 text-center text-[#6E5D47] text-xs">
                      No orders match your filter criteria.
                    </td>
                  </tr>
                ) : (
                  paginatedOrders.map((ord) => {
                    const statusStyle =
                      theme.badges.statusTones[ord.orderStatus] || theme.badges.statusTones.Pending;

                    return (
                      <tr key={ord._id || ord.orderNumber} className={theme.table.rowHover}>
                        <td className={`${theme.table.cellFirst} whitespace-nowrap`}>
                          <div className="font-mono font-semibold tracking-wide text-xs text-[#8B5E0B]">
                            {ord.orderNumber}
                          </div>
                          {ord.exchangeId && (
                            <div className="text-[10px] font-mono text-emerald-700 mt-0.5">
                              Exch: {ord.exchangeId}
                            </div>
                          )}
                        </td>
                        <td className={`${theme.table.cell} text-[#6E5D47] whitespace-nowrap`}>
                          {ord.createdAt
                            ? new Date(ord.createdAt).toLocaleDateString('en-IN', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })
                            : 'Today'}
                        </td>
                        <td className={`${theme.table.cell} whitespace-nowrap`}>
                          <p className={theme.table.cellPrimary}>
                            {ord.customerName}
                          </p>
                        </td>
                        <td className={`${theme.table.cell} text-[#4A3E2D] font-medium whitespace-nowrap`}>
                          {ord.items?.length || 1} item{(ord.items?.length || 1) > 1 ? 's' : ''}
                        </td>
                        <td className={`${theme.table.cell} whitespace-nowrap`}>
                          <span className={theme.badges.paymentTag}>
                            {ord.paymentMethod || 'UPI'} · {ord.paymentStatus || 'Paid'}
                          </span>
                        </td>
                        <td className={theme.table.cellAmount}>
                          ₹{ord.totalAmount?.toLocaleString('en-IN')}
                        </td>
                        <td className={`${theme.table.cell} whitespace-nowrap`}>
                          <CustomDropdown
                            value={ord.orderStatus}
                            onChange={(val) => handleStatusChange(ord._id, val)}
                            options={['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled']}
                            allowCustom={false}
                            searchable={false}
                            showChevron={false}
                            portal={true}
                            className="inline-block w-auto"
                            triggerClassName={`!h-auto !min-w-0 !px-2.5 !py-1 !rounded-full !text-[11px] !font-semibold !leading-tight !justify-center ${statusStyle}`}
                          />
                        </td>
                        <td className={theme.table.cellLast}>
                          <button
                            type="button"
                            onClick={() => setSelectedOrder(ord)}
                            className={theme.buttons.iconCircle}
                            title="View order details"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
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

      {/* External Pagination */}
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={filteredOrders.length}
        pageSize={pageSize}
        onPageChange={setCurrentPage}
        onPageSizeChange={setPageSize}
      />
    </div>
  );
};

// Sub-component: Order Detail Inner Page
const OrderDetailPage = ({ order, onBack, onStatusChange, onTrackingSave }) => {
  const [trackingInput, setTrackingInput] = useState(order.trackingNumber || '');
  const [showAddressModal, setShowAddressModal] = useState(false);
  const formattedDate = order.createdAt
    ? new Date(order.createdAt).toLocaleDateString('en-IN', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : 'Today';

  return (
    <div className="space-y-6">
      <div className={`${theme.cards.unifiedClipped} print:border-none print:shadow-none ${showAddressModal ? 'print:hidden' : ''}`}>
        {/* Top Page Header */}
        <div className={theme.cards.detailHeaderGrid}>
          <div className="min-w-0 md:justify-self-start">
            <div className="flex flex-wrap items-center gap-2">
              <span className={theme.typography.eyebrow}>
                Official Tax Invoice
              </span>
              <span className="text-[11px] text-[#6E5D47]">· {formattedDate}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 mt-0.5">
              <h1 className={theme.typography.detailTitle}>
                Order {order.orderNumber}
              </h1>
              {order.exchangeId && (
                <span className={theme.badges.pillEmerald}>
                  Exch: {order.exchangeId}
                </span>
              )}
            </div>
          </div>

          <div className="md:justify-self-center">
            <StatusBadge status={order.orderStatus} />
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0 md:justify-self-end print:hidden">
            <button
              type="button"
              onClick={() => window.print()}
              className={theme.buttons.neutral}
            >
              <Printer className="w-3.5 h-3.5 text-[#8B5E0B]" />
              <span>Print Invoice</span>
            </button>
            <button
              type="button"
              onClick={onBack}
              className={theme.buttons.neutral}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Orders</span>
            </button>
          </div>
        </div>

        {/* Page Content Body */}
        <div className="p-6 space-y-5 bg-white">
          {/* From & To (Patron Details & Shipping Destination) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Left Card: Hardcoded FROM Address */}
            <div className={theme.cards.detailSubcard}>
              <div className="flex items-center justify-between gap-2">
                <div className={`flex items-center gap-1.5 ${theme.typography.sectionHeading}`}>
                  <MapPin className="w-3.5 h-3.5 text-[#8B5E0B]" />
                  <span>From</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddressModal(true)}
                  className={`${theme.buttons.iconCircle} print:hidden`}
                  title="Print From & To Address Label"
                  aria-label="Print From and To Address"
                >
                  <Printer className="w-3.5 h-3.5 text-[#8B5E0B]" />
                </button>
              </div>
              <p className="text-sm font-semibold text-[#12100D] pt-0.5">
                R.BIBIN RAJ
              </p>
              <p className="text-xs text-[#6E5D47] leading-relaxed">
                4-176 A1, Chalachal Veedu,
                <br />
                Arumanai Post, Kanniyakumari,
                <br />
                Tamil Nadu, India - 629 151
              </p>
              <p className="text-xs font-medium text-[#12100D] tabular-nums pt-0.5">
                PH: +91-9025457770, 8722152721
              </p>
            </div>

            {/* Right Card: TO (Patron Details & Shipping Destination from Website Order) */}
            <div className={theme.cards.detailSubcard}>
              <div className="flex items-center justify-between gap-2">
                <div className={`flex items-center gap-1.5 ${theme.typography.sectionHeading}`}>
                  <User className="w-3.5 h-3.5 text-[#8B5E0B]" />
                  <span>To • Patron Details &amp; Shipping Destination</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddressModal(true)}
                  className={`${theme.buttons.iconCircle} print:hidden`}
                  title="Print From & To Address Label"
                  aria-label="Print From and To Address"
                >
                  <Printer className="w-3.5 h-3.5 text-[#8B5E0B]" />
                </button>
              </div>
              <p className="text-sm font-semibold text-[#12100D] pt-0.5">
                {order.customerName}
              </p>
              {order.customerEmail && (
                <p className="text-xs text-[#6E5D47] break-all">{order.customerEmail}</p>
              )}
              {order.customerPhone && (
                <p className="text-xs text-[#6E5D47] tabular-nums">{order.customerPhone}</p>
              )}
              <div className="pt-2 mt-1.5 border-t border-[#E6D5B8]/60">
                <p className="text-xs font-medium text-[#12100D] leading-relaxed">
                  {order.shippingAddress?.address || '—'}
                </p>
                <p className="text-xs text-[#6E5D47]">
                  {[order.shippingAddress?.city, order.shippingAddress?.state].filter(Boolean).join(', ')}
                  {order.shippingAddress?.pin ? ` - ${order.shippingAddress.pin}` : ''}
                </p>
              </div>
            </div>
          </div>

          {/* Items List */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <div className={`flex items-center gap-1.5 ${theme.typography.sectionHeadingLg}`}>
                <Package className="w-3.5 h-3.5 text-[#8B5E0B]" />
                <span>Order Items ({order.items?.length || 0})</span>
              </div>
              <span className={theme.badges.paymentTag}>
                {order.paymentMethod || 'UPI'} · {order.paymentStatus || 'Paid'}
              </span>
            </div>

            <div className={`${theme.cards.detailWhiteBox} divide-y divide-[#E6D5B8]/60`}>
              {(order.items || []).map((item, idx) => (
                <div key={idx} className="flex items-center gap-3.5 px-4 py-3 text-xs">
                  {item.image && (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-11 h-12 object-cover rounded-lg bg-[#FAF7F2] border border-[#E6D5B8] shrink-0"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-xs text-[#12100D] truncate">{item.name}</p>
                    <p className="text-[11px] text-[#6E5D47] mt-0.5 tabular-nums">
                      Qty: {item.qty} × ₹{item.price?.toLocaleString('en-IN')}
                    </p>
                  </div>
                  <div className="text-right font-semibold text-sm text-[#12100D] tabular-nums whitespace-nowrap">
                    ₹{((item.qty || 1) * (item.price || 0)).toLocaleString('en-IN')}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Cost Summary */}
          <div className={`${theme.cards.detailSubcard} text-xs !space-y-2`}>
            <div className="flex justify-between text-[#6E5D47]">
              <span>Subtotal</span>
              <span className="tabular-nums font-medium text-[#12100D]">
                ₹{order.subtotal?.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="flex justify-between text-[#6E5D47]">
              <span>Shipping</span>
              <span className="tabular-nums font-medium text-[#12100D]">
                {order.shippingFee === 0 ? 'FREE' : `₹${order.shippingFee}`}
              </span>
            </div>
            {order.exchangeId && (
              <div className="flex justify-between text-emerald-700 font-semibold">
                <span>Exchange Credit ({order.exchangeId})</span>
                <span className="tabular-nums">− ₹{(order.exchangeCreditUsed || 0).toLocaleString('en-IN')}</span>
              </div>
            )}
            <div className="flex justify-between items-center text-[#12100D] font-bold text-sm pt-2.5 border-t border-[#E6D5B8]">
              <span>Total Paid</span>
              <span className="text-base text-[#8B5E0B] tabular-nums">
                ₹{order.totalAmount?.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          {/* Courier Tracking & Order Notes */}
          <div className={`${theme.cards.detailSubcard} !bg-[#FAF7F2]/40 text-xs !space-y-3 print:hidden`}>
            <div className={`flex items-center gap-1.5 ${theme.typography.sectionHeading}`}>
              <Truck className="w-3.5 h-3.5 text-[#8B5E0B]" />
              <span>Courier Tracking ID</span>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
              <input
                type="text"
                value={trackingInput}
                onChange={(e) => setTrackingInput(e.target.value)}
                placeholder="e.g. DTDC84920193"
                className={`flex-1 ${theme.forms.controlInput}`}
              />
              <button
                type="button"
                onClick={() => onTrackingSave(order._id, trackingInput.trim())}
                className={`${theme.buttons.neutral} !h-10`}
              >
                Save Tracking
              </button>
            </div>
            {order.notes && (
              <p className="text-xs text-[#6E5D47] pt-1 border-t border-[#E6D5B8]/60">
                <strong className="text-[#12100D]">Order Notes:</strong> {order.notes}
              </p>
            )}
          </div>
        </div>

        {/* Bottom Actions Bar */}
        <div className={theme.cards.detailFooterRow}>
          <div className="flex items-center gap-2.5 text-[#6E5D47]">
            <span>Fulfillment Status:</span>
            {onStatusChange ? (
              <CustomDropdown
                value={order.orderStatus}
                onChange={(val) => onStatusChange(order._id, val)}
                options={['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled']}
                allowCustom={false}
                searchable={false}
                showChevron={false}
                portal={true}
                className="inline-block w-auto"
                triggerClassName={`!h-8 !min-w-[108px] !px-3.5 !rounded-full !text-xs !font-semibold !justify-center ${
                  theme.badges.statusTones[order.orderStatus] || theme.badges.statusTones.Pending
                }`}
              />
            ) : (
              <StatusBadge status={order.orderStatus} />
            )}
          </div>
          <div className="flex items-center gap-2.5 print:hidden">
            <button
              type="button"
              onClick={() => window.print()}
              className={theme.buttons.neutral}
            >
              <Printer className="w-3.5 h-3.5 text-[#8B5E0B]" />
              <span>Print Invoice</span>
            </button>
            <button
              type="button"
              onClick={onBack}
              className={theme.buttons.solidGold}
            >
              Back to Orders
            </button>
          </div>
        </div>
      </div>
      {/* From & To Address Print Modal */}
      {showAddressModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 print:static print:bg-transparent print:backdrop-blur-none print:p-0"
          onClick={() => setShowAddressModal(false)}
        >
          <div
            className="w-full max-w-2xl rounded-xl border border-[#E6D5B8] bg-white overflow-hidden shadow-xl print:max-w-none print:border-none print:shadow-none"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="px-5 py-4 border-b border-[#E6D5B8]/80 bg-[#FAF7F2] flex items-center justify-between gap-3 print:hidden">
              <div>
                <span className={theme.typography.eyebrow}>
                  Shipping Address Label
                </span>
                <h3 className="font-display text-base font-semibold text-[#12100D] mt-0.5">
                  Order {order.orderNumber}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAddressModal(false)}
                className={theme.buttons.iconCircle}
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Printable From & To Body */}
            <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 print:grid-cols-2 print:p-0">
              <div className={theme.cards.detailSubcard}>
                <div className={`flex items-center gap-1.5 ${theme.typography.sectionHeading}`}>
                  <MapPin className="w-3.5 h-3.5 text-[#8B5E0B]" />
                  <span>From</span>
                </div>
                <p className="text-sm font-semibold text-[#12100D] pt-0.5">
                  R.BIBIN RAJ
                </p>
                <p className="text-xs text-[#6E5D47] leading-relaxed">
                  4-176 A1, Chalachal Veedu,
                  <br />
                  Arumanai Post, Kanniyakumari,
                  <br />
                  Tamil Nadu, India - 629 151
                </p>
                <p className="text-xs font-medium text-[#12100D] tabular-nums pt-0.5">
                  PH: +91-9025457770, 8722152721
                </p>
              </div>

              <div className={theme.cards.detailSubcard}>
                <div className={`flex items-center gap-1.5 ${theme.typography.sectionHeading}`}>
                  <User className="w-3.5 h-3.5 text-[#8B5E0B]" />
                  <span>To • Patron Details &amp; Shipping Destination</span>
                </div>
                <p className="text-sm font-semibold text-[#12100D] pt-0.5">
                  {order.customerName}
                </p>
                {order.customerEmail && (
                  <p className="text-xs text-[#6E5D47] break-all">{order.customerEmail}</p>
                )}
                {order.customerPhone && (
                  <p className="text-xs text-[#6E5D47] tabular-nums">{order.customerPhone}</p>
                )}
                <div className="pt-2 mt-1.5 border-t border-[#E6D5B8]/60">
                  <p className="text-xs font-medium text-[#12100D] leading-relaxed">
                    {order.shippingAddress?.address || '—'}
                  </p>
                  <p className="text-xs text-[#6E5D47]">
                    {[order.shippingAddress?.city, order.shippingAddress?.state].filter(Boolean).join(', ')}
                    {order.shippingAddress?.pin ? ` - ${order.shippingAddress.pin}` : ''}
                  </p>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-5 py-3.5 border-t border-[#E6D5B8]/80 bg-[#FAF7F2]/60 flex items-center justify-end gap-2 print:hidden">
              <button
                type="button"
                onClick={() => setShowAddressModal(false)}
                className={theme.buttons.neutral}
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className={theme.buttons.solidGold}
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Label</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
