import React from 'react';
import { MoreHorizontalIcon } from 'lucide-react';

interface VehicleStatusChartProps {
  statusData: {
    Available: number;
    'On Trip': number;
    'In Shop': number;
    Retired: number;
  };
}

export function VehicleStatusChart({ statusData }: VehicleStatusChartProps) {
  const available = statusData.Available || 0;
  const active = statusData['On Trip'] || 0;
  const inShop = statusData['In Shop'] || 0;
  const retired = statusData.Retired || 0;
  const total = available + active + inShop + retired;

  const dataItems = [
    { label: 'Active', value: active, color: '#2563eb' },
    { label: 'Available', value: available, color: '#10b981' },
    { label: 'In Shop', value: inShop, color: '#f59e0b' },
    { label: 'Retired', value: retired, color: '#94a3b8' },
  ];

  const radius = 41;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  // Calculate percentage of in-operation vehicles (Active + Available) vs total non-retired
  const nonRetiredTotal = available + active + inShop;
  const inOperationPercent = nonRetiredTotal > 0 
    ? Math.round(((active + available) / nonRetiredTotal) * 100) 
    : 0;

  return (
    <section
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/40 sm:p-6"
      aria-labelledby="status-heading">
      
      <div className="flex items-start justify-between">
        <div>
          <h2
            id="status-heading"
            className="text-sm font-semibold text-slate-900">
            
            Vehicle status
          </h2>
          <p className="mt-1 text-xs text-slate-500">{total} total vehicles</p>
        </div>
        <button
          type="button"
          className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          aria-label="More status options">
          
          <MoreHorizontalIcon className="h-4 w-4" />
        </button>
      </div>

      <div className="relative mx-auto mt-5 grid h-[150px] w-[150px] place-items-center">
        <svg
          viewBox="0 0 120 120"
          className="h-full w-full -rotate-90"
          aria-hidden="true">
          
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke="#f1f5f9"
            strokeWidth="13" />
          
          {total > 0 && dataItems.map((item) => {
            const length = (item.value / total) * circumference;
            const circle = (
              <circle
                key={item.label}
                cx="60"
                cy="60"
                r={radius}
                fill="none"
                stroke={item.color}
                strokeWidth="13"
                strokeDasharray={`${Math.max(length - 3, 0)} ${circumference - length + 3}`}
                strokeDashoffset={-offset}
                strokeLinecap="butt" />
            );

            offset += length;
            return circle;
          })}
        </svg>
        <div className="absolute text-center">
          <p className="text-2xl font-semibold tracking-[-0.05em] text-slate-950">
            {inOperationPercent}%
          </p>
          <p className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
            In operation
          </p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-3 border-t border-slate-100 pt-4">
        {dataItems.map((item) => (
          <div key={item.label} className="flex items-center gap-2">
            <span
              className="h-2 w-2 rounded-full"
              style={{
                backgroundColor: item.color
              }} />
            
            <span className="text-xs text-slate-500">{item.label}</span>
            <span className="ml-auto text-xs font-semibold text-slate-800">
              {item.value}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}