import React from 'react';
import { XIcon, ShieldIcon, LaptopIcon, MoonIcon, SunIcon } from 'lucide-react';
import { authService } from '../services/api';
import { showToast } from '../utils/toast';

interface SettingsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveSettings: () => void;
}

export function SettingsDialog({ isOpen, onClose, onSaveSettings }: SettingsDialogProps) {
  const user = authService.getCurrentUser();

  const [localTheme, setLocalTheme] = React.useState(() => localStorage.getItem('transitops_theme') || 'light');
  const [localRefreshInterval, setLocalRefreshInterval] = React.useState(() => localStorage.getItem('transitops_refresh_interval') || '10s');
  const [localCompactSidebar, setLocalCompactSidebar] = React.useState(() => localStorage.getItem('transitops_compact_sidebar') === 'true');
  const [localNotificationsEnabled, setLocalNotificationsEnabled] = React.useState(() => localStorage.getItem('transitops_notifications_enabled') !== 'false');
  
  if (!isOpen) return null;

  const handleResetPreferences = () => {
    setLocalTheme('light');
    setLocalRefreshInterval('10s');
    setLocalCompactSidebar(false);
    setLocalNotificationsEnabled(true);
    showToast('App preferences restored to default!', 'success');
  };

  const handleSave = () => {
    localStorage.setItem('transitops_theme', localTheme);
    localStorage.setItem('transitops_refresh_interval', localRefreshInterval);
    localStorage.setItem('transitops_compact_sidebar', String(localCompactSidebar));
    localStorage.setItem('transitops_notifications_enabled', String(localNotificationsEnabled));
    
    showToast('Settings saved successfully!', 'success');
    onSaveSettings();
    onClose();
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
      <div className="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-150 z-10 font-sans">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-sm font-bold text-slate-900 leading-tight">Settings & Preferences</h2>
            <p className="text-xs text-slate-500">Configure application options and profile info</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-50 hover:text-slate-700 outline-none transition"
            aria-label="Close settings"
          >
            <XIcon className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Content */}
        <div className="mt-5 space-y-5 max-h-[380px] overflow-y-auto pr-1">
          {/* User Details section */}
          <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4">
            <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-3">User Profile</h3>
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-full bg-slate-800 text-white font-bold text-sm">
                {user?.name?.split(' ').map((n: string) => n[0]).join('').toUpperCase() || 'U'}
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900">{user?.name || 'TransitOps User'}</p>
                <p className="text-[10px] text-slate-500">{user?.email || 'user@transitops.com'}</p>
              </div>
              <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-[10px] font-semibold text-blue-700">
                <ShieldIcon className="h-3 w-3" />
                {user?.role || 'Staff'}
              </span>
            </div>
          </div>

          {/* System Settings */}
          <div className="space-y-4">
            <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-400">System Preferences</h3>
            
            {/* Theme Toggle */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <p className="text-xs font-bold text-slate-900">Application Theme</p>
                <p className="text-[10px] text-slate-500">Toggle light, dark or system aesthetics</p>
              </div>
              <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
                <button
                  type="button"
                  className={`rounded-md p-1 transition ${localTheme === 'light' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-400 hover:text-slate-800'}`}
                  title="Light mode"
                  onClick={() => setLocalTheme('light')}
                >
                  <SunIcon className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  className={`rounded-md p-1 transition ${localTheme === 'dark' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-400 hover:text-slate-800'}`}
                  title="Dark mode"
                  onClick={() => setLocalTheme('dark')}
                >
                  <MoonIcon className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  className={`rounded-md p-1 transition ${localTheme === 'system' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-400 hover:text-slate-800'}`}
                  title="System settings"
                  onClick={() => setLocalTheme('system')}
                >
                  <LaptopIcon className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Auto Refresh Toggles */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <p className="text-xs font-bold text-slate-900">Auto Refresh Interval</p>
                <p className="text-[10px] text-slate-500">Interval for fetching live backend metrics</p>
              </div>
              <select 
                aria-label="Select auto refresh interval"
                className="h-8 rounded-lg border border-slate-200 bg-slate-50 px-2 text-xs font-medium text-slate-700 outline-none focus:border-blue-500 focus:bg-white"
                value={localRefreshInterval}
                onChange={(e) => setLocalRefreshInterval(e.target.value)}
              >
                <option value="10s">Every 10 seconds</option>
                <option value="30s">Every 30 seconds</option>
                <option value="1m">Every 1 minute</option>
                <option value="manual">Manual only</option>
              </select>
            </div>

            {/* Compact Navigation toggle */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <p className="text-xs font-bold text-slate-900">Compact Navigation Sidebar</p>
                <p className="text-[10px] text-slate-500">Collapse sidebar list automatically on load</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={localCompactSidebar}
                  onChange={(e) => setLocalCompactSidebar(e.target.checked)}
                />
                <div className="w-8 h-4.5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-350 after:border after:rounded-full after:h-3.5 after:w-3.5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            {/* In-app Notifications toggle */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <p className="text-xs font-bold text-slate-900">Compliance & Alerts Notifications</p>
                <p className="text-[10px] text-slate-500">Push status alerts directly to in-app bell dropdown</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={localNotificationsEnabled}
                  onChange={(e) => setLocalNotificationsEnabled(e.target.checked)}
                />
                <div className="w-8 h-4.5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-350 after:border after:rounded-full after:h-3.5 after:w-3.5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
          </div>

          {/* Info section */}
          <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4">
            <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">Application Info</h3>
            <div className="grid grid-cols-2 gap-y-1.5 text-[10px] text-slate-600">
              <span className="font-semibold">Software Version:</span>
              <span className="text-right font-mono">v2.1.0-release</span>
              <span className="font-semibold">Database Engine:</span>
              <span className="text-right">SQLite 3 (SQLModel)</span>
              <span className="font-semibold">Build Target:</span>
              <span className="text-right">Vite / React SPAs</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={handleResetPreferences}
            className="text-xs font-semibold text-slate-500 hover:text-slate-800 transition outline-none"
          >
            Reset Defaults
          </button>
          
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 outline-none transition"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-lg shadow-blue-500/10 transition hover:bg-blue-700 outline-none"
            >
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
export default SettingsDialog;
