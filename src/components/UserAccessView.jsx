import React, { useState, useEffect, useMemo } from 'react';
import {
  ShieldCheck,
  UserPlus,
  Users,
  Lock,
  Mail,
  Check,
  X,
  SquarePen,
  Trash2,
  ToggleLeft,
  ToggleRight,
  ShieldAlert,
  Search,
  CheckCircle2,
  XCircle,
  ExternalLink,
  KeyRound,
  Plus,
  LayoutDashboard,
  ShoppingBag,
  PackageCheck,
  RotateCcw,
  AlertTriangle,
  FolderPlus,
  CheckSquare,
  Square,
  Tv,
  Tag,
  Star,
  Globe,
} from 'lucide-react';
import { api, STORE_URL } from '../services/api';
import { CustomDropdown } from './CustomDropdown';
import { Pagination, usePagination } from './Pagination';
import { theme } from '../theme';

// ─── All Sidebar Navigation Modules (Configurable via Checkboxes) ────────────
export const SIDEBAR_MODULES = [
  { id: 'dashboard',   label: 'Dashboard',   icon: LayoutDashboard, desc: 'Analytics, revenue & overview metrics' },
  { id: 'products',    label: 'Products',    icon: ShoppingBag,     desc: 'Saree catalog & inventory management' },
  { id: 'low-stock',   label: 'Low Stock',   icon: AlertTriangle,   desc: 'Depletion alerts & stock replenishment' },
  { id: 'orders',      label: 'Orders',      icon: PackageCheck,    desc: 'Customer orders tracking & fulfillment' },
  { id: 'returns',     label: 'Exchange',    icon: RotateCcw,       desc: 'Customer replacement & exchange requests' },
  { id: 'hero-banner', label: 'Hero Banner', icon: Tv,              desc: 'Homepage hero slider & advertisements' },
  { id: 'offers',      label: 'Offers',      icon: Tag,             desc: 'Storefront promotional deals & clearance' },
  { id: 'reviews',     label: 'Reviews',     icon: Star,            desc: 'Moderate, post & reject customer reviews' },
  { id: 'website-users', label: 'Website Users', icon: Globe,           desc: 'Users who signed in on the customer website' },
  { id: 'user-access',   label: 'User Access',   icon: ShieldCheck,     desc: 'User management, roles & permissions' },
];

const ALL_MODULE_IDS = SIDEBAR_MODULES.map((m) => m.id);

