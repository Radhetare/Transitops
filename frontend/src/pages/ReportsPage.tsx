import React, { useState, useEffect } from 'react';
import { reportService, api, ReportData } from '../services/api';
import { 
  FileBarChartIcon, DownloadIcon, Loader2Icon, 
  AlertCircleIcon, ShieldCheckIcon, ShieldAlertIcon 
} from 'lucide-react';
import { showToast } from '../utils/toast';
import { TableSkeleton, EmptyState } from '../components/FeedbackStates';

export function ReportsPage() {
  const [reports, setReports] = useState<ReportData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [exporting, setExporting] = useState(false);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const data = await reportService.getData();
      setReports(data);
      setError('');
    } catch (err: any) {
      console.error(err);
      setError('Failed to load fleet reports.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleExportCSV = async () => {
    setExporting(true);
    try {
      const response = await api.get('/reports/export-csv', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'transitops_fleet_report.csv');
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
      showToast('Fleet reports exported to CSV successfully!', 'success');
    } catch (err) {
      console.error(err);
      showToast('Failed to export CSV report.', 'error');
    } finally {
      setExporting(false);
    }
  };

  return (
    <main className="min-w-0 flex-1 overflow-y-auto bg-[#f7f8fa]">
      <div className="mx-auto max-w-[1540px] px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
        
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500">Fleet Operations</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-[-0.04em] text-slate-950 sm:text-[28px]">
              Reports & fleet analytics
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Analyze fleet financial health, ROI, operational costs, and fuel efficiency metrics.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleExportCSV}
              disabled={exporting || loading}
              className="flex h-9 items-center gap-2 rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 disabled:opacity-50"
            >
              {exporting ? (
                <Loader2Icon className="h-4 w-4 animate-spin" />
              ) : (
                <DownloadIcon className="h-4 w-4" />
              )}
              Export CSV
            </button>
            <button
              type="button"
              disabled
              className="relative flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-400 shadow-sm transition cursor-not-allowed opacity-75"
            >
              <DownloadIcon className="h-4 w-4 text-slate-350" />
              Export PDF
              <span className="absolute -top-2 -right-1 rounded-full bg-slate-150 border border-slate-200 px-1.5 py-0.5 text-[8px] font-bold text-slate-650 uppercase tracking-wide">
                Coming Soon
              </span>
            </button>
          </div>
        </div>

        {/* Fleet Financial Overview Cards */}
        {!loading && !error && (
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Fleet Revenue</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                ₹{reports.reduce((acc, r) => acc + r.total_revenue, 0).toLocaleString()}
              </p>
              <p className="text-[11px] text-slate-400 mt-1">Sum of completed trip revenues</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Fleet Op-Cost</p>
              <p className="mt-2 text-2xl font-bold text-rose-600">
                ₹{reports.reduce((acc, r) => acc + r.total_operational_cost, 0).toLocaleString()}
              </p>
              <p className="text-[11px] text-slate-400 mt-1">Fuel + Maintenance + Expenses</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Fleet Net Profitability</p>
              {(() => {
                const revenue = reports.reduce((acc, r) => acc + r.total_revenue, 0);
                const cost = reports.reduce((acc, r) => acc + r.total_operational_cost, 0);
                const diff = revenue - cost;
                return (
                  <>
                    <p className={`mt-2 text-2xl font-bold ${diff >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                      ₹{diff.toLocaleString()}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-1">Revenue minus operational costs</p>
                  </>
                );
              })()}
            </div>
          </div>
        )}

        {/* Analytics Table */}
        <section className="mt-6 rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-6">
              <TableSkeleton />
            </div>
          ) : error ? (
            <div className="grid min-h-[240px] place-items-center p-6 text-center">
              <div>
                <AlertCircleIcon className="mx-auto h-8 w-8 text-rose-500" />
                <h3 className="mt-2 text-sm font-semibold text-slate-800">Connection Error</h3>
                <p className="mt-1 text-sm text-slate-500">{error}</p>
                <button
                  type="button"
                  onClick={fetchReports}
                  className="mt-4 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-600 hover:bg-blue-100"
                >
                  Retry
                </button>
              </div>
            </div>
          ) : reports.length === 0 ? (
            <div className="p-6">
              <EmptyState
                title="No analytics available"
                description="Once fleet vehicles, fuel logs, and trips are registered, operational efficiency calculations will appear here."
                icon={FileBarChartIcon}
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left min-w-[1000px]">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-semibold uppercase tracking-[0.06em] text-slate-400">
                    <th className="px-5 py-3">Vehicle Info</th>
                    <th className="px-3 py-3">Acquisition Cost</th>
                    <th className="px-3 py-3">Distance (km)</th>
                    <th className="px-3 py-3">Revenue</th>
                    <th className="px-3 py-3">Fuel Efficiency</th>
                    <th className="px-3 py-3">Operational Cost Breakup</th>
                    <th className="px-3 py-3">Total Op-Cost</th>
                    <th className="px-5 py-3 text-right">ROI</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {reports.map((r) => {
                    const roiPercent = r.roi * 100;
                    return (
                      <tr key={r.vehicle_id} className="hover:bg-slate-50/40 text-sm">
                        <td className="px-5 py-3.5 text-slate-900 font-semibold">
                          <div>{r.registration_number}</div>
                          <div className="text-[11px] text-slate-400">{r.model} ({r.type})</div>
                        </td>
                        <td className="px-3 py-3.5 text-slate-600">
                          ₹{r.acquisition_cost.toLocaleString()}
                        </td>
                        <td className="px-3 py-3.5 text-slate-600">
                          {r.total_distance.toLocaleString()} km
                        </td>
                        <td className="px-3 py-3.5 text-emerald-600 font-medium">
                          ₹{r.total_revenue.toLocaleString()}
                        </td>
                        <td className="px-3 py-3.5 text-slate-600">
                          {r.fuel_efficiency > 0 ? (
                            <span className="font-semibold text-slate-800">{r.fuel_efficiency} km/L</span>
                          ) : (
                            <span className="text-slate-400">No logs</span>
                          )}
                          <div className="text-[10px] text-slate-400">Refueled: {r.total_fuel_liters} L</div>
                        </td>
                        <td className="px-3 py-3.5 text-[11px] text-slate-500">
                          <div>Fuel: ₹{r.total_fuel_cost.toLocaleString()}</div>
                          <div>Maint: ₹{r.total_maintenance_cost.toLocaleString()}</div>
                          <div>Exp: ₹{r.total_other_expenses.toLocaleString()}</div>
                        </td>
                        <td className="px-3 py-3.5 text-rose-600 font-medium">
                          ₹{r.total_operational_cost.toLocaleString()}
                        </td>
                        <td className="px-5 py-3.5 text-right font-bold">
                          <div className="flex items-center justify-end gap-1.5">
                            <span className={roiPercent >= 0 ? 'text-emerald-600' : 'text-rose-600'}>
                              {roiPercent >= 0 ? '+' : ''}{roiPercent.toFixed(2)}%
                            </span>
                            {roiPercent >= 0 ? (
                              <ShieldCheckIcon className="h-4 w-4 text-emerald-600 shrink-0" />
                            ) : (
                              <ShieldAlertIcon className="h-4 w-4 text-rose-500 shrink-0" />
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

      </div>
    </main>
  );
}
