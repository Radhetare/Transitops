import React from 'react';
import { Loader2Icon, AlertTriangleIcon, HelpCircleIcon, XIcon } from 'lucide-react';

// 1. Loading Skeleton Component
export function TableSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="w-full space-y-3.5 mt-4 animate-pulse">
      {/* Header bar */}
      <div className="h-10 bg-slate-200/70 rounded-xl w-full" />
      {/* Row list */}
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex gap-4 items-center justify-between p-4 rounded-xl border border-slate-100 bg-slate-50/50">
          <div className="h-4 bg-slate-200/80 rounded-md w-1/4" />
          <div className="h-4 bg-slate-200/80 rounded-md w-1/6" />
          <div className="h-4 bg-slate-200/80 rounded-md w-1/5" />
          <div className="h-4 bg-slate-200/80 rounded-md w-12" />
        </div>
      ))}
    </div>
  );
}

export function ChartSkeleton() {
  return (
    <div className="w-full h-64 p-5 rounded-xl border border-slate-200 bg-white animate-pulse flex flex-col justify-between">
      <div className="h-4 bg-slate-200 rounded w-1/3" />
      <div className="flex items-end gap-3 h-40">
        {[40, 60, 25, 75, 50, 90, 65].map((h, i) => (
          <div key={i} style={{ height: `${h}%` }} className="flex-1 bg-slate-150 rounded" />
        ))}
      </div>
      <div className="h-3 bg-slate-200 rounded w-1/4 self-center" />
    </div>
  );
}

// 2. Beautiful Empty State Component
interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: React.ComponentType<{ className?: string }>;
}

export function EmptyState({ title, description, actionLabel, onAction, icon: Icon }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center p-8 text-center rounded-2xl border border-dashed border-slate-200 bg-white py-12">
      {Icon ? (
        <div className="grid h-12 w-12 place-items-center rounded-full bg-slate-50 text-slate-400 mb-4 border border-slate-100">
          <Icon className="h-6 w-6" />
        </div>
      ) : (
        <div className="grid h-12 w-12 place-items-center rounded-full bg-slate-50 text-slate-400 mb-4 border border-slate-100">
          <HelpCircleIcon className="h-6 w-6" />
        </div>
      )}
      <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
      <p className="mt-1 text-xs text-slate-500 max-w-sm leading-relaxed">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow hover:bg-blue-700 outline-none transition"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

// 3. Custom Confirmation Dialog Component
interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  type?: 'danger' | 'warning' | 'info';
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  isOpen,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  type = 'danger',
  onConfirm,
  onCancel
}: ConfirmDialogProps) {
  if (!isOpen) return null;

  const getTypeStyles = () => {
    switch (type) {
      case 'danger':
        return {
          btn: 'bg-rose-600 hover:bg-rose-700 focus-visible:ring-rose-500 shadow-rose-600/10',
          icon: <AlertTriangleIcon className="h-6 w-6 text-rose-600" />,
          bgIcon: 'bg-rose-50 border-rose-100',
        };
      case 'warning':
        return {
          btn: 'bg-amber-600 hover:bg-amber-700 focus-visible:ring-amber-500 shadow-amber-600/10',
          icon: <AlertTriangleIcon className="h-6 w-6 text-amber-600" />,
          bgIcon: 'bg-amber-50 border-amber-100',
        };
      case 'info':
      default:
        return {
          btn: 'bg-blue-600 hover:bg-blue-700 focus-visible:ring-blue-500 shadow-blue-650/10',
          icon: <HelpCircleIcon className="h-6 w-6 text-blue-600" />,
          bgIcon: 'bg-blue-50 border-blue-100',
        };
    }
  };

  const styles = getTypeStyles();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <button
        type="button"
        className="absolute inset-0 bg-slate-950/45 backdrop-blur-sm transition-opacity"
        onClick={onCancel}
        aria-label="Close confirmation modal"
      />

      {/* Modal card */}
      <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-150 z-10">
        <div className="flex gap-4 items-start pb-4">
          <div className={`grid h-10 w-10 place-items-center rounded-full border shrink-0 ${styles.bgIcon}`}>
            {styles.icon}
          </div>
          <div className="space-y-1">
            <h2 className="text-sm font-bold text-slate-900 leading-tight">{title}</h2>
            <p className="text-xs text-slate-500 leading-normal">{message}</p>
          </div>
        </div>

        {/* Buttons */}
        <div className="mt-6 flex justify-end gap-2.5 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 outline-none transition"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`rounded-lg px-4 py-2 text-xs font-semibold text-white shadow-lg outline-none transition ${styles.btn}`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
