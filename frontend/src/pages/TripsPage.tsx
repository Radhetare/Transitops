import React, { useState, useEffect } from 'react';
import { tripService, vehicleService, driverService, Trip, Vehicle, Driver } from '../services/api';
import { 
  ClipboardListIcon, PlusIcon, SearchIcon, PlayIcon, CheckCircle2Icon, XCircleIcon, 
  Loader2Icon, AlertCircleIcon, XIcon, ArrowRightLeftIcon, CalendarIcon, DollarSignIcon
} from 'lucide-react';
import { showToast } from '../utils/toast';
import { TableSkeleton, EmptyState, ConfirmDialog } from '../components/FeedbackStates';

export function TripsPage() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Create Trip Dialog State
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  
  // Custom confirm cancel state
  const [cancelTripId, setCancelTripId] = useState<number | null>(null);
  
  // Create Trip Form Fields
  const [source, setSource] = useState('');
  const [destination, setDestination] = useState('');
  const [vehicleId, setVehicleId] = useState('');
  const [driverId, setDriverId] = useState('');
  const [cargoWeight, setCargoWeight] = useState(100);
  const [plannedDistance, setPlannedDistance] = useState(10);

  // Complete Trip Dialog State
  const [isCompleteOpen, setIsCompleteOpen] = useState(false);
  const [selectedTripId, setSelectedTripId] = useState<number | null>(null);
  const [actualDistance, setActualDistance] = useState(0);
  const [revenue, setRevenue] = useState(0);
  const [fuelConsumed, setFuelConsumed] = useState('');
  const [fuelCost, setFuelCost] = useState('');

  const fetchData = async () => {
    setLoading(true);
    try {
      const [tripsData, vehiclesData, driversData] = await Promise.all([
        tripService.getAll(),
        vehicleService.getAll(),
        driverService.getAll(),
      ]);
      setTrips(tripsData);
      setVehicles(vehiclesData);
      setDrivers(driversData);
      setError('');
    } catch (err: any) {
      console.error(err);
      setError('Failed to fetch dispatch/trip logs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openCreateDialog = () => {
    setSource('');
    setDestination('');
    
    // Auto-select first available vehicle/driver
    const availVehicles = vehicles.filter(v => v.status === 'Available');
    const availDrivers = drivers.filter(d => d.status === 'Available' && !isDriverLicenseExpired(d.license_expiry));
    
    setVehicleId(availVehicles[0]?.id?.toString() || '');
    setDriverId(availDrivers[0]?.id?.toString() || '');
    setCargoWeight(500);
    setPlannedDistance(150);
    setFormError('');
    setIsCreateOpen(true);
  };

  const isDriverLicenseExpired = (expiryStr: string) => {
    if (!expiryStr) return false;
    try {
      const expiry = new Date(expiryStr);
      const current = new Date('2026-07-12'); // Fixed mock context date
      return expiry < current;
    } catch {
      return false;
    }
  };

  const handleCreateTrip = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitting(true);
    setFormError('');

    if (!vehicleId || !driverId) {
      setFormError('Please select an available vehicle and driver.');
      setFormSubmitting(false);
      return;
    }

    const payload = {
      source: source.trim(),
      destination: destination.trim(),
      vehicle_id: Number(vehicleId),
      driver_id: Number(driverId),
      cargo_weight: Number(cargoWeight),
      planned_distance: Number(plannedDistance),
      status: 'Draft',
    };

    try {
      await tripService.create(payload as any);
      showToast('Trip planned and saved as Draft!', 'success');
      setIsCreateOpen(false);
      fetchData();
    } catch (err: any) {
      console.error(err);
      setFormError(err.response?.data?.detail || 'Failed to create trip. Verify vehicle weight capacity.');
      showToast('Failed to create trip. Please verify capacity limits.', 'error');
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleDispatch = async (id: number) => {
    if (!window.confirm('Dispatch this trip? The vehicle and driver status will be set to On Trip.')) return;
    try {
      await tripService.dispatch(id);
      showToast('Trip dispatched successfully! Vehicle and driver are now On Trip.', 'success');
      fetchData();
    } catch (err: any) {
      showToast(err.response?.data?.detail || 'Failed to dispatch trip.', 'error');
    }
  };

  const openCompleteDialog = (trip: Trip) => {
    setSelectedTripId(trip.id || null);
    setActualDistance(trip.planned_distance);
    setRevenue(trip.planned_distance * 150); // Default placeholder revenue estimation
    setFuelConsumed('');
    setFuelCost('');
    setFormError('');
    setIsCompleteOpen(true);
  };

  const handleCompleteTrip = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTripId) return;

    setFormSubmitting(true);
    setFormError('');

    const payload = {
      actual_distance: Number(actualDistance),
      revenue: Number(revenue),
      fuel_consumed: fuelConsumed ? Number(fuelConsumed) : undefined,
      fuel_cost: fuelCost ? Number(fuelCost) : undefined,
    };

    try {
      await tripService.complete(selectedTripId, payload);
      showToast('Trip recorded as Completed successfully! Odometer and fuel logs updated.', 'success');
      setIsCompleteOpen(false);
      fetchData();
    } catch (err: any) {
      console.error(err);
      setFormError(err.response?.data?.detail || 'Failed to complete trip.');
      showToast('Failed to complete trip. Please check inputs.', 'error');
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleCancelClick = (id: number) => {
    setCancelTripId(id);
  };

  const confirmCancel = async () => {
    if (cancelTripId === null) return;
    try {
      await tripService.cancel(cancelTripId);
      showToast('Trip cancelled successfully. Vehicle and driver set to Available.', 'success');
      fetchData();
    } catch (err: any) {
      showToast(err.response?.data?.detail || 'Failed to cancel trip.', 'error');
    } finally {
      setCancelTripId(null);
    }
  };

  const getStatusBadge = (status: string) => {
    const base = 'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold';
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

  const filteredTrips = trips.filter((t) => {
    const matchesSearch = 
      t.source.toLowerCase().includes(search.toLowerCase()) ||
      t.destination.toLowerCase().includes(search.toLowerCase()) ||
      (t.vehicle_reg && t.vehicle_reg.toLowerCase().includes(search.toLowerCase())) ||
      (t.driver_name && t.driver_name.toLowerCase().includes(search.toLowerCase()));
    const matchesStatus = statusFilter ? t.status === statusFilter : true;
    return matchesSearch && matchesStatus;
  });

  // Fetch only Available vehicles/drivers to show in Add form
  const availableVehicles = vehicles.filter(v => v.status === 'Available');
  const availableDrivers = drivers.filter(d => d.status === 'Available' && !isDriverLicenseExpired(d.license_expiry));

  return (
    <main className="min-w-0 flex-1 overflow-y-auto bg-[#f7f8fa]">
      <div className="mx-auto max-w-[1540px] px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
        
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500">Fleet Operations</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-[-0.04em] text-slate-950 sm:text-[28px]">
              Trip dispatch center
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Create, dispatch, monitor, and record active delivery routes.
            </p>
          </div>
          <button
            type="button"
            onClick={openCreateDialog}
            className="flex h-9 items-center gap-2 rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            <PlusIcon className="h-4 w-4" />
            Create trip
          </button>
        </div>

        {/* Search & Filters */}
        <div className="mt-6 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="relative flex-1 max-w-md">
              <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search trips by route, vehicle, driver..."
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
                <option value="Draft">Draft</option>
                <option value="Dispatched">Dispatched</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
          </div>
        </div>

        {/* Trips Table */}
        <section className="mt-5 rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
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
                  onClick={fetchData}
                  className="mt-4 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-600 hover:bg-blue-100"
                >
                  Retry
                </button>
              </div>
            </div>
          ) : filteredTrips.length === 0 ? (
            <div className="p-6">
              <EmptyState
                title="No trips found"
                description="Plan a new transport route or adjust filters."
                actionLabel="Plan trip"
                onAction={openCreateDialog}
                icon={ClipboardListIcon}
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left min-w-[950px]">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-semibold uppercase tracking-[0.06em] text-slate-400">
                    <th className="px-5 py-3">Route (Source → Dest)</th>
                    <th className="px-3 py-3">Vehicle Assigned</th>
                    <th className="px-3 py-3">Driver</th>
                    <th className="px-3 py-3">Cargo Weight</th>
                    <th className="px-3 py-3">Distance (Planned/Actual)</th>
                    <th className="px-3 py-3">Revenue</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="px-3 py-3">Timestamps</th>
                    <th className="w-48 px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredTrips.map((t) => {
                    const veh = vehicles.find(v => v.id === t.vehicle_id);
                    const drv = drivers.find(d => d.id === t.driver_id);
                    return (
                      <tr key={t.id} className="hover:bg-slate-50/40 text-sm">
                        <td className="px-5 py-3.5 font-semibold text-slate-800">
                          <div className="flex items-center gap-2">
                            <span>{t.source}</span>
                            <span className="text-slate-400">→</span>
                            <span>{t.destination}</span>
                          </div>
                        </td>
                        <td className="px-3 py-3.5 text-slate-600">
                          <div>{veh?.registration_number || t.vehicle_reg || 'Unknown'}</div>
                          <div className="text-[11px] text-slate-400">{veh?.model || t.vehicle_model}</div>
                        </td>
                        <td className="px-3 py-3.5 text-slate-600">
                          {drv?.name || t.driver_name || 'Unknown'}
                        </td>
                        <td className="px-3 py-3.5 text-slate-600">
                          {t.cargo_weight} kg
                        </td>
                        <td className="px-3 py-3.5 text-slate-600">
                          {t.planned_distance} km / {t.actual_distance !== null && t.actual_distance !== undefined ? `${t.actual_distance} km` : '--'}
                        </td>
                        <td className="px-3 py-3.5 text-slate-600 font-medium">
                          {t.revenue !== null && t.revenue !== undefined ? `₹${t.revenue.toLocaleString()}` : '--'}
                        </td>
                        <td className="px-3 py-3.5">
                          <span className={getStatusBadge(t.status)}>
                            {t.status}
                          </span>
                        </td>
                        <td className="px-3 py-3.5 text-slate-600 text-[11px]">
                          <div>Start: {t.start_time ? new Date(t.start_time).toLocaleString() : '--'}</div>
                          <div>End: {t.end_time ? new Date(t.end_time).toLocaleString() : '--'}</div>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {t.status === 'Draft' && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => t.id && handleDispatch(t.id)}
                                  className="flex items-center gap-1 rounded bg-blue-50 px-2 py-1 text-xs font-semibold text-blue-600 hover:bg-blue-100"
                                >
                                  <PlayIcon className="h-3 w-3 fill-current" />
                                  Dispatch
                                </button>
                                <button
                                  type="button"
                                  onClick={() => t.id && handleCancelClick(t.id)}
                                  className="flex items-center gap-1 rounded bg-slate-50 px-2 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                                >
                                  Cancel
                                </button>
                              </>
                            )}
                            {t.status === 'Dispatched' && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => openCompleteDialog(t)}
                                  className="flex items-center gap-1 rounded bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-600 hover:bg-emerald-100"
                                >
                                  <CheckCircle2Icon className="h-3 w-3" />
                                  Complete
                                </button>
                                <button
                                  type="button"
                                  onClick={() => t.id && handleCancelClick(t.id)}
                                  className="flex items-center gap-1 rounded bg-rose-50 px-2 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-100"
                                >
                                  <XCircleIcon className="h-3 w-3" />
                                  Cancel
                                </button>
                              </>
                            )}
                            {(t.status === 'Completed' || t.status === 'Cancelled') && (
                              <span className="text-xs text-slate-400">Archived</span>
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

        {/* Create Trip Modal Dialog */}
        {isCreateOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
            <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <h2 className="text-lg font-bold text-slate-950">Plan Trip Dispatch</h2>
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

              <form onSubmit={handleCreateTrip} className="mt-4 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="trip-source" className="text-xs font-semibold text-slate-700 block mb-1">
                      Source Warehouse*
                    </label>
                    <input
                      id="trip-source"
                      type="text"
                      required
                      placeholder="e.g. Mumbai Hub"
                      value={source}
                      onChange={(e) => setSource(e.target.value)}
                      className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                  <div>
                    <label htmlFor="trip-dest" className="text-xs font-semibold text-slate-700 block mb-1">
                      Destination Outlet*
                    </label>
                    <input
                      id="trip-dest"
                      type="text"
                      required
                      placeholder="e.g. Pune DC"
                      value={destination}
                      onChange={(e) => setDestination(e.target.value)}
                      className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="trip-vehicle" className="text-xs font-semibold text-slate-700 block mb-1">
                      Assign Vehicle*
                    </label>
                    <select
                      id="trip-vehicle"
                      required
                      value={vehicleId}
                      onChange={(e) => setVehicleId(e.target.value)}
                      className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-white"
                    >
                      <option value="">-- Select Available Vehicle --</option>
                      {availableVehicles.map(v => (
                        <option key={v.id} value={v.id}>
                          {v.registration_number} ({v.model} - Cap: {v.max_load_capacity}kg)
                        </option>
                      ))}
                    </select>
                    {availableVehicles.length === 0 && (
                      <span className="text-[10px] text-rose-500 block mt-1">No available vehicles in fleet!</span>
                    )}
                  </div>
                  <div>
                    <label htmlFor="trip-driver" className="text-xs font-semibold text-slate-700 block mb-1">
                      Assign Driver*
                    </label>
                    <select
                      id="trip-driver"
                      required
                      value={driverId}
                      onChange={(e) => setDriverId(e.target.value)}
                      className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-white"
                    >
                      <option value="">-- Select Available Driver --</option>
                      {availableDrivers.map(d => (
                        <option key={d.id} value={d.id}>
                          {d.name} (Score: {d.safety_score}%)
                        </option>
                      ))}
                    </select>
                    {availableDrivers.length === 0 && (
                      <span className="text-[10px] text-rose-500 block mt-1">No available drivers on duty!</span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="cargo-weight" className="text-xs font-semibold text-slate-700 block mb-1">
                      Cargo Weight (kg)*
                    </label>
                    <input
                      id="cargo-weight"
                      type="number"
                      required
                      min="1"
                      value={cargoWeight}
                      onChange={(e) => setCargoWeight(Number(e.target.value))}
                      className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                  <div>
                    <label htmlFor="planned-dist" className="text-xs font-semibold text-slate-700 block mb-1">
                      Planned Route Distance (km)*
                    </label>
                    <input
                      id="planned-dist"
                      type="number"
                      required
                      min="1"
                      value={plannedDistance}
                      onChange={(e) => setPlannedDistance(Number(e.target.value))}
                      className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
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
                    Save trip
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Complete Trip Dialog */}
        {isCompleteOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
            <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <h2 className="text-lg font-bold text-slate-950">Record Trip Completion</h2>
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

              <form onSubmit={handleCompleteTrip} className="mt-4 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="actual-dist" className="text-xs font-semibold text-slate-700 block mb-1">
                      Actual Distance Travelled (km)*
                    </label>
                    <input
                      id="actual-dist"
                      type="number"
                      required
                      min="1"
                      value={actualDistance}
                      onChange={(e) => setActualDistance(Number(e.target.value))}
                      className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                  <div>
                    <label htmlFor="revenue-val" className="text-xs font-semibold text-slate-700 block mb-1">
                      Revenue Generated (INR)*
                    </label>
                    <input
                      id="revenue-val"
                      type="number"
                      required
                      min="0"
                      value={revenue}
                      onChange={(e) => setRevenue(Number(e.target.value))}
                      className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-3">
                  <p className="text-xs font-semibold text-slate-500 mb-2">Create Fuel Log (Optional)</p>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="fuel-cons" className="text-xs font-medium text-slate-700 block mb-1">
                        Fuel Consumed (Liters)
                      </label>
                      <input
                        id="fuel-cons"
                        type="number"
                        min="1"
                        placeholder="e.g. 45"
                        value={fuelConsumed}
                        onChange={(e) => setFuelConsumed(e.target.value)}
                        className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      />
                    </div>
                    <div>
                      <label htmlFor="fuel-cost-val" className="text-xs font-medium text-slate-700 block mb-1">
                        Fuel Cost (INR)
                      </label>
                      <input
                        id="fuel-cost-val"
                        type="number"
                        min="0"
                        placeholder="e.g. 4500"
                        value={fuelCost}
                        onChange={(e) => setFuelCost(e.target.value)}
                        className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      />
                    </div>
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
                    Complete Trip
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
        
        <ConfirmDialog
          isOpen={cancelTripId !== null}
          title="Cancel Trip?"
          message="Are you sure you want to cancel this trip? The assigned vehicle and driver statuses will immediately return to Available."
          confirmLabel="Cancel Trip"
          onConfirm={confirmCancel}
          onCancel={() => setCancelTripId(null)}
        />
      </div>
    </main>
  );
}
