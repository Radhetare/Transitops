import React from 'react';
import {
  BarChart3Icon,
  LayoutDashboardIcon,
  CarFrontIcon,
  UsersRoundIcon,
  ClipboardListIcon,
  WrenchIcon,
  FuelIcon,
  ReceiptTextIcon,
  FileBarChartIcon,
  Settings2Icon,
  ChevronLeftIcon
} from 'lucide-react';
import { authService } from '../services/api';

export type PageId =
  | 'Dashboard'
  | 'Vehicles'
  | 'Drivers'
  | 'Trips'
  | 'Maintenance'
  | 'Fuel Logs'
  | 'Expenses'
  | 'Reports';

type SidebarProps = {
  activePage: PageId;
  collapsed: boolean;
  mobile?: boolean;
  onPageChange: (page: PageId) => void;
  onToggle: () => void;
  maintenanceCount?: number;
  onOpenSettings?: () => void;
};

const navigation = [
  {
    label: 'Dashboard' as PageId,
    icon: LayoutDashboardIcon
  },
  {
    label: 'Vehicles' as PageId,
    icon: CarFrontIcon
  },
  {
    label: 'Drivers' as PageId,
    icon: UsersRoundIcon
  },
  {
    label: 'Trips' as PageId,
    icon: ClipboardListIcon
  },
  {
    label: 'Maintenance' as PageId,
    icon: WrenchIcon
  },
  {
    label: 'Fuel Logs' as PageId,
    icon: FuelIcon
  },
  {
    label: 'Expenses' as PageId,
    icon: ReceiptTextIcon
  },
  {
    label: 'Reports' as PageId,
    icon: FileBarChartIcon
  }
];

export function Sidebar({
  activePage,
  collapsed,
  mobile = false,
  onPageChange,
  onToggle,
  maintenanceCount = 0,
  onOpenSettings
}: SidebarProps) {
  const user = authService.getCurrentUser();
  const role = user?.role || 'Admin';

  const filteredNavigation = navigation.filter((item) => {
    if (role === 'Admin') return true;
    if (role === 'Fleet Manager') {
      return ['Dashboard', 'Vehicles', 'Drivers', 'Trips', 'Maintenance'].includes(item.label);
    }
    if (role === 'Safety Officer') {
      return ['Dashboard', 'Drivers', 'Maintenance', 'Reports'].includes(item.label);
    }
    if (role === 'Financial Analyst') {
      return ['Dashboard', 'Fuel Logs', 'Expenses', 'Reports'].includes(item.label);
    }
    return item.label === 'Dashboard';
  });

  return (
    <aside
      className={`${mobile ? 'flex h-[calc(100%-56px)] w-full' : 'hidden shrink-0 lg:flex'} flex-col border-r border-slate-200 bg-white px-3 py-5 transition-[width] duration-200 ${collapsed ? 'w-[76px]' : 'w-[244px]'}`}
      aria-label="Primary navigation">
      
      <div
        className={`mb-8 flex items-center ${collapsed ? 'justify-center' : 'px-2'}`}>
        <button
          type="button"
          onClick={onToggle}
          className="flex w-full items-center gap-2.5 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 group/logo"
          aria-label="Toggle sidebar panel"
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
          
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-blue-600 text-white shadow-sm shrink-0">
            <BarChart3Icon className="h-4 w-4" strokeWidth={2.4} />
          </span>
          {!collapsed && (
            <div className="flex flex-1 items-center justify-between min-w-0">
              <span className="text-[17px] font-semibold tracking-[-0.03em] text-slate-950 truncate">
                TransitOps
              </span>
              <ChevronLeftIcon className="h-3.5 w-3.5 text-slate-400 group-hover/logo:text-slate-600 transition ml-1 shrink-0" />
            </div>
          )}
        </button>
      </div>

      <nav className="flex-1 space-y-1">
        {!collapsed &&
        <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-400">
            Workspace
          </p>
        }
        {filteredNavigation.map(({ label, icon: Icon }) => {
          const isActive = activePage === label;
          return (
            <button
              key={label}
              type="button"
              onClick={() => onPageChange(label)}
              title={collapsed ? label : undefined}
              className={`group flex w-full items-center rounded-lg text-sm font-medium outline-none transition focus-visible:ring-2 focus-visible:ring-blue-600 ${collapsed ? 'justify-center px-0 py-2.5' : 'gap-3 px-3 py-2.5'} ${isActive ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950'}`}
              aria-current={isActive ? 'page' : undefined}>
              
              <Icon
                className={`h-[17px] w-[17px] shrink-0 ${isActive ? 'text-blue-600' : 'text-slate-400 group-hover:text-slate-600'}`} />
              
              {!collapsed && <span>{label}</span>}
              {!collapsed && label === 'Maintenance' && maintenanceCount > 0 &&
              <span className="ml-auto rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700">
                  {maintenanceCount}
                </span>
              }
            </button>);

        })}
      </nav>

      <div className="border-t border-slate-100 pt-4">
        <button
          type="button"
          onClick={onOpenSettings}
          className={`flex w-full items-center rounded-lg text-sm font-medium text-slate-600 outline-none transition hover:bg-slate-50 hover:text-slate-950 focus-visible:ring-2 focus-visible:ring-blue-600 ${collapsed ? 'justify-center py-2.5' : 'gap-3 px-3 py-2.5'}`}
          title={collapsed ? 'Settings' : undefined}
          aria-label="Open settings panel">
          
          <Settings2Icon className="h-[17px] w-[17px] text-slate-400" />
          {!collapsed && <span>Settings</span>}
        </button>
      </div>
    </aside>);
}