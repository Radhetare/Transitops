import React from 'react';
import { XIcon, UserIcon, ShieldIcon, HelpCircleIcon, CheckIcon } from 'lucide-react';
import { authService } from '../services/api';
import { showToast } from '../utils/toast';

interface SettingsDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SettingsDialog({ isOpen, onClose }: SettingsDialogProps) {
  const user = authService.getCurrentUser();
  
  if (!isOpen) return null;

  const handleResetPreferences = () => {
    showToast('App preferences restored to default!', 'success');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <button
        type="button"
        className="absolute inset-0 bg-slate-950/45 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        aria-label="Close modal backdrop"
      />

      {/* Dialog card */}
      <div className="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-150 z-10">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Settings & Profile</h2>
            <p className="text-xs text-slate-500">Manage account information and system settings</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-50 hover:text-slate-700 outline-none transition"
            aria-label="Close settings"
          >
            <XIcon className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="mt-5 space-y-6">
          {/* User Details section */}
          <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">User Profile</h3>
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-full bg-slate-800 text-white font-bold text-sm">
                {user?.name?.split(' ').map((n: string) => n[0]).join('').toUpperCase() || 'U'}
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">{user?.name || 'TransitOps User'}</p>
                <p className="text-xs text-slate-500">{user?.email || 'user@transitops.com'}</p>
              </div>
              <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700">
                <ShieldIcon className="h-3 w-3" />
                {user?.role || 'Staff'}
              </span>
            </div>
          </div>

          {/* System Settings */}
          <div className="space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">System Preferences</h3>
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <p className="text-sm font-medium text-slate-900">Dynamic Refresh Mode</p>
                <p className="text-xs text-slate-500">Auto-update dashboard indicators dynamically</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" defaultChecked className="sr-only peer" />
                <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <p className="text-sm font-medium text-slate-900">Compact Navigation</p>
                <p className="text-xs text-slate-500">Minimize sidebars automatically on load</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" />
                <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={handleResetPreferences}
            className="text-xs font-semibold text-slate-500 hover:text-slate-800 transition outline-none"
          >
            Reset Defaults
          </button>
          
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow transition hover:bg-blue-700 outline-none"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}
