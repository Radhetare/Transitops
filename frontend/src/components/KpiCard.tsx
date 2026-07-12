import React, { useState, useEffect } from 'react';
import { ArrowDownRightIcon, ArrowUpRightIcon, BoxIcon } from 'lucide-react';

type KpiCardProps = {
  label: string;
  value: string;
  detail: string;
  trend?: 'up' | 'down';
  icon: BoxIcon;
  tone?: 'blue' | 'green' | 'amber' | 'violet' | 'rose';
};

const toneClasses = {
  blue: 'bg-blue-50 text-blue-600',
  green: 'bg-emerald-50 text-emerald-600',
  amber: 'bg-amber-50 text-amber-600',
  violet: 'bg-violet-50 text-violet-600',
  rose: 'bg-rose-50 text-rose-600'
};

function useAnimatedCounter(targetValueStr: string, durationMs = 600) {
  // Extract number and suffix (e.g. "68.4%" -> number = 68.4, suffix = "%")
  const numericMatch = targetValueStr.match(/^([\d.]+)(.*)$/);
  if (!numericMatch) return targetValueStr;

  const targetNum = parseFloat(numericMatch[1]);
  const suffix = numericMatch[2] || '';
  const isFloat = numericMatch[1].includes('.');

  const [count, setCount] = useState(0);

  useEffect(() => {
    const start = 0;
    const end = targetNum;
    if (start === end) {
      setCount(end);
      return;
    }

    const totalFrames = Math.round(durationMs / 16);
    let frame = 0;

    const timer = setInterval(() => {
      frame++;
      const progress = frame / totalFrames;
      // Ease out quad
      const current = start + (end - start) * progress * (2 - progress);
      setCount(current);

      if (frame >= totalFrames) {
        clearInterval(timer);
        setCount(end);
      }
    }, 16);

    return () => clearInterval(timer);
  }, [targetNum, durationMs]);

  if (isNaN(targetNum)) return targetValueStr;
  return isFloat ? `${count.toFixed(1)}${suffix}` : `${Math.round(count)}${suffix}`;
}

export function KpiCard({
  label,
  value,
  detail,
  trend = 'up',
  icon: Icon,
  tone = 'blue'
}: KpiCardProps) {
  const isPositive = trend === 'up';
  const animatedValue = useAnimatedCounter(value);

  return (
    <article className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm shadow-slate-200/40 sm:p-5 hover:shadow-md hover:border-slate-350 transition duration-200">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[13px] font-medium text-slate-500">{label}</p>
        <span
          className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${toneClasses[tone]}`}>
          
          <Icon className="h-4 w-4" strokeWidth={2} />
        </span>
      </div>
      <p className="mt-3 text-2xl font-semibold tracking-[-0.04em] text-slate-950 font-mono">
        {animatedValue}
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
      </p>
    </article>
  );
}