import React from 'react';
import { NavPage } from '../types/library';

interface MobileNavProps {
  activePage: NavPage;
  onNavigate: (page: NavPage) => void;
  activeBorrowingsCount: number;
}

export const MobileNav: React.FC<MobileNavProps> = ({
  activePage,
  onNavigate,
  activeBorrowingsCount,
}) => {
  const isExploreActive = activePage === 'explore' || activePage === 'book-details' || activePage === 'categories';

  const items: Array<{
    id: NavPage;
    label: string;
    icon: string;
    active: boolean;
    badge?: number;
  }> = [
    { id: 'dashboard', label: 'Home', icon: 'dashboard', active: activePage === 'dashboard' },
    { id: 'explore', label: 'Explore', icon: 'explore', active: isExploreActive },
    {
      id: 'borrowings',
      label: 'Loans',
      icon: 'menu_book',
      active: activePage === 'borrowings',
      badge: activeBorrowingsCount,
    },
    { id: 'wishlist', label: 'Wishlist', icon: 'favorite', active: activePage === 'wishlist' },
    { id: 'profile', label: 'Profile', icon: 'person', active: activePage === 'profile' },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-surface-container-lowest border-t border-outline-variant/60 px-2 py-1.5 grid grid-cols-5 gap-1"
    >
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => onNavigate(item.id)}
          aria-current={item.active ? 'page' : undefined}
          className={`relative flex flex-col items-center justify-center min-h-[48px] rounded-md transition-colors duration-120 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary ${
            item.active ? 'text-primary' : 'text-on-surface-variant'
          }`}
        >
          <span
            className={`material-symbols-outlined text-[22px] ${
              item.active ? 'material-symbols-filled' : ''
            }`}
            aria-hidden="true"
          >
            {item.icon}
          </span>
          <span className="font-label text-label-sm">{item.label}</span>
          {typeof item.badge === 'number' && item.badge > 0 && (
            <span className="absolute top-1 right-3 min-w-4 h-4 px-1 rounded-full bg-secondary text-on-secondary text-[10px] font-label flex items-center justify-center tabular-nums">
              {item.badge}
            </span>
          )}
        </button>
      ))}
    </nav>
  );
};
