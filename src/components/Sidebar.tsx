import React from 'react';
import { NavPage, StudentProfile } from '../types/library';
import { AvatarImage } from './AvatarImage';

interface SidebarProps {
  activePage: NavPage;
  onNavigate: (page: NavPage) => void;
  activeBorrowingsCount: number;
  wishlistCount: number;
  profile: StudentProfile;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activePage,
  onNavigate,
  activeBorrowingsCount,
  wishlistCount,
  profile,
}) => {
  const isExploreActive = activePage === 'explore' || activePage === 'book-details';

  const navItems: Array<{
    id: NavPage;
    label: string;
    icon: string;
    active: boolean;
    badge?: number;
  }> = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: 'dashboard',
      active: activePage === 'dashboard',
    },
    {
      id: 'explore',
      label: 'Explore Books',
      icon: 'explore',
      active: isExploreActive,
    },
    {
      id: 'borrowings',
      label: 'My Borrowings',
      icon: 'menu_book',
      active: activePage === 'borrowings',
      badge: activeBorrowingsCount,
    },
    {
      id: 'wishlist',
      label: 'Wishlist',
      icon: 'favorite',
      active: activePage === 'wishlist',
      badge: wishlistCount > 0 ? wishlistCount : undefined,
    },
    {
      id: 'categories',
      label: 'Categories',
      icon: 'category',
      active: activePage === 'categories',
    },
    {
      id: 'profile',
      label: 'My Profile',
      icon: 'person',
      active: activePage === 'profile',
    },
  ];

  return (
    <aside className="hidden lg:flex lg:flex-col lg:w-[260px] lg:shrink-0 min-h-screen bg-primary text-on-primary p-gutter-lg justify-between sticky top-0 h-screen">
      <div className="flex flex-col gap-gutter-xl">
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className="flex items-center gap-3 text-left rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary-container"
        >
          <div className="w-10 h-10 rounded-md bg-secondary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-on-secondary text-[22px]" aria-hidden="true">
              local_library
            </span>
          </div>
          <div>
            <p className="font-headline text-headline-sm text-on-primary">BookNest India</p>
            <p className="font-body text-body-sm text-on-primary-container">{profile.college}</p>
          </div>
        </button>

        <nav aria-label="Main navigation" className="flex flex-col gap-1.5">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={item.active ? 'page' : undefined}
              className={`w-full flex items-center justify-between min-h-[44px] px-3.5 py-2.5 rounded-md font-label text-label-lg transition-colors duration-120 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary-container ${
                item.active
                  ? 'bg-secondary text-on-secondary'
                  : 'text-on-primary-container hover:bg-primary-container hover:text-on-primary'
              }`}
            >
              <span className="flex items-center gap-3 whitespace-nowrap">
                <span
                  className={`material-symbols-outlined text-[20px] ${
                    item.active ? 'material-symbols-filled' : ''
                  }`}
                  aria-hidden="true"
                >
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </span>
              {typeof item.badge === 'number' && (
                <span className="inline-flex items-center justify-center min-w-6 h-6 px-1.5 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm tabular-nums">
                  {item.badge}
                </span>
              )}
            </button>
          ))}
        </nav>
      </div>

      <button
        type="button"
        onClick={() => onNavigate('profile')}
        className="pt-gutter-md border-t border-on-primary-container/20 flex items-center gap-3 text-left hover:opacity-90 transition-opacity rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary-container"
      >
        <AvatarImage
          src={profile.avatarUrl}
          name={profile.name}
          className="w-10 h-10 rounded-full shrink-0 border border-on-primary-container/30"
        />
        <div className="min-w-0">
          <p className="font-label text-label-lg text-on-primary truncate">{profile.name}</p>
          <p className="font-body text-body-sm text-on-primary-container truncate">
            {profile.program} · {profile.semester}
          </p>
        </div>
      </button>
    </aside>
  );
};
