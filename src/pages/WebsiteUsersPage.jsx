import React, { useState, useEffect, useMemo } from 'react';
import {
  Globe,
  Search,
  Mail,
  Phone,
  ShoppingBag,
  Eye,
  X,
  Calendar,
} from 'lucide-react';
import { api } from '../services/api';
import { Pagination, usePagination } from '../components/Pagination';
import { theme } from '../theme';

function formatDate(raw) {
  if (!raw) return '—';
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return String(raw);
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function isWebsiteCustomer(u) {
  const role = String(u?.role || '').trim().toLowerCase();
  return !role || role === 'customer' || role === 'authorized customer';
}

export function WebsiteUsersPage({ orders = [] }) {
  const [websiteUsers, setWebsiteUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);

  useEffect(() => {
    let isMounted = true;
    const loadWebsiteUsers = async () => {
      setLoading(true);
      try {
        const res = await api.getCustomers();
        const list = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
        if (isMounted) {
          setWebsiteUsers(list.filter(isWebsiteCustomer));
        }
      } catch (err) {
        console.error('Failed to load website users:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    loadWebsiteUsers();
    return () => {
      isMounted = false;
    };
  }, []);

  const filteredUsers = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return websiteUsers;
    return websiteUsers.filter(
      (u) =>
        (u.name || '').toLowerCase().includes(q) ||
        (u.email || '').toLowerCase().includes(q) ||
        (u.phone || '').includes(q)
    );
  }, [websiteUsers, searchTerm]);

  const {
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    totalPages,
    paginatedItems: paginatedUsers,
  } = usePagination(filteredUsers, 10);

  const selectedUserOrders = useMemo(() => {
    if (!selectedUser) return [];
    const targetEmail = (selectedUser.email || '').toLowerCase();
    return (orders || []).filter(
      (o) =>
        (o.user && String(o.user) === String(selectedUser._id)) ||
        (targetEmail && (o.customerEmail || '').toLowerCase() === targetEmail)
    );
  }, [selectedUser, orders]);

  return (
    <div className="space-y-6">
      <div className={theme.cards.unified}>
        {/* Single-Row Header */}
        <div className={theme.cards.headerRow}>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className={theme.typography.pageTitle}>
                Website Users
              </h1>
              <span className={theme.badges.pill}>
                <Globe className="w-3 h-3 text-[#8B5E0B]" />
                {websiteUsers.length} {websiteUsers.length === 1 ? 'Signed-In User' : 'Signed-In Users'}
              </span>
            </div>
            <p className={theme.typography.pageSubtitle}>
              Customers who signed in on the storefront website, their contact info, and order activity.
            </p>
          </div>

          <div className={`${theme.forms.searchWrap} sm:!w-64`}>
            <Search className={theme.forms.searchIcon} />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search name, email, phone..."
              className={theme.forms.searchInput}
            />
          </div>
        </div>

        {/* Website Users Table */}
        <div className={theme.table.wrapper}>
          <div className={theme.table.scroll}>
            <table className={theme.table.cleanTable}>
              <thead>
                <tr className={theme.table.headRow}>
                  <th className={theme.table.headCellFirst}>User Name</th>
                  <th className={theme.table.headCell}>Email</th>
                  <th className={theme.table.headCell}>Phone</th>
                  <th className={theme.table.headCell}>Status</th>
                  <th className={theme.table.headCell}>Orders</th>
                  <th className={theme.table.headCell}>Total Spent</th>
                  <th className={theme.table.headCell}>Signed Up</th>
                  <th className={theme.table.headCellLast}>Actions</th>
                </tr>
              </thead>
              <tbody className={theme.table.body}>
                {loading ? (
                  <tr>
                    <td colSpan={8} className="py-16 text-center text-xs text-[#6E5D47]">
                      Loading website users...
                    </td>
                  </tr>
                ) : paginatedUsers.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-16 text-center text-[#6E5D47]">
                      <Globe className="w-9 h-9 mx-auto mb-2 opacity-30 text-[#8B5E0B]" />
                      <p className="text-sm font-medium text-[#12100D]">No website users found</p>
                      <p className="text-xs mt-1">Customers who sign in on the website will appear here.</p>
                    </td>
                  </tr>
                ) : (
                  paginatedUsers.map((u) => (
                    <tr key={u._id || u.email} className={theme.table.rowHover}>
                      <td className={`${theme.table.cellFirst} whitespace-nowrap`}>
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-[#F5EEDB] border border-[#E6D5B8] text-[#8B5E0B] font-semibold flex items-center justify-center text-xs shrink-0">
                            {(u.name || 'U').substring(0, 2).toUpperCase()}
                          </div>
                          <span className={theme.table.cellPrimary}>
                            {u.name || 'Customer'}
                          </span>
                        </div>
                      </td>

                      <td className={`${theme.table.cell} whitespace-nowrap`}>
                        <div className="flex items-center gap-1.5 text-xs text-[#8B5E0B]">
                          <Mail className="w-3.5 h-3.5 shrink-0" />
                          <span>{u.email || '—'}</span>
                        </div>
                      </td>

                      <td className={`${theme.table.cell} font-mono text-xs text-[#4A3E2D] whitespace-nowrap`}>
                        {u.phone || '—'}
                      </td>

                      <td className={`${theme.table.cell} whitespace-nowrap`}>
                        <span
                          className={
                            u.status === 'Suspended'
                              ? theme.badges.mutedPill
                              : theme.badges.activePill
                          }
                        >
                          {u.status || 'Active'}
                        </span>
                      </td>

                      <td className={`${theme.table.cell} whitespace-nowrap`}>
                        <span className={theme.badges.tagGold}>
                          <ShoppingBag className="w-3 h-3 mr-1" />
                          {u.orderCount ?? 0} {(u.orderCount ?? 0) === 1 ? 'order' : 'orders'}
                        </span>
                      </td>

                      <td className={theme.table.cellAmount}>
                        ₹{Number(u.totalSpent || 0).toLocaleString('en-IN')}
                      </td>

                      <td className={`${theme.table.cell} text-xs text-[#6E5D47] whitespace-nowrap`}>
                        {formatDate(u.createdAt)}
                      </td>

                      <td className={theme.table.cellLast}>
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedUser(u)}
                            className={theme.buttons.iconCircle}
                            title="View User Details"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Pagination */}
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={filteredUsers.length}
        pageSize={pageSize}
        onPageChange={setCurrentPage}
        onPageSizeChange={setPageSize}
      />

      {/* User Detail Modal */}
      {selectedUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={() => setSelectedUser(null)}
        >
          <div
            className="w-full max-w-lg rounded-xl border border-[#E6D5B8] bg-white overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-[#E6D5B8]/80 bg-[#FAF7F2] flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full bg-[#B87D14] text-white font-semibold flex items-center justify-center text-sm shrink-0">
                  {(selectedUser.name || 'U').substring(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <h3 className="font-display text-base font-semibold text-[#12100D] truncate">
                    {selectedUser.name || 'Customer'}
                  </h3>
                  <p className="text-xs text-[#8B5E0B] truncate">{selectedUser.email}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className={theme.buttons.iconCircle}
                title="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-lg border border-[#E6D5B8] bg-[#FAF7F2]/60 p-3 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#6E5D47] flex items-center gap-1">
                    <Phone className="w-3 h-3 text-[#8B5E0B]" />
                    Phone
                  </span>
                  <p className="font-semibold text-[#12100D] font-mono">
                    {selectedUser.phone || 'Not provided'}
                  </p>
                </div>

                <div className="rounded-lg border border-[#E6D5B8] bg-[#FAF7F2]/60 p-3 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#6E5D47] flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-[#8B5E0B]" />
                    Signed Up
                  </span>
                  <p className="font-semibold text-[#12100D]">
                    {formatDate(selectedUser.createdAt)}
                  </p>
                </div>

                <div className="rounded-lg border border-[#E6D5B8] bg-[#FAF7F2]/60 p-3 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#6E5D47]">
                    Total Orders
                  </span>
                  <p className="text-base font-bold text-[#12100D] tabular-nums">
                    {selectedUser.orderCount ?? selectedUserOrders.length}
                  </p>
                </div>

                <div className="rounded-lg border border-[#E6D5B8] bg-[#FAF7F2]/60 p-3 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#6E5D47]">
                    Total Spent
                  </span>
                  <p className="text-base font-bold text-[#8B5E0B] tabular-nums">
                    ₹{Number(selectedUser.totalSpent || 0).toLocaleString('en-IN')}
                  </p>
                </div>
              </div>

              {selectedUserOrders.length > 0 && (
                <div className="space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#4A3E2D]">
                    Recent Orders ({selectedUserOrders.length})
                  </p>
                  <div className="max-h-44 overflow-y-auto divide-y divide-[#E6D5B8]/60 rounded-lg border border-[#E6D5B8]">
                    {selectedUserOrders.map((ord) => (
                      <div key={ord._id || ord.orderNumber} className="px-3.5 py-2.5 flex items-center justify-between text-xs">
                        <div>
                          <p className="font-mono font-semibold text-[#12100D]">
                            #{ord.orderNumber || String(ord._id).slice(-6)}
                          </p>
                          <p className="text-[11px] text-[#6E5D47]">{formatDate(ord.createdAt)}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-[#8B5E0B] tabular-nums">
                            ₹{Number(ord.totalAmount || 0).toLocaleString('en-IN')}
                          </p>
                          <p className="text-[10px] text-[#6E5D47]">{ord.orderStatus || 'Pending'}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default WebsiteUsersPage;
