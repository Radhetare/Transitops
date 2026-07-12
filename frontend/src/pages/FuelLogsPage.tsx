import React, { useState, useEffect } from 'react';
import { fuelService, vehicleService, FuelLog, Vehicle } from '../services/api';
import { 
  FuelIcon, PlusIcon, SearchIcon, Loader2Icon, 
  AlertCircleIcon, XIcon, CalendarIcon, DollarSignIcon
} from 'lucide-react';
import { showToast } from '../utils/toast';

export function FuelLogsPage() {
  const [logs, setLogs] = useState<FuelLog[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  // Dialog State
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  // Form Fields
  const [vehicleId, setVehicleId] = useState('');
  const [liters, setLiters] = useState(20);
  const [cost, setCost] = useState(2000);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [fuelData, vehiclesData] = await Promise.all([
        fuelService.getAll(),
        vehicleService.getAll(),
      ]);
      setLogs(fuelData);
      setVehicles(vehiclesData);
      setError('');
    } catch (err: any) {
      console.error(err);
      setError('Failed to fetch fuel activity logs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openAddDialog = () => {
    setVehicleId(vehicles[0]?.id?.toString() || '');
    setLiters(30);
    setCost(3000);
    setDate(new Date().toISOString().split('T')[0]);
    setFormError('');
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitting(true);
    setFormError('');

    if (!vehicleId) {
      setFormError('Please select a vehicle.');
      setFormSubmitting(false);
      return;
    }

    const payload = {
      vehicle_id: Number(vehicleId),
      liters: Number(liters),
      cost: Number(cost),
      date,
    };

    try {
      await fuelService.create(payload as any);
      showToast('Fuel log added successfully!', 'success');
      setIsDialogOpen(false);
      fetchData();
    } catch (err: any) {
      console.error(err);
      setFormError(err.response?.data?.detail || 'Failed to submit fuel log.');
      showToast('Failed to log fuel. Please check input values.', 'error');
    } finally {
      setFormSubmitting(false);
    }
  };

  const filteredLogs = logs.filter((log) => {
    const veh = vehicles.find(v => v.id === log.vehicle_id);
    return (
      (veh && veh.registration_number.toLowerCase().includes(search.toLowerCase())) ||
      log.date.includes(search)
    );
  });

  return (
    <main className="min-w-0 flex-1 overflow-y-auto bg-[#f7f8fa]">
      <div className="mx-auto max-w-[1540px] px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
        
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500">Fleet Operations</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-[-0.04em] text-slate-950 sm:text-[28px]">
              Fuel activity logs
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Record and audit fuel transactions, purchase costs, and consumption rates.
            </p>
          </div>
          <button
            type="button"
            onClick={openAddDialog}
            className="flex h-9 items-center gap-2 rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            <PlusIcon className="h-4 w-4" />
            Add fuel log
          </button>
        </div>

        {/* Stats strip */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-medium text-slate-500">Total Fuel Logs</p>
            <p className="mt-2 text-xl font-semibold text-slate-950">{logs.length}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-medium text-slate-500">Total Liters Refueled</p>
            <p className="mt-2 text-xl font-semibold text-emerald-600">
              {logs.reduce((acc, l) => acc + l.liters, 0).toLocaleString()} L
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-medium text-slate-500">Total Fuel Cost</p>
            <p className="mt-2 text-xl font-semibold text-blue-600">
              ₹{logs.reduce((acc, l) => acc + l.cost, 0).toLocaleString()}
            </p>
          </div>
        </div>

        {/* Search */}
        <div className="mt-6 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="relative max-w-md">
            <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by vehicle registration (e.g. MH-12)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm outline-none placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>

        {/* Table */}
        <section className="mt-5 rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          {loading ? (
            <div className="grid min-h-[240px] place-items-center">
              <div className="flex flex-col items-center gap-2">
                <Loader2Icon className="h-8 w-8 animate-spin text-blue-600" />
                <span className="text-sm text-slate-500">Loading fuel activity...</span>
              </div>
            </div>
          ) : error ? (
            <div className="grid min-h-[240px] place-items-center p-6 text-center">
              <div>
                <AlertCircleIcon className="mx-auto h-8 w-8 text-rose-500" />
                <h3 className="mt-2 text-sm font-semibold text-slate-800">Connection Error</h3>
                <p className="mt-1 text-sm text-slate-500">{error}</p>
                <button
                  type="button"
                  onClick={fetchData}
                  className="mt-4 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-600 hover:bg-blue-100"
                >
                  Retry
                </button>
              </div>
            </div>
          ) : filteredLogs.length === 0 ? (
            <div className="grid min-h-[240px] place-items-center p-6 text-center">
              <div>
                <FuelIcon className="mx-auto h-8 w-8 text-slate-300" />
                <h3 className="mt-2 text-sm font-semibold text-slate-800">No fuel records found</h3>
                <p className="mt-1 text-xs text-slate-500">Create a fuel log to see consumption trends.</p>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left min-w-[650px]">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-semibold uppercase tracking-[0.06em] text-slate-400">
                    <th className="px-5 py-3">Vehicle</th>
                    <th className="px-3 py-3">Liters Refueled (L)</th>
                    <th className="px-3 py-3">Transaction Cost (INR)</th>
                    <th className="px-3 py-3">Log Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredLogs.map((log) => {
                    const veh = vehicles.find(v => v.id === log.vehicle_id);
                    return (
                      <tr key={log.id} className="hover:bg-slate-50/40 text-sm">
                        <td className="px-5 py-3.5 text-slate-900 font-semibold">
                          <div>{veh?.registration_number || log.vehicle_reg || 'Unknown'}</div>
                          <div className="text-[11px] text-slate-400">{veh?.model || 'Unknown model'}</div>
                        </td>
                        <td className="px-3 py-3.5 text-slate-600">
                          {log.liters.toLocaleString()} L
                        </td>
                        <td className="px-3 py-3.5 text-slate-900 font-medium">
                          ₹{log.cost.toLocaleString()}
                        </td>
                        <td className="px-3 py-3.5 text-slate-600">{log.date}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Modal Dialog Form */}
        {isDialogOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
            <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <h2 className="text-lg font-bold text-slate-950">Add Fuel Purchase Log</h2>
                <button
                  type="button"
                  onClick={() => setIsDialogOpen(false)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <XIcon className="h-5 w-5" />
                </button>
              </div>

              {formError && (
                <div className="mt-4 flex items-center gap-2 rounded-lg bg-rose-50 p-3 text-xs font-medium text-rose-600">
                  <AlertCircleIcon className="h-4 w-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                <div>
                  <label htmlFor="fuel-veh" className="text-xs font-semibold text-slate-700 block mb-1">
                    Select Vehicle*
                  </label>
                  <select
                    id="fuel-veh"
                    required
                    value={vehicleId}
                    onChange={(e) => setVehicleId(e.target.value)}
                    className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-white"
                  >
                    <option value="">-- Select Vehicle --</option>
                    {vehicles.filter(v => v.status !== 'Retired').map(v => (
                      <option key={v.id} value={v.id}>
                        {v.registration_number} ({v.model})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="fuel-liters" className="text-xs font-semibold text-slate-700 block mb-1">
                      Liters refueled*
                    </label>
                    <input
                      id="fuel-liters"
                      type="number"
                      required
                      min="1"
                      value={liters}
                      onChange={(e) => setLiters(Number(e.target.value))}
                      className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                  <div>
                    <label htmlFor="fuel-cost-input" className="text-xs font-semibold text-slate-700 block mb-1">
                      Total Cost (INR)*
                    </label>
                    <input
                      id="fuel-cost-input"
                      type="number"
                      required
                      min="0"
                      value={cost}
                      onChange={(e) => setCost(Number(e.target.value))}
                      className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="fuel-date" className="text-xs font-semibold text-slate-700 block mb-1">
                    Log Date*
                  </label>
                  <input
                    id="fuel-date"
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4 mt-6">
                  <button
                    type="button"
                    onClick={() => setIsDialogOpen(false)}
                    className="h-9 rounded-lg border border-slate-200 px-4 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={formSubmitting}
                    className="flex h-9 items-center gap-1.5 rounded-lg bg-blue-600 px-4 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                  >
                    {formSubmitting && <Loader2Icon className="h-3.5 w-3.5 animate-spin" />}
                    Add Log
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </main>
  );
}
