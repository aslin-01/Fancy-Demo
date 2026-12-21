import React, { useState } from 'react';
import {
  LayoutDashboard,
  ShoppingBag,
  PackageCheck,
  ShieldCheck,
  RotateCcw,
  AlertTriangle,
  Tv,
  Tag,
  Star,
  LogOut,
  Globe,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { theme } from '../theme';

export function Sidebar({ activeTab, setActiveTab, productCount, orderCount, returnsCount, lowStockCount, pendingReviewsCount, allowedPages, user, onLogout }) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const navItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      badge: null,
    },
    {
      id: 'products',
      label: 'Products',
      icon: ShoppingBag,
      badge: productCount !== null ? productCount : null,
    },
    {
      id: 'low-stock',
      label: 'Low Stock',
      icon: AlertTriangle,
      badge: lowStockCount !== null && lowStockCount !== undefined && lowStockCount > 0 ? lowStockCount : null,
    },
    {
      id: 'orders',
      label: 'Orders',
      icon: PackageCheck,
      badge: orderCount !== null && orderCount !== undefined ? orderCount : null,
    },
    {
      id: 'returns',
      label: 'Exchange',
      icon: RotateCcw,
      badge: returnsCount !== null && returnsCount !== undefined ? returnsCount : null,
    },
    {
      id: 'hero-banner',
      label: 'Hero Banner',
      icon: Tv,
      badge: 'Hero',
    },
    {
      id: 'offers',
      label: 'Offers',
      icon: Tag,
      badge: 'Deals',
    },
    {
      id: 'reviews',
      label: 'Reviews',
      icon: Star,
      badge: pendingReviewsCount > 0 ? pendingReviewsCount : null,
    },
    {
      id: 'website-users',
      label: 'Website Users',
      icon: Globe,
      badge: null,
    },
    {
      id: 'user-access',
      label: 'User Access',
      icon: ShieldCheck,
      badge: 'Roles',
    },
  ];

  const isSuperAdmin = /super\s*admin/i.test(user?.role || '');
  const visibleNavItems = allowedPages && Array.isArray(allowedPages) && allowedPages.length > 0 && !isSuperAdmin
    ? navItems.filter((item) =>
        allowedPages.includes(item.id) ||
        (item.id === 'reviews' && allowedPages.includes('products')) ||
        (item.id === 'website-users' && (allowedPages.includes('users') || allowedPages.includes('user-access')))
      )
    : navItems;

  return (
    <aside
      className={`${theme.sidebar.container} relative transition-all duration-200 print:hidden ${
        isCollapsed ? '!w-[72px]' : 'w-64'
      }`}
    >
      {/* Collapse / Expand Toggle Button on border, aligned with Main Menu */}
      <button
        type="button"
        onClick={() => setIsCollapsed((prev) => !prev)}
        title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        className="absolute -right-3 top-[68px] z-40 w-6 h-6 rounded-full bg-white border border-[#E6D5B8] shadow-sm text-[#8B5E0B] hover:bg-[#FAF7F2] hover:border-[#B87D14] flex items-center justify-center transition-colors cursor-pointer"
      >
        {isCollapsed ? (
          <ChevronRight className="w-3.5 h-3.5" />
        ) : (
          <ChevronLeft className="w-3.5 h-3.5" />
        )}
      </button>

      {/* Brand Header */}
      <div>
        <div className={`${theme.sidebar.brandBox} ${isCollapsed ? 'justify-center px-2' : ''}`}>
          <div className={`${theme.sidebar.brandRow} ${isCollapsed ? 'justify-center' : ''}`}>
            <img
              src="/cf-handlooms-logo.png"
              alt="CF Handlooms Official Logo"
              className={theme.sidebar.brandLogo}
            />
            {!isCollapsed && (
              <div className={theme.sidebar.brandTextWrap}>
                <div className={theme.sidebar.brandTitleRow}>
                  <span className={theme.sidebar.brandTitle}>
                    CF Handlooms
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Navigation Items */}
        <nav className={theme.sidebar.nav}>
          {!isCollapsed && (
            <div className={theme.sidebar.menuHeading}>
              Main Menu
            </div>
          )}
          {visibleNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id || (item.id === 'products' && activeTab === 'add-product');
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                title={isCollapsed ? item.label : undefined}
                className={`${theme.sidebar.itemBase} ${
                  isActive ? theme.sidebar.itemActive : theme.sidebar.itemIdle
                } ${isCollapsed ? 'justify-center !px-0' : ''}`}
              >
                <div className={theme.sidebar.itemLabelGroup}>
                  <Icon
                    className={`${theme.sidebar.iconBase} ${
                      isActive ? theme.sidebar.iconActive : theme.sidebar.iconIdle
                    }`}
                  />
                  {!isCollapsed && <span>{item.label}</span>}
                </div>
                {!isCollapsed && item.badge !== null && item.badge !== undefined && item.badge !== '' && (
                  <span
                    className={`${theme.sidebar.badgeBase} ${
                      isActive ? theme.sidebar.badgeActive : theme.sidebar.badgeIdle
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Footer Section: User Profile */}
      <div className={`${theme.sidebar.footer} ${isCollapsed ? 'justify-center px-2' : ''}`}>
        {/* User Access Identity Badge */}
        <div className={`${theme.sidebar.profileRow} ${isCollapsed ? 'justify-center' : 'justify-between'}`}>
          <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'gap-2.5 min-w-0'}`}>
            <div className={`${theme.sidebar.avatar} shrink-0`} title={isCollapsed ? user?.name || 'Admin' : undefined}>
              {(user?.name || 'CF').substring(0, 2).toUpperCase()}
            </div>
            {!isCollapsed && (
              <div className={theme.sidebar.profileInfo}>
                <p className={theme.sidebar.profileName}>{user?.name || 'Admin'}</p>
                <p className={theme.sidebar.profileRole}>{user?.role || 'CF Handlooms'}</p>
              </div>
            )}
          </div>
          {!isCollapsed && onLogout && (
            <button
              type="button"
              onClick={onLogout}
              className="p-1.5 rounded-lg border border-[#E6D5B8] bg-white hover:border-rose-300 hover:bg-rose-50 text-[#6E5D47] hover:text-rose-600 transition-colors cursor-pointer shrink-0"
              title="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