export function UserAccessView() {
  // ── 1. Users state: Loaded strictly from backend API (NO localStorage) ──
  const [users, setUsers] = useState([]);

  // ── 2. Roles state: Strictly user-generated custom roles in memory ──
  const [roles, setRoles] = useState([]);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [roleFilter, setRoleFilter] = useState('All');
  const [viewMode, setViewMode] = useState('list'); // 'list' | 'form'
  const [editingUser, setEditingUser] = useState(null);

  // Inline role generator state
  const [isGeneratingRole, setIsGeneratingRole] = useState(false);
  const [newRoleInput, setNewRoleInput] = useState('');

  // Save users to React state (no localStorage)
  const saveUsers = (newUsers) => {
    setUsers(newUsers);
    const derivedRoles = Array.from(
      new Set(newUsers.map((u) => u.role).filter(Boolean))
    );
    if (derivedRoles.length > 0) {
      setRoles((prev) => Array.from(new Set([...prev, ...derivedRoles])));
    }
    window.dispatchEvent(new Event('mf_user_access_updated'));
    window.dispatchEvent(new Event('cf_user_access_updated'));
  };

  // Save custom roles in React state (no localStorage)
  const saveRoles = (newRoles) => {
    setRoles(newRoles);
  };

  // Sync users from backend API if online
  useEffect(() => {
    async function fetchUsers() {
      try {
        const res = await api.getAuthorizedUsers();
        if (res.success && Array.isArray(res.data)) {
          saveUsers(res.data);
        }
      } catch {
        // Backend offline or local mode
      }
    }
    fetchUsers();
  }, []);

  // Form State
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    role: '',
    allowedPages: ALL_MODULE_IDS,
    canAccessWebsite: true,
    status: 'Active',
  });

  const openAddModal = (user = null) => {
    setNewRoleInput('');

    if (user) {
      setEditingUser(user);
      setIsGeneratingRole(false);
      setFormData({
        name: user.name,
        email: user.email,
        phone: user.phone || '',
        role: user.role || roles[0] || '',
        allowedPages: Array.isArray(user.allowedPages) && user.allowedPages.length > 0
          ? user.allowedPages
          : ALL_MODULE_IDS,
        canAccessWebsite: user.canAccessWebsite !== false,
        status: user.status || 'Active',
      });
    } else {
      setEditingUser(null);
      setIsGeneratingRole(roles.length === 0);
      setFormData({
        name: '',
        email: '',
        phone: '',
        role: roles[0] || '',
        allowedPages: ALL_MODULE_IDS,
        canAccessWebsite: true,
        status: 'Active',
      });
    }
    setViewMode('form');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Handle generating a new role on the fly
  const handleGenerateRole = (e) => {
    e.preventDefault();
    const cleanRole = newRoleInput.trim();
    if (!cleanRole) return;

    if (!roles.some((r) => r.toLowerCase() === cleanRole.toLowerCase())) {
      const updatedRoles = [...roles, cleanRole];
      saveRoles(updatedRoles);
    }

    // Automatically select the new role in the dropdown
    setFormData((p) => ({ ...p, role: cleanRole }));
    setNewRoleInput('');
    setIsGeneratingRole(false);
  };

  // Toggle single sidebar page checkbox
  const handleTogglePageCheckbox = (pageId) => {
    setFormData((prev) => {
      const exists = prev.allowedPages.includes(pageId);
      const updated = exists
        ? prev.allowedPages.filter((id) => id !== pageId)
        : [...prev.allowedPages, pageId];
      return { ...prev, allowedPages: updated };
    });
  };

  // Select all or clear all sidebar checkboxes
  const handleSelectAllPages = () => {
    setFormData((p) => ({ ...p, allowedPages: ALL_MODULE_IDS }));
  };

  const handleClearAllPages = () => {
    setFormData((p) => ({ ...p, allowedPages: [] }));
  };

  // Handle Save User
  const handleSaveUser = async (e) => {
    e.preventDefault();
    const cleanEmail = formData.email.trim().toLowerCase();
    const cleanName = formData.name.trim();

    if (!cleanName || !cleanEmail) {
      alert('Please provide both Full Name and Email Address.');
      return;
    }

    if (!formData.role || !formData.role.trim()) {
      alert('Please generate or select a role for this user.');
      return;
    }

    if (editingUser) {
      try {
        const payload = {
          name: cleanName,
          email: cleanEmail,
          phone: formData.phone.trim(),
          role: formData.role,
          allowedPages: formData.allowedPages,
          status: formData.status,
          canAccessWebsite: formData.canAccessWebsite,
        };

        let targetId = editingUser.id;
        if (!targetId || String(targetId).startsWith('auth-')) {
          const latest = await api.getAuthorizedUsers().catch(() => null);
          const match = (latest?.data || []).find(
            (u) => (u.email || '').toLowerCase() === (editingUser.email || '').toLowerCase()
          );
          if (match?.id) targetId = match.id;
        }

        let savedUser = { ...editingUser, ...payload };
        if (targetId && !String(targetId).startsWith('auth-')) {
          const res = await api.updateUserAccess(targetId, payload);
          if (res?.data) savedUser = res.data;
        }

        const updated = users.map((u) =>
          (u.id === editingUser.id || u.email.toLowerCase() === editingUser.email.toLowerCase())
            ? savedUser
            : u
        );
        saveUsers(updated);
        window.dispatchEvent(new CustomEvent('cf_admin_user_updated', { detail: savedUser }));
      } catch (err) {
        alert(err?.message || 'Failed to update user access.');
        return;
      }
    } else {
      const alreadyExists = users.some((u) => u.email.toLowerCase() === cleanEmail);
      if (alreadyExists) {
        alert(`A user with email "${cleanEmail}" is already registered.`);
        return;
      }

      const payload = {
        name: cleanName,
        email: cleanEmail,
        phone: formData.phone.trim(),
        role: formData.role,
        allowedPages: formData.allowedPages,
        status: formData.status,
        canAccessWebsite: formData.canAccessWebsite,
      };

      try {
        const res = await api.createAuthorizedUser(payload);
        const createdUser = res?.data || {
          id: `auth-${Date.now()}`,
          ...payload,
          joinedDate: new Date().toISOString().substring(0, 10),
        };
        saveUsers([createdUser, ...users]);
      } catch (err) {
        alert(err?.message || 'Failed to create user.');
        return;
      }
    }

    setViewMode('list');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Toggle user status (Active / Suspended)
  const handleToggleAccess = async (user) => {
    const newStatus = user.status === 'Active' ? 'Suspended' : 'Active';
    const newCanAccess = newStatus === 'Active';

    const updated = users.map((u) => {
      if (u.id === user.id || u.email === user.email) {
        return {
          ...u,
          status: newStatus,
          canAccessWebsite: newCanAccess,
        };
      }
      return u;
    });

    saveUsers(updated);

    if (user.id && !String(user.id).startsWith('auth-')) {
      try {
        const res = await api.updateUserAccess(user.id, {
          status: newStatus,
          canAccessWebsite: newCanAccess,
        });
        if (res?.data) {
          window.dispatchEvent(new CustomEvent('cf_admin_user_updated', { detail: res.data }));
        }
      } catch (err) {
        alert(err?.message || 'Failed to update user status.');
      }
    }
  };

  // Delete user (opens confirmation modal)
  const handleDeleteUser = (user) => {
    setDeleteTarget(user);
  };

  const handleConfirmDeleteUser = () => {
    if (!deleteTarget) return;
    const updated = users.filter((u) => u.id !== deleteTarget.id && u.email !== deleteTarget.email);
    saveUsers(updated);

    if (deleteTarget.id && !deleteTarget.id.startsWith('auth-')) {
      api.deleteAuthorizedUser(deleteTarget.id).catch(() => {});
    }
    setDeleteTarget(null);
  };

  // Filtered users
  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const q = searchTerm.toLowerCase();
      const matchesSearch =
        !q ||
        u.name?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q) ||
        (u.phone && u.phone.includes(q));

      const matchesStatus =
        statusFilter === 'All' ||
        (statusFilter === 'Active' && u.status === 'Active') ||
        (statusFilter === 'Suspended' && u.status === 'Suspended');

      const matchesRole = roleFilter === 'All' || u.role === roleFilter;

      return matchesSearch && matchesStatus && matchesRole;
    });
  }, [users, searchTerm, statusFilter, roleFilter]);

  const totalCount = users.length;
  const activeCount = users.filter((u) => u.status === 'Active').length;
  const {
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    totalPages,
    paginatedItems: paginatedUsers,
  } = usePagination(filteredUsers, 10);

  // ═══════════════════════════════════════════════════════════════════════════
  // VIEW 1: FULL-PAGE CREATE / EDIT AUTHORIZED USER FORM
  // ═══════════════════════════════════════════════════════════════════════════
  if (viewMode === 'form') {
    return (
      <div className={theme.cards.unified}>
        {/* Top Formal Header */}
        <div className={`${theme.cards.detailHeaderRow} rounded-t-xl`}>
          <div>
            <h1 className={theme.typography.pageTitle}>
              {editingUser ? `Edit "${editingUser.name}"` : 'Create New Authorized User'}
            </h1>
            <p className={theme.typography.pageSubtitle}>
              Generate a custom role and configure which sidebar pages this user is permitted to access.
            </p>
          </div>
        </div>

        {/* Full-Page Form Sections */}
        <form onSubmit={handleSaveUser} className="divide-y divide-[#E6D5B8]/70">
          {/* Section 1: User Details */}
          <div className="p-6 space-y-5">
            <div className={theme.cards.formSectionBar}>
              <KeyRound className="w-4 h-4 text-[#8B5E0B]" />
              <h2 className={theme.typography.formSection}>
                1. User Account Details
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className={theme.forms.fieldLabel}>
                  Full Name <span className="text-[#8B5E0B]">*</span>
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
                  placeholder="e.g. Ramesh Kumar"
                  className={theme.forms.fieldInput}
                  required
                />
              </div>

              <div>
                <label className={theme.forms.fieldLabel}>
                  Email Address <span className="text-[#8B5E0B]">*</span>
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData((p) => ({ ...p, email: e.target.value }))}
                  placeholder="e.g. ramesh@example.com"
                  className={theme.forms.fieldInput}
                  required
                />
              </div>

              <div>
                <label className={theme.forms.fieldLabel}>
                  Phone Number
                </label>
                <input
                  type="text"
                  value={formData.phone}
                  onChange={(e) => setFormData((p) => ({ ...p, phone: e.target.value }))}
                  placeholder="+91 98401 ..."
                  className={theme.forms.fieldInput}
                />
              </div>

              <div>
                <label className={theme.forms.fieldLabel}>
                  Account Status
                </label>
                <CustomDropdown
                  value={formData.status}
                  options={['Active', 'Suspended']}
                  onChange={(val) => setFormData((p) => ({ ...p, status: val }))}
                  placeholder="Select Status"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Custom Role Generator & Selection */}
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#E6D5B8] flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#8B5E0B]" />
                <h2 className={theme.typography.formSection}>
                  2. Custom Role Setup <span className="text-[#8B5E0B]">*</span>
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsGeneratingRole((prev) => !prev)}
                className={theme.buttons.badgeAdd}
              >
                <Plus className="w-3 h-3 stroke-[2.5]" />
                <span>{isGeneratingRole ? 'Close Generator' : 'Generate Role'}</span>
              </button>
            </div>

            {isGeneratingRole && (
              <div className="p-4 rounded-lg border border-[#E6D5B8] bg-[#FAF7F2] space-y-2.5">
                <p className="text-xs font-semibold text-[#8B5E0B]">
                  Enter a custom role name to add it to your Role dropdown:
                </p>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="text"
                    value={newRoleInput}
                    onChange={(e) => setNewRoleInput(e.target.value)}
                    placeholder="e.g. Inventory Manager, Sales Executive, Packing Staff..."
                    className={`${theme.forms.fieldInput} flex-1`}
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={handleGenerateRole}
                    disabled={!newRoleInput.trim()}
                    className={theme.buttons.solidGoldLg}
                  >
                    Generate Role
                  </button>
                </div>
              </div>
            )}

            <div className="max-w-md space-y-1.5">
              <label className={theme.forms.fieldLabel}>
                Assigned Role <span className="text-[#8B5E0B]">*</span>
              </label>
              <CustomDropdown
                value={formData.role}
                options={roles}
                onChange={(val) => setFormData((p) => ({ ...p, role: val }))}
                placeholder={
                  roles.length === 0
                    ? 'No roles yet — generate a role above'
                    : 'Select a generated role'
                }
              />
            </div>
          </div>

          {/* Section 3: Sidebar Page Access Permissions */}
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#E6D5B8] flex-wrap gap-2">
              <div>
                <h2 className={theme.typography.formSection}>
                  3. Sidebar Page Access Permissions <span className="text-[#8B5E0B]">*</span>
                </h2>
                <p className="text-xs text-[#6E5D47] mt-0.5">
                  Select which sidebar modules this user is permitted to view and manage.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSelectAllPages}
                  className={theme.buttons.badgeAdd}
                >
                  Select All
                </button>
                <button
                  type="button"
                  onClick={handleClearAllPages}
                  className="inline-flex items-center rounded-full border border-[#E6D5B8] bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#6E5D47] hover:border-rose-300 hover:text-rose-600 transition-colors cursor-pointer"
                >
                  Clear All
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {SIDEBAR_MODULES.map((module) => {
                const Icon = module.icon;
                const isChecked = formData.allowedPages.includes(module.id);

                return (
                  <div
                    key={module.id}
                    onClick={() => handleTogglePageCheckbox(module.id)}
                    className={`p-3.5 rounded-lg border transition-colors cursor-pointer flex items-start gap-3 select-none ${
                      isChecked
                        ? 'bg-[#FAF7F2] border-[#B87D14]'
                        : 'bg-white border-[#E6D5B8] hover:border-[#B87D14]/60'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => {}}
                      className="mt-0.5 shrink-0 pointer-events-none"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <Icon
                          className={`w-3.5 h-3.5 shrink-0 ${
                            isChecked ? 'text-[#8B5E0B]' : 'text-[#6E5D47]'
                          }`}
                        />
                        <p className="text-xs font-semibold text-[#12100D] truncate">
                          {module.label}
                        </p>
                      </div>
                      <p className="text-[11px] text-[#6E5D47] leading-snug mt-1">
                        {module.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bottom Formal Actions Bar */}
          <div className="bg-[#FAF7F2] rounded-b-xl px-6 py-4 flex flex-wrap items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`${theme.buttons.neutral} h-10 px-4 uppercase tracking-wider`}
            >
              Cancel
            </button>
            <button type="submit" className={theme.buttons.solidGoldLg}>
              <Check className="w-4 h-4 stroke-[2.5]" />
              <span>{editingUser ? 'Save Changes' : 'Create User & Assign Access'}</span>
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ── Unified User Access Card (Matched to Orders / Products / Offers) ── */}
      <div className={theme.cards.unified}>
        {/* Single-Row Header & Controls (Matched to Orders / Products) */}
        <div className={theme.cards.headerRow}>
          <div className="min-w-0">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className={theme.typography.pageTitle}>
                User Access
              </h1>
              <span className={theme.badges.pill}>
                <Users className="w-3 h-3 text-[#8B5E0B]" />
                {totalCount} {totalCount === 1 ? 'User' : 'Users'}
              </span>
              <span className={theme.badges.activePill}>
                {activeCount} Active
              </span>
            </div>
            <p className={theme.typography.pageSubtitle}>
              Manage authorized staff accounts, roles, and module access permissions.
            </p>
          </div>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => openAddModal()}
              className={theme.buttons.solidGoldLg}
            >
              <UserPlus className="w-4 h-4" />
              <span>Add User</span>
            </button>
          </div>
        </div>

        {/* Table */}
        <div className={theme.table.wrapper}>
          <div className={theme.table.scroll}>
            <table className={theme.table.cleanTable}>
              <thead>
                <tr className={theme.table.headRow}>
                  <th className={theme.table.headCellFirst}>User Name</th>
                  <th className={theme.table.headCell}>Email</th>
                  <th className={theme.table.headCell}>Phone</th>
                  <th className={theme.table.headCell}>Assigned Role</th>
                  <th className={theme.table.headCell}>Allowed Sidebar Pages</th>
                  <th className={theme.table.headCell}>Status</th>
                  <th className={theme.table.headCell}>Created Date</th>
                  <th className={theme.table.headCellLast}>Actions</th>
                </tr>
              </thead>
              <tbody className={theme.table.body}>
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-20 text-center text-[#6E5D47] text-sm">
                      <Users className="w-10 h-10 mx-auto mb-3 opacity-30 text-[#8B5E0B]" />
                      <p className={theme.typography.emptyTitle}>No Users Configured Yet</p>
                      <p className="text-xs text-[#6E5D47] max-w-md mx-auto mb-4">
                        Click the button below to add your first user, generate a role, and select which sidebar pages they can access.
                      </p>
                      <button
                        onClick={() => openAddModal()}
                        className={theme.buttons.solidGold}
                      >
                        <UserPlus className="w-3.5 h-3.5" />
                        <span>Add First User</span>
                      </button>
                    </td>
                  </tr>
                ) : (
                  paginatedUsers.map((u) => {
                    const isActive = u.status === 'Active';
                    const userPages = u.allowedPages || [];
                    const isAllPages = userPages.length === SIDEBAR_MODULES.length;

                    return (
                      <tr key={u.id || u.email} className={theme.table.rowHover}>
                        {/* User Name */}
                        <td className={theme.table.cellFirst}>
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-[#B87D14] text-white font-semibold flex items-center justify-center text-xs shrink-0">
                              {u.name?.substring(0, 2).toUpperCase() || 'U'}
                            </div>
                            <p className="font-display font-semibold text-sm text-[#12100D] whitespace-nowrap">
                              {u.name}
                            </p>
                          </div>
                        </td>

                        {/* Email */}
                        <td className={theme.table.cell}>
                          <span className="text-xs text-[#8B5E0B] font-medium inline-flex items-center gap-1.5 whitespace-nowrap">
                            <Mail className="w-3.5 h-3.5 text-[#8B5E0B] shrink-0" />
                            <span>{u.email}</span>
                          </span>
                        </td>

                        {/* Phone */}
                        <td className={`${theme.table.cell} text-[#6E5D47] font-mono text-xs whitespace-nowrap`}>
                          {u.phone || '—'}
                        </td>

                        {/* Role Badge */}
                        <td className={theme.table.cell}>
                          <span className={theme.badges.pill}>
                            {u.role || 'Staff'}
                          </span>
                        </td>

                        {/* Allowed Sidebar Pages Checkbox tags */}
                        <td className={theme.table.cell}>
                          <div className="flex flex-wrap items-center gap-1 max-w-xs">
                            {isAllPages ? (
                              <span className={theme.badges.pillEmerald}>
                                <Check className="w-3 h-3 stroke-[3]" />
                                All Pages ({SIDEBAR_MODULES.length})
                              </span>
                            ) : userPages.length === 0 ? (
                              <span className={theme.badges.mutedPill}>
                                No Pages
                              </span>
                            ) : (
                              <>
                                {userPages.slice(0, 2).map((pageId) => {
                                  const module = SIDEBAR_MODULES.find((m) => m.id === pageId);
                                  return (
                                    <span
                                      key={pageId}
                                      className={theme.badges.tagGold}
                                    >
                                      {module?.label || pageId}
                                    </span>
                                  );
                                })}
                                {userPages.length > 2 && (
                                  <span className={theme.badges.pill}>
                                    +{userPages.length - 2} more
                                  </span>
                                )}
                              </>
                            )}
                          </div>
                        </td>

                        {/* Status */}
                        <td className={theme.table.cell}>
                          {isActive ? (
                            <span className={theme.badges.activePill}>
                              Active
                            </span>
                          ) : (
                            <span className={theme.badges.pillRose}>
                              Suspended
                            </span>
                          )}
                        </td>

                        {/* Date Created */}
                        <td className={`${theme.table.cell} text-xs text-[#6E5D47] whitespace-nowrap`}>
                          {(() => {
                            const raw = u.joinedDate || u.createdAt;
                            if (!raw) return '—';
                            const d = new Date(raw);
                            return Number.isNaN(d.getTime())
                              ? raw
                              : d.toLocaleDateString('en-IN', {
                                  day: '2-digit',
                                  month: 'short',
                                  year: 'numeric',
                                });
                          })()}
                        </td>

                        {/* Actions */}
                        <td className={theme.table.cellLast}>
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleToggleAccess(u)}
                              className={
                                isActive
                                  ? theme.buttons.iconCircleToggleActive
                                  : theme.buttons.iconCircle
                              }
                              title={isActive ? 'Active — Click to suspend user' : 'Suspended — Click to activate user'}
                            >
                              {isActive ? <ToggleRight className="w-3.5 h-3.5" /> : <ToggleLeft className="w-3.5 h-3.5" />}
                            </button>

                            <button
                              type="button"
                              onClick={() => openAddModal(u)}
                              className={theme.buttons.iconCircle}
                              title="Edit User & Permissions"
                            >
                              <SquarePen className="w-3.5 h-3.5" />
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDeleteUser(u)}
                              className={theme.buttons.iconCircleDanger}
                              title="Delete User"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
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

        {/* External Pagination */}
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={filteredUsers.length}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={setPageSize}
        />
      </div>

      {/* ── Delete User Confirmation Modal ── */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 bg-[#12100D]/50 backdrop-blur-[1px] flex items-center justify-center p-4"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            className="w-full max-w-md rounded-xl border border-[#E6D5B8] bg-white overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-[#E6D5B8]/80 bg-[#FAF7F2] flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600 shrink-0">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-display text-base font-semibold text-[#12100D]">
                  Delete Authorized User
                </h3>
                <p className="text-xs text-[#6E5D47]">
                  This action cannot be undone.
                </p>
              </div>
            </div>

            <div className="p-5 space-y-3">
              <div className="rounded-lg border border-[#E6D5B8] bg-[#FAF7F2]/60 p-3">
                <p className="text-sm font-semibold text-[#12100D]">{deleteTarget.name}</p>
                <p className="text-xs text-[#6E5D47] mt-0.5">{deleteTarget.email}</p>
              </div>
              <p className="text-xs text-[#4A3E2D] leading-relaxed">
                Are you sure you want to remove this user's access from the admin portal?
              </p>
            </div>

            <div className="px-5 py-3.5 border-t border-[#E6D5B8]/80 bg-[#FAF7F2] flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className={theme.buttons.neutral}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteUser}
                className="inline-flex items-center justify-center gap-1.5 h-9 rounded-lg bg-rose-600 hover:bg-rose-700 px-4 text-xs font-semibold text-white transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete User</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default UserAccessView;
