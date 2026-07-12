import React from 'react';
import { FilePlus2Icon, SearchIcon } from 'lucide-react';
import { PageId } from '../components/Sidebar';
type PlaceholderPageProps = {
  page: Exclude<PageId, 'Dashboard'>;
};
const pageCopy: Record<
  Exclude<PageId, 'Dashboard'>,
  {
    title: string;
    description: string;
    action: string;
  }> =
{
  Vehicles: {
    title: 'Vehicle directory',
    description:
    'Track vehicle details, availability, inspections and compliance.',
    action: 'Add vehicle'
  },
  Drivers: {
    title: 'Driver directory',
    description:
    'Manage driver profiles, credentials, assignments and safety records.',
    action: 'Add driver'
  },
  Trips: {
    title: 'Trip dispatch',
    description: 'Plan, monitor and review active fleet movements.',
    action: 'Create trip'
  },
  Maintenance: {
    title: 'Maintenance center',
    description: 'Stay on top of preventative service and repair work.',
    action: 'Schedule service'
  },
  'Fuel Logs': {
    title: 'Fuel activity',
    description: 'Review fuel spend, consumption trends and fuel card records.',
    action: 'Add fuel log'
  },
  Expenses: {
    title: 'Expense tracking',
    description: 'Monitor operating spend across your fleet and teams.',
    action: 'Add expense'
  },
  Reports: {
    title: 'Reports',
    description:
    'Turn your operational fleet data into clear business decisions.',
    action: 'Create report'
  }
};
export function PlaceholderPage({ page }: PlaceholderPageProps) {
  const content = pageCopy[page];
  return (
    <main className="min-w-0 flex-1 overflow-y-auto bg-[#f7f8fa]">
      <div className="mx-auto max-w-[1540px] px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500">Operations</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-[-0.04em] text-slate-950 sm:text-[28px]">
              {content.title}
            </h1>
            <p className="mt-2 text-sm text-slate-500">{content.description}</p>
          </div>
          <button
            type="button"
            className="flex h-9 items-center gap-2 rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2">
            
            <FilePlus2Icon className="h-3.5 w-3.5" />
            {content.action}
          </button>
        </div>
        <section className="mt-6 rounded-xl border border-slate-200 bg-white shadow-sm shadow-slate-200/40">
          <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div className="h-5 w-32 rounded bg-slate-100" />
            <div className="relative">
              <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                aria-label={`Search ${page.toLowerCase()}`}
                placeholder={`Search ${page.toLowerCase()}...`}
                className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm outline-none placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100 sm:w-64" />
              
            </div>
          </div>
          <div className="grid min-h-[360px] place-items-center px-6 py-16 text-center">
            <div>
              <span className="mx-auto grid h-11 w-11 place-items-center rounded-xl bg-blue-50 text-blue-600">
                <FilePlus2Icon className="h-5 w-5" />
              </span>
              <h2 className="mt-4 text-sm font-semibold text-slate-800">
                Your {page.toLowerCase()} workspace is ready
              </h2>
              <p className="mx-auto mt-1.5 max-w-sm text-sm leading-6 text-slate-500">
                Data will appear here as your team starts adding and managing
                operational records.
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>);

}