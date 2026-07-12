import React, { useEffect, useState, useRef } from 'react';
import {
  BellIcon,
  ChevronDownIcon,
  MenuIcon,
  LogOutIcon
} from 'lucide-react';
import { PageId } from './Sidebar';
import { authService } from '../services/api';

type TopBarProps = {
  page: PageId;
  onOpenMobileNavigation: () => void;
  onLogout: () => void;
  notificationCount?: number;
};

export function TopBar({ page, onOpenMobileNavigation, onLogout, notificationCount = 0 }: TopBarProps) {
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  
  const user = authService.getCurrentUser();
  const userName = user?.name || 'User';
  const userRole = user?.role || 'Staff';
  const initials = userName
    .split(' ')
    .map((n: string) => n[0])
    .join('')
    .toUpperCase();

  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setUserDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <header className="flex h-[68px] shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8 relative z-30">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileNavigation}
          className="grid h-9 w-9 place-items-center rounded-lg text-slate-600 outline-none hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-blue-600 lg:hidden"
          aria-label="Open navigation">
          <MenuIcon className="h-5 w-5" />
        </button>
        <div>
          <p className="text-sm font-medium text-slate-900">{page}</p>
          <p className="text-xs text-slate-400">Overview & operations</p>
        </div>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-3">
        {/* Dynamic Notification Bell */}
        <button
          type="button"
          className="relative grid h-9 w-9 place-items-center rounded-lg text-slate-500 outline-none transition hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-blue-600"
          aria-label={`Notifications, ${notificationCount} unread`}
          title={`Notifications: ${notificationCount} active alerts`}
        >
          <BellIcon className="h-[18px] w-[18px]" />
          {notificationCount > 0 && (
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-blue-600 ring-2 ring-white animate-pulse" />
          )}
        </button>

        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setUserDropdownOpen(!userDropdownOpen)}
            className="flex items-center gap-2 rounded-lg p-1.5 outline-none transition hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-blue-600"
            aria-label="Open account menu">
            
            <span className="grid h-8 w-8 place-items-center rounded-full bg-slate-800 text-xs font-semibold text-white">
              {initials}
            </span>
            <span className="hidden text-left sm:block">
              <span className="block text-xs font-medium leading-4 text-slate-800">
                {userName}
              </span>
              <span className="block text-[10px] text-slate-400">
                {userRole}
              </span>
            </span>
            <ChevronDownIcon className="hidden h-3.5 w-3.5 text-slate-400 sm:block" />
          </button>

          {userDropdownOpen && (
            <div className="absolute right-0 mt-1 w-48 rounded-lg border border-slate-200 bg-white py-1 shadow-lg ring-1 ring-black/5 animate-in fade-in slide-in-from-top-1 duration-100">
              <div className="border-b border-slate-100 px-4 py-2 text-xs text-slate-500">
                Logged in as <strong>{user?.email}</strong>
              </div>
              <button
                type="button"
                onClick={onLogout}
                className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 hover:text-slate-900"
              >
                <LogOutIcon className="h-4 w-4 text-slate-400" />
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}