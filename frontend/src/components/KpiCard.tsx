import React from 'react';
import { ArrowDownRightIcon, ArrowUpRightIcon, BoxIcon } from 'lucide-react';
type KpiCardProps = {
  label: string;
  value: string;
  detail: string;
  trend?: 'up' | 'down';
  icon: BoxIcon;
  tone?: 'blue' | 'green' | 'amber' | 'violet';
};
const toneClasses = {
  blue: 'bg-blue-50 text-blue-600',
  green: 'bg-emerald-50 text-emerald-600',
  amber: 'bg-amber-50 text-amber-600',
  violet: 'bg-violet-50 text-violet-600'
};
export function KpiCard({
  label,
  value,
  detail,
  trend = 'up',
  icon: Icon,
  tone = 'blue'
}: KpiCardProps) {
  const isPositive = trend === 'up';
  return (
    <article className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm shadow-slate-200/40 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[13px] font-medium text-slate-500">{label}</p>
        <span
          className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${toneClasses[tone]}`}>
          
          <Icon className="h-4 w-4" strokeWidth={2} />
        </span>
      </div>
      <p className="mt-3 text-2xl font-semibold tracking-[-0.04em] text-slate-950">
        {value}
      </p>
      <p className="mt-2 flex items-center gap-1 text-xs text-slate-500">
        <span
          className={`flex items-center font-medium ${isPositive ? 'text-emerald-600' : 'text-rose-600'}`}>
          
          {isPositive ?
          <ArrowUpRightIcon className="h-3 w-3" /> :

          <ArrowDownRightIcon className="h-3 w-3" />
          }
          {detail}
        </span>
        <span className="hidden xl:inline">vs last week</span>
      </p>
    </article>);

}