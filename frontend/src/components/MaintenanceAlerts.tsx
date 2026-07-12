import React from 'react';
import { AlertTriangleIcon, CalendarClockIcon, WrenchIcon } from 'lucide-react';
import { Vehicle, Driver } from '../services/api';

interface MaintenanceAlertsProps {
  vehicles: Vehicle[];
  drivers: Driver[];
}

export function MaintenanceAlerts({ vehicles = [], drivers = [] }: MaintenanceAlertsProps) {
  const isLicenseExpired = (expiryStr: string) => {
    if (!expiryStr) return false;
    try {
      const expiry = new Date(expiryStr);
      const current = new Date('2026-07-12'); // Fixed mock context date
      return expiry < current;
    } catch {
      return false;
    }
  };

  const alerts: Array<{
    title: string;
    message: string;
    tone: 'urgent' | 'soon' | 'planned';
    icon: any;
  }> = [];

  // 1. Check for expired licenses
  drivers.forEach(d => {
    if (isLicenseExpired(d.license_expiry)) {
      alerts.push({
        title: `Driver: ${d.name}`,
        message: `License expired on ${d.license_expiry}. Dispatch disabled.`,
        tone: 'urgent',
        icon: AlertTriangleIcon
      });
    } else if (d.status === 'Suspended') {
      alerts.push({
        title: `Suspended: ${d.name}`,
        message: `Driver status is Suspended. Dispatch disabled.`,
        tone: 'urgent',
        icon: AlertTriangleIcon
      });
    }
  });

  // 2. Check for vehicles in shop
  vehicles.forEach(v => {
    if (v.status === 'In Shop') {
      alerts.push({
        title: `Vehicle: ${v.registration_number}`,
        message: `${v.model} is currently In Shop for maintenance.`,
        tone: 'soon',
        icon: WrenchIcon
      });
    } else if (v.status === 'Retired') {
      alerts.push({
        title: `Retired: ${v.registration_number}`,
        message: `${v.model} is retired and hidden from dispatch selection.`,
        tone: 'planned',
        icon: CalendarClockIcon
      });
    }
  });

  const styles = {
    urgent: {
      icon: 'bg-rose-50 text-rose-600',
      badge: 'bg-rose-50 text-rose-700',
      label: 'Critical'
    },
    soon: {
      icon: 'bg-amber-50 text-amber-600',
      badge: 'bg-amber-50 text-amber-700',
      label: 'In Shop'
    },
    planned: {
      icon: 'bg-blue-50 text-blue-600',
      badge: 'bg-blue-50 text-blue-700',
      label: 'Retired'
    }
  };

  return (
    <section
      className="rounded-xl border border-slate-200 bg-white shadow-sm shadow-slate-200/40"
      aria-labelledby="maintenance-alerts-heading">
      
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
        <div>
          <div className="flex items-center gap-2">
            <h2
              id="maintenance-alerts-heading"
              className="text-sm font-semibold text-slate-900">
              
              Compliance & Fleet Alerts
            </h2>
            <span className="rounded-full bg-rose-50 px-1.5 py-0.5 text-[10px] font-semibold text-rose-700">
              {alerts.length}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-500">
            Action required to ensure fleet safety and regulatory compliance
          </p>
        </div>
      </div>
      <ul className="divide-y divide-slate-100 max-h-[350px] overflow-y-auto">
        {alerts.length === 0 ? (
          <li className="px-5 py-8 text-center text-xs text-slate-400">
            All systems normal. No active alerts.
          </li>
        ) : (
          alerts.map((alert, idx) => {
            const style = styles[alert.tone];
            const Icon = alert.icon;
            return (
              <li key={alert.title + idx} className="flex gap-3 px-5 py-3.5 sm:px-6">
                <span
                  className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg ${style.icon}`}>
                  
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <p className="text-xs font-semibold text-slate-800">
                      {alert.title}
                    </p>
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[9px] font-semibold ${style.badge}`}>
                      
                      {style.label}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">{alert.message}</p>
                </div>
              </li>
            );
          })
        )}
      </ul>
    </section>
  );
}