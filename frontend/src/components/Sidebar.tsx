import React from 'react';
import {
  BarChart3Icon,
  CarFrontIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ClipboardListIcon,
  FileBarChartIcon,
  FuelIcon,
  LayoutDashboardIcon,
  ReceiptTextIcon,
  Settings2Icon,
  UsersRoundIcon,
  WrenchIcon,
  type LucideIcon } from
'lucide-react';
export type PageId =
'Dashboard' |
'Vehicles' |
'Drivers' |
'Trips' |
'Maintenance' |
'Fuel Logs' |
'Expenses' |
'Reports';
type SidebarProps = {
  activePage: PageId;
  collapsed: boolean;
  mobile?: boolean;
  onPageChange: (page: PageId) => void;
  onToggle: () => void;
  maintenanceCount?: number;
};
const navigation: Array<{
  label: PageId;
  icon: LucideIcon;
}> = [
{
  label: 'Dashboard',
  icon: LayoutDashboardIcon
},
{
  label: 'Vehicles',
  icon: CarFrontIcon
},
{
  label: 'Drivers',
  icon: UsersRoundIcon
},
{
  label: 'Trips',
  icon: ClipboardListIcon
},
{
  label: 'Maintenance',
  icon: WrenchIcon
},
{
  label: 'Fuel Logs',
  icon: FuelIcon
},
{
  label: 'Expenses',
  icon: ReceiptTextIcon
},
{
  label: 'Reports',
  icon: FileBarChartIcon
}];

export function Sidebar({
  activePage,
  collapsed,
  mobile = false,
  onPageChange,
  onToggle,
  maintenanceCount = 0
}: SidebarProps) {
  return (
    <aside
      className={`${mobile ? 'flex h-[calc(100%-56px)] w-full' : 'hidden shrink-0 lg:flex'} flex-col border-r border-slate-200 bg-white px-3 py-5 transition-[width] duration-200 ${collapsed ? 'w-[76px]' : 'w-[244px]'}`}
      aria-label="Primary navigation">
      
      <div
        className={`mb-8 flex items-center ${collapsed ? 'justify-center' : 'justify-between px-2'}`}>
        
        <button
          type="button"
          onClick={() => onPageChange('Dashboard')}
          className="flex items-center gap-2.5 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          aria-label="TransitOps dashboard">
          
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-blue-600 text-white shadow-sm">
            <BarChart3Icon className="h-4 w-4" strokeWidth={2.4} />
          </span>
          {!collapsed &&
          <span className="text-[17px] font-semibold tracking-[-0.03em] text-slate-950">
              TransitOps
            </span>
          }
        </button>
        {!collapsed &&
        <button
          type="button"
          onClick={onToggle}
          className="grid h-7 w-7 place-items-center rounded-md text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          aria-label="Collapse sidebar">
          
            <ChevronLeftIcon className="h-4 w-4" />
          </button>
        }
      </div>

      <nav className="flex-1 space-y-1">
        {!collapsed &&
        <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-400">
            Workspace
          </p>
        }
        {navigation.map(({ label, icon: Icon }) => {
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
          className={`flex w-full items-center rounded-lg text-sm font-medium text-slate-600 outline-none transition hover:bg-slate-50 hover:text-slate-950 focus-visible:ring-2 focus-visible:ring-blue-600 ${collapsed ? 'justify-center py-2.5' : 'gap-3 px-3 py-2.5'}`}
          title={collapsed ? 'Settings' : undefined}>
          
          <Settings2Icon className="h-[17px] w-[17px] text-slate-400" />
          {!collapsed && <span>Settings</span>}
        </button>
        {collapsed &&
        <button
          type="button"
          onClick={onToggle}
          className="mt-1 grid w-full place-items-center rounded-lg py-2.5 text-slate-400 outline-none transition hover:bg-slate-50 hover:text-slate-700 focus-visible:ring-2 focus-visible:ring-blue-600"
          aria-label="Expand sidebar">
          
            <ChevronRightIcon className="h-[17px] w-[17px]" />
          </button>
        }
      </div>
    </aside>);

}