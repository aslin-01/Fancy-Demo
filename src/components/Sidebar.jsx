import {
  LayoutDashboard,
  ShoppingBag,
  PackageCheck,
  ShieldCheck,
  RotateCcw,
  AlertTriangle,
  Tv,
  Tag
} from 'lucide-react';
import { theme } from '../theme';

export function Sidebar({ activeTab, setActiveTab, productCount, orderCount, returnsCount, lowStockCount, allowedPages }) {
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
      id: 'user-access',
      label: 'User Access',
      icon: ShieldCheck,
      badge: 'Roles',
    },
  ];

  const visibleNavItems = allowedPages && Array.isArray(allowedPages) && allowedPages.length > 0
    ? navItems.filter((item) => allowedPages.includes(item.id))
    : navItems;

  return (
    <aside className={theme.sidebar.container}>
      {/* Brand Header */}
      <div>
        <div className={theme.sidebar.brandBox}>
          <div className={theme.sidebar.brandRow}>
            <img
              src="/brand-logo-1.jpg"
              alt="CF Handlooms Official Logo"
              className={theme.sidebar.brandLogo}
            />
            <div className={theme.sidebar.brandTextWrap}>
              <div className={theme.sidebar.brandTitleRow}>
                <span className={theme.sidebar.brandTitle}>
                  CF Handlooms
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className={theme.sidebar.nav}>
          <div className={theme.sidebar.menuHeading}>
            Main Menu
          </div>
          {visibleNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id || (item.id === 'products' && activeTab === 'add-product');
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`${theme.sidebar.itemBase} ${
                  isActive ? theme.sidebar.itemActive : theme.sidebar.itemIdle
                }`}
              >
                <div className={theme.sidebar.itemLabelGroup}>
                  <Icon
                    className={`${theme.sidebar.iconBase} ${
                      isActive ? theme.sidebar.iconActive : theme.sidebar.iconIdle
                    }`}
                  />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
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
      <div className={theme.sidebar.footer}>
        {/* User Access Identity Badge */}
        <div className={theme.sidebar.profileRow}>
          <div className={theme.sidebar.avatar}>
            SA
          </div>
          <div className={theme.sidebar.profileInfo}>
            <p className={theme.sidebar.profileName}>Super Admin</p>
            <p className={theme.sidebar.profileRole}>CF Handlooms</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
