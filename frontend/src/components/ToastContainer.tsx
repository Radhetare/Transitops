import React, { useState, useEffect } from 'react';
import { CheckCircle2Icon, AlertCircleIcon, InfoIcon, XIcon } from 'lucide-react';
import { ToastEventDetail, ToastType } from '../utils/toast';

interface ActiveToast extends ToastEventDetail {
  id: number;
}

export function ToastContainer() {
  const [toasts, setToasts] = useState<ActiveToast[]>([]);

  useEffect(() => {
    let idCounter = 0;
    
    const handleToastEvent = (e: Event) => {
      const customEvent = e as CustomEvent<ToastEventDetail>;
      if (!customEvent.detail || !customEvent.detail.message) return;

      const newToast: ActiveToast = {
        id: ++idCounter,
        message: customEvent.detail.message,
        type: customEvent.detail.type || 'success',
      };

      setToasts((prev) => [...prev, newToast]);

      // Remove after 4 seconds
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== newToast.id));
      }, 4000);
    };

    window.addEventListener('toast', handleToastEvent);
    return () => {
      window.removeEventListener('toast', handleToastEvent);
    };
  }, []);

  const removeToast = (id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const getToastStyles = (type: ToastType) => {
    switch (type) {
      case 'success':
        return {
          bg: 'bg-slate-900 border-slate-800 text-white',
          icon: <CheckCircle2Icon className="h-5 w-5 text-emerald-400 shrink-0" />,
        };
      case 'error':
        return {
          bg: 'bg-rose-950 border-rose-900 text-rose-100',
          icon: <AlertCircleIcon className="h-5 w-5 text-rose-400 shrink-0" />,
        };
      case 'warning':
        return {
          bg: 'bg-amber-950 border-amber-900 text-amber-100',
          icon: <AlertCircleIcon className="h-5 w-5 text-amber-400 shrink-0" />,
        };
      case 'info':
      default:
        return {
          bg: 'bg-slate-900 border-slate-800 text-white',
          icon: <InfoIcon className="h-5 w-5 text-blue-400 shrink-0" />,
        };
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {toasts.map((t) => {
        const styles = getToastStyles(t.type);
        return (
          <div
            key={t.id}
            className={`flex items-start justify-between gap-3 p-4 rounded-xl border shadow-2xl pointer-events-auto transition-all duration-300 transform translate-y-0 animate-in slide-in-from-bottom-5 fade-in duration-200 ${styles.bg}`}
            role="alert"
          >
            <div className="flex gap-3">
              {styles.icon}
              <p className="text-sm font-medium leading-5">{t.message}</p>
            </div>
            <button
              type="button"
              onClick={() => removeToast(t.id)}
              className="text-slate-400 hover:text-white rounded-lg p-0.5 outline-none"
              aria-label="Close notification"
            >
              <XIcon className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
