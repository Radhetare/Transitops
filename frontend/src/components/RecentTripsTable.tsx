import React from 'react';
import { ChevronRightIcon } from 'lucide-react';
import { Trip } from '../services/api';

interface RecentTripsTableProps {
  trips: Array<Trip & { vehicle_reg?: string; driver_name?: string }>;
}

export function RecentTripsTable({ trips }: RecentTripsTableProps) {
  const getStatusBadge = (status: string) => {
    const base = 'inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold';
    switch (status) {
      case 'Draft':
        return `${base} bg-slate-100 text-slate-700`;
      case 'Dispatched':
        return `${base} bg-blue-50 text-blue-700`;
      case 'Completed':
        return `${base} bg-emerald-50 text-emerald-700`;
      case 'Cancelled':
        return `${base} bg-rose-50 text-rose-700`;
      default:
        return `${base} bg-slate-50 text-slate-500`;
    }
  };

  return (
    <section
      className="rounded-xl border border-slate-200 bg-white shadow-sm shadow-slate-200/40"
      aria-labelledby="recent-trips-heading">
      
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
        <div>
          <h2
            id="recent-trips-heading"
            className="text-sm font-semibold text-slate-900">
            
            Recent trips
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Latest dispatch activity across your fleet
          </p>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-[730px] w-full text-left">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-semibold uppercase tracking-[0.06em] text-slate-400">
              <th className="px-5 py-3 sm:px-6">Trip ID</th>
              <th className="px-3 py-3">Route</th>
              <th className="px-3 py-3">Vehicle</th>
              <th className="px-3 py-3">Driver</th>
              <th className="px-3 py-3">Status</th>
              <th className="px-3 py-3">Planned Distance</th>
            </tr>
          </thead>
          <tbody>
            {trips.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-8 text-center text-xs text-slate-500">
                  No recent trips recorded.
                </td>
              </tr>
            ) : (
              trips.map((trip) => (
                <tr
                  key={trip.id}
                  className="border-b border-slate-100 last:border-0 hover:bg-slate-50/60 text-xs"
                >
                  <td className="px-5 py-3.5 sm:px-6 font-semibold text-slate-800">
                    TRP-{trip.id}
                  </td>
                  <td className="px-3 py-3.5 text-slate-700">
                    <span className="font-medium">{trip.source}</span>
                    <span className="mx-1 text-slate-400">→</span>
                    <span className="font-medium">{trip.destination}</span>
                  </td>
                  <td className="px-3 py-3.5 text-slate-600">
                    {trip.vehicle_reg || 'Assigned vehicle'}
                  </td>
                  <td className="px-3 py-3.5 text-slate-600">
                    {trip.driver_name || 'Assigned driver'}
                  </td>
                  <td className="px-3 py-3.5">
                    <span className={getStatusBadge(trip.status)}>
                      {trip.status}
                    </span>
                  </td>
                  <td className="px-3 py-3.5 font-medium text-slate-600">
                    {trip.planned_distance} km
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}