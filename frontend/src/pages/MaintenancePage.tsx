import React, { useState, useEffect } from 'react';
import { maintenanceService, vehicleService, Maintenance, Vehicle } from '../services/api';
import { 
  WrenchIcon, PlusIcon, SearchIcon, CheckCircle2Icon, Loader2Icon, 
  AlertCircleIcon, XIcon, CalendarIcon, DollarSignIcon
} from 'lucide-react';
import { showToast } from '../utils/toast';

export function MaintenancePage() {
  const [maintenances, setMaintenances] = useState<Maintenance[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Create Modal State
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  // Create Form Fields
  const [vehicleId, setVehicleId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [cost, setCost] = useState(1000);
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [status, setStatus] = useState<'Open' | 'In Progress' | 'Completed'>('Open');

  // Complete Modal State
  const [isCompleteOpen, setIsCompleteOpen] = useState(false);
  const [selectedMaintId, setSelectedMaintId] = useState<number | null>(null);
  const [finalCost, setFinalCost] = useState(0);
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [maintData, vehiclesData] = await Promise.all([
        maintenanceService.getAll(),
        vehicleService.getAll(),
      ]);
      setMaintenances(maintData);
      setVehicles(vehiclesData);
      setError('');
    } catch (err: any) {
      console.error(err);
      setError('Failed to fetch maintenance logs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openCreateDialog = () => {
    setVehicleId(vehicles[0]?.id?.toString() || '');
    setTitle('');
    setDescription('');
    setCost(2000);
    setStartDate(new Date().toISOString().split('T')[0]);
    setStatus('Open');
    setFormError('');
    setIsCreateOpen(true);
  };

  const handleCreate = async (e: React.FormEvent) => {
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
      title: title.trim(),
      description: description.trim(),
      cost: Number(cost),
      start_date: startDate,
      status,
    };

    try {
      await maintenanceService.create(payload as any);
      showToast('Maintenance service scheduled successfully! Vehicle status updated to In Shop.', 'success');
      setIsCreateOpen(false);
      fetchData();
    } catch (err: any) {
      console.error(err);
      setFormError(err.response?.data?.detail || 'Failed to schedule maintenance.');
      showToast('Failed to schedule maintenance. Please verify inputs.', 'error');
    } finally {
      setFormSubmitting(false);
    }
  };

  const openCompleteDialog = (maint: Maintenance) => {
    setSelectedMaintId(maint.id || null);
    setFinalCost(maint.cost);
    setEndDate(new Date().toISOString().split('T')[0]);
    setFormError('');
    setIsCompleteOpen(true);
  };

  const handleComplete = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMaintId) return;

    setFormSubmitting(true);
    setFormError('');

    try {
      await maintenanceService.complete(selectedMaintId, {
        cost: Number(finalCost),
        end_date: endDate,
      });
      showToast('Maintenance ticket closed and completed! Vehicle status set to Available.', 'success');
      setIsCompleteOpen(false);
      fetchData();
    } catch (err: any) {
      console.error(err);
      setFormError(err.response?.data?.detail || 'Failed to complete maintenance.');
      showToast('Failed to complete maintenance. Please verify input fields.', 'error');
    } finally {
      setFormSubmitting(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const base = 'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold';
    switch (status) {
      case 'Open':
        return `${base} bg-rose-50 text-rose-700`;
      case 'In Progress':
        return `${base} bg-amber-50 text-amber-700`;
      case 'Completed':
        return `${base} bg-emerald-50 text-emerald-700`;
      default:
        return `${base} bg-slate-50 text-slate-500`;
    }
  };

  const filteredMaint = maintenances.filter((m) => {
    const veh = vehicles.find(v => v.id === m.vehicle_id);
    const matchesSearch = 
      m.title.toLowerCase().includes(search.toLowerCase()) ||
      m.description.toLowerCase().includes(search.toLowerCase()) ||
      (veh && veh.registration_number.toLowerCase().includes(search.toLowerCase()));
    const matchesStatus = statusFilter ? m.status === statusFilter : true;
    return matchesSearch && matchesStatus;
  });

  return (
    <main className="min-w-0 flex-1 overflow-y-auto bg-[#f7f8fa]">
      <div className="mx-auto max-w-[1540px] px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
        
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500">Fleet Operations</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-[-0.04em] text-slate-950 sm:text-[28px]">
              Maintenance center
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Track inspections, mechanical issues, routine service, and repair expenses.
            </p>
          </div>
          <button
            type="button"
            onClick={openCreateDialog}
            className="flex h-9 items-center gap-2 rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            <PlusIcon className="h-4 w-4" />
            Schedule service
          </button>
        </div>

        {/* Stats strip */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-medium text-slate-500">Total Incidents</p>
            <p className="mt-2 text-xl font-semibold text-slate-950">{maintenances.length}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-medium text-slate-500">In Progress</p>
            <p className="mt-2 text-xl font-semibold text-amber-600">
              {maintenances.filter(m => m.status === 'In Progress').length}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-medium text-slate-500">Open Tickets</p>
            <p className="mt-2 text-xl font-semibold text-rose-600">
              {maintenances.filter(m => m.status === 'Open').length}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-medium text-slate-500">Total Spent</p>
            <p className="mt-2 text-xl font-semibold text-blue-600">
              ₹{maintenances.reduce((acc, m) => acc + m.cost, 0).toLocaleString()}
            </p>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="mt-6 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="relative flex-1 max-w-md">
              <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search maintenance logs by issue or vehicle registration..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm outline-none placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100"
              />
            </div>
            <div className="flex items-center gap-3">
              <select
                aria-label="Filter by Status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs outline-none focus:border-blue-400 focus:bg-white"
              >
                <option value="">All Statuses</option>
                <option value="Open">Open</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>
        </div>

        {/* Maintenance Logs List */}
        <section className="mt-5 rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          {loading ? (
            <div className="grid min-h-[240px] place-items-center">
              <div className="flex flex-col items-center gap-2">
                <Loader2Icon className="h-8 w-8 animate-spin text-blue-600" />
                <span className="text-sm text-slate-500">Loading records...</span>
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
          ) : filteredMaint.length === 0 ? (
            <div className="grid min-h-[240px] place-items-center p-6 text-center">
              <div>
                <WrenchIcon className="mx-auto h-8 w-8 text-slate-300" />
                <h3 className="mt-2 text-sm font-semibold text-slate-800">No records found</h3>
                <p className="mt-1 text-xs text-slate-500">Try scheduling a service or modifying search filters.</p>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left min-w-[850px]">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-semibold uppercase tracking-[0.06em] text-slate-400">
                    <th className="px-5 py-3">Vehicle</th>
                    <th className="px-3 py-3">Task Details</th>
                    <th className="px-3 py-3">Cost (INR)</th>
                    <th className="px-3 py-3">Start Date</th>
                    <th className="px-3 py-3">Completion Date</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="w-36 px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredMaint.map((m) => {
                    const veh = vehicles.find(v => v.id === m.vehicle_id);
                    return (
                      <tr key={m.id} className="hover:bg-slate-50/40 text-sm">
                        <td className="px-5 py-3.5 text-slate-900 font-semibold">
                          <div>{veh?.registration_number || m.vehicle_reg || 'Unknown'}</div>
                          <div className="text-[11px] text-slate-400">{veh?.model || 'Unknown model'}</div>
                        </td>
                        <td className="px-3 py-3.5 text-slate-600 max-w-xs">
                          <p className="font-semibold text-slate-800">{m.title}</p>
                          <p className="text-xs text-slate-500 line-clamp-2">{m.description}</p>
                        </td>
                        <td className="px-3 py-3.5 text-slate-800 font-medium">
                          ₹{m.cost.toLocaleString()}
                        </td>
                        <td className="px-3 py-3.5 text-slate-600">{m.start_date}</td>
                        <td className="px-3 py-3.5 text-slate-600">{m.end_date || '--'}</td>
                        <td className="px-3 py-3.5">
                          <span className={getStatusBadge(m.status)}>
                            {m.status}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          {m.status !== 'Completed' ? (
                            <button
                              type="button"
                              onClick={() => openCompleteDialog(m)}
                              className="inline-flex items-center gap-1 rounded bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-600 hover:bg-emerald-100"
                            >
                              <CheckCircle2Icon className="h-3 w-3" />
                              Complete
                            </button>
                          ) : (
                            <span className="text-xs text-slate-400">Archived</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Schedule Service Modal Dialog */}
        {isCreateOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
            <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <h2 className="text-lg font-bold text-slate-950">Schedule Fleet Maintenance</h2>
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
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

              <form onSubmit={handleCreate} className="mt-4 space-y-4">
                <div>
                  <label htmlFor="maint-veh" className="text-xs font-semibold text-slate-700 block mb-1">
                    Select Vehicle*
                  </label>
                  <select
                    id="maint-veh"
                    required
                    value={vehicleId}
                    onChange={(e) => setVehicleId(e.target.value)}
                    className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-white"
                  >
                    <option value="">-- Select Vehicle --</option>
                    {vehicles.filter(v => v.status !== 'Retired').map(v => (
                      <option key={v.id} value={v.id}>
                        {v.registration_number} ({v.model} - Status: {v.status})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="maint-title" className="text-xs font-semibold text-slate-700 block mb-1">
                    Service Title*
                  </label>
                  <input
                    id="maint-title"
                    type="text"
                    required
                    placeholder="e.g. 50,000km Engine Maintenance / Brake pad replacement"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label htmlFor="maint-desc" className="text-xs font-semibold text-slate-700 block mb-1">
                    Description / Issues*
                  </label>
                  <textarea
                    id="maint-desc"
                    required
                    rows={3}
                    placeholder="Enter detailed maintenance requirements..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 p-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 font-sans"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="maint-cost" className="text-xs font-semibold text-slate-700 block mb-1">
                      Estimated Cost (INR)*
                    </label>
                    <input
                      id="maint-cost"
                      type="number"
                      required
                      min="0"
                      value={cost}
                      onChange={(e) => setCost(Number(e.target.value))}
                      className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                  <div>
                    <label htmlFor="maint-date" className="text-xs font-semibold text-slate-700 block mb-1">
                      Start Date*
                    </label>
                    <input
                      id="maint-date"
                      type="date"
                      required
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="maint-status" className="text-xs font-semibold text-slate-700 block mb-1">
                    Initial Status
                  </label>
                  <select
                    id="maint-status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-white"
                  >
                    <option value="Open">Open</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>

                <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4 mt-6">
                  <button
                    type="button"
                    onClick={() => setIsCreateOpen(false)}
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
                    Schedule
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Complete Maintenance Dialog */}
        {isCompleteOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
            <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <h2 className="text-lg font-bold text-slate-950">Record Maintenance Completion</h2>
                <button
                  type="button"
                  onClick={() => setIsCompleteOpen(false)}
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

              <form onSubmit={handleComplete} className="mt-4 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="final-cost" className="text-xs font-semibold text-slate-700 block mb-1">
                      Final Maintenance Cost (INR)*
                    </label>
                    <input
                      id="final-cost"
                      type="number"
                      required
                      min="0"
                      value={finalCost}
                      onChange={(e) => setFinalCost(Number(e.target.value))}
                      className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                  <div>
                    <label htmlFor="end-date" className="text-xs font-semibold text-slate-700 block mb-1">
                      Completion Date*
                    </label>
                    <input
                      id="end-date"
                      type="date"
                      required
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4 mt-6">
                  <button
                    type="button"
                    onClick={() => setIsCompleteOpen(false)}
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
                    Complete Ticket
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
