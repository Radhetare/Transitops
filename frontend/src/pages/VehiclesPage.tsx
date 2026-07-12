import React, { useState, useEffect } from 'react';
import { vehicleService, Vehicle } from '../services/api';
import { 
  CarFrontIcon, PlusIcon, SearchIcon, PencilIcon, Trash2Icon, 
  Loader2Icon, AlertCircleIcon, XIcon, CheckCircle2Icon 
} from 'lucide-react';
import { showToast } from '../utils/toast';
import { TableSkeleton, EmptyState, ConfirmDialog } from '../components/FeedbackStates';

export function VehiclesPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  // Dialog State
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  
  // Custom confirm delete state
  const [deleteVehicleId, setDeleteVehicleId] = useState<number | null>(null);
  
  // Form fields
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [model, setModel] = useState('');
  const [vehicleType, setVehicleType] = useState('Truck');
  const [maxLoadCapacity, setMaxLoadCapacity] = useState(1000);
  const [odometer, setOdometer] = useState(0);
  const [acquisitionCost, setAcquisitionCost] = useState(0);
  const [status, setStatus] = useState<'Available' | 'On Trip' | 'In Shop' | 'Retired'>('Available');

  const fetchVehicles = async () => {
    setLoading(true);
    try {
      const data = await vehicleService.getAll();
      setVehicles(data);
      setError('');
    } catch (err: any) {
      console.error(err);
      setError('Failed to fetch vehicles list.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVehicles();
  }, []);

  const openAddDialog = () => {
    setEditingVehicle(null);
    setRegistrationNumber('');
    setModel('');
    setVehicleType('Truck');
    setMaxLoadCapacity(1000);
    setOdometer(0);
    setAcquisitionCost(0);
    setStatus('Available');
    setFormError('');
    setIsDialogOpen(true);
  };

  const openEditDialog = (vehicle: Vehicle) => {
    setEditingVehicle(vehicle);
    setRegistrationNumber(vehicle.registration_number);
    setModel(vehicle.model);
    setVehicleType(vehicle.vehicle_type);
    setMaxLoadCapacity(vehicle.max_load_capacity);
    setOdometer(vehicle.odometer);
    setAcquisitionCost(vehicle.acquisition_cost);
    setStatus(vehicle.status);
    setFormError('');
    setIsDialogOpen(true);
  };

  const handleDeleteClick = (id: number) => {
    setDeleteVehicleId(id);
  };

  const confirmDelete = async () => {
    if (deleteVehicleId === null) return;
    try {
      await vehicleService.delete(deleteVehicleId);
      showToast('Vehicle deleted successfully!', 'success');
      fetchVehicles();
    } catch (err: any) {
      showToast(err.response?.data?.detail || 'Failed to delete vehicle.', 'error');
    } finally {
      setDeleteVehicleId(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitting(true);
    setFormError('');

    const payload: Vehicle = {
      registration_number: registrationNumber.trim(),
      model: model.trim(),
      vehicle_type: vehicleType,
      max_load_capacity: Number(maxLoadCapacity),
      odometer: Number(odometer),
      acquisition_cost: Number(acquisitionCost),
      status,
    };

    try {
      if (editingVehicle && editingVehicle.id) {
        await vehicleService.update(editingVehicle.id, payload);
        showToast('Vehicle details updated successfully!', 'success');
      } else {
        await vehicleService.create(payload);
        showToast('New vehicle registered successfully!', 'success');
      }
      setIsDialogOpen(false);
      fetchVehicles();
    } catch (err: any) {
      console.error(err);
      setFormError(err.response?.data?.detail || 'Failed to save vehicle. Check input values.');
      showToast('Failed to save vehicle. Please verify input fields.', 'error');
    } finally {
      setFormSubmitting(false);
    }
  };

  const filteredVehicles = vehicles.filter((v) => {
    const matchesSearch = 
      v.registration_number.toLowerCase().includes(search.toLowerCase()) ||
      v.model.toLowerCase().includes(search.toLowerCase()) ||
      v.vehicle_type.toLowerCase().includes(search.toLowerCase()) ||
      v.status.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter ? v.status === statusFilter : true;
    const matchesType = typeFilter ? v.vehicle_type === typeFilter : true;
    return matchesSearch && matchesStatus && matchesType;
  });

  const getStatusBadge = (status: string) => {
    const base = 'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold';
    switch (status) {
      case 'Available':
        return `${base} bg-emerald-50 text-emerald-700`;
      case 'On Trip':
        return `${base} bg-blue-50 text-blue-700`;
      case 'In Shop':
        return `${base} bg-amber-50 text-amber-700`;
      case 'Retired':
        return `${base} bg-slate-100 text-slate-700`;
      default:
        return `${base} bg-slate-50 text-slate-500`;
    }
  };

  // Unique vehicle types for filter list
  const vehicleTypes = Array.from(new Set(vehicles.map((v) => v.vehicle_type)));

  return (
    <main className="min-w-0 flex-1 overflow-y-auto bg-[#f7f8fa]">
      <div className="mx-auto max-w-[1540px] px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
        
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500">Fleet Operations</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-[-0.04em] text-slate-950 sm:text-[28px]">
              Vehicle registry
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Track vehicle details, status, mileage, and fleet properties.
            </p>
          </div>
          <button
            type="button"
            onClick={openAddDialog}
            className="flex h-9 items-center gap-2 rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            <PlusIcon className="h-4 w-4" />
            Add vehicle
          </button>
        </div>

        {/* Stats Strip */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-medium text-slate-500">Total Vehicles</p>
            <p className="mt-2 text-xl font-semibold text-slate-950">{vehicles.length}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-medium text-slate-500">Available</p>
            <p className="mt-2 text-xl font-semibold text-emerald-600">
              {vehicles.filter(v => v.status === 'Available').length}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-medium text-slate-500">On Trip</p>
            <p className="mt-2 text-xl font-semibold text-blue-600">
              {vehicles.filter(v => v.status === 'On Trip').length}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-medium text-slate-500">In Shop</p>
            <p className="mt-2 text-xl font-semibold text-amber-600">
              {vehicles.filter(v => v.status === 'In Shop').length}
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
                placeholder="Search vehicles by name, type, or registration..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm outline-none placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100"
              />
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <select
                aria-label="Filter by Status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs outline-none focus:border-blue-400 focus:bg-white"
              >
                <option value="">All Statuses</option>
                <option value="Available">Available</option>
                <option value="On Trip">On Trip</option>
                <option value="In Shop">In Shop</option>
                <option value="Retired">Retired</option>
              </select>
              <select
                aria-label="Filter by Type"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs outline-none focus:border-blue-400 focus:bg-white"
              >
                <option value="">All Types</option>
                {vehicleTypes.map((type) => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Table */}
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
                  onClick={fetchVehicles}
                  className="mt-4 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-600 hover:bg-blue-100"
                >
                  Retry
                </button>
              </div>
            </div>
          ) : filteredVehicles.length === 0 ? (
            <div className="p-6">
              <EmptyState
                title="No vehicles found"
                description="Get started by registering a transport vehicle or adjust filters."
                actionLabel="Register vehicle"
                onAction={openAddDialog}
                icon={CarFrontIcon}
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left min-w-[800px]">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-semibold uppercase tracking-[0.06em] text-slate-400">
                    <th className="px-5 py-3">Registration Number</th>
                    <th className="px-3 py-3">Model</th>
                    <th className="px-3 py-3">Type</th>
                    <th className="px-3 py-3">Max Load Capacity</th>
                    <th className="px-3 py-3">Odometer</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="px-3 py-3">Acquisition Cost</th>
                    <th className="w-24 px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredVehicles.map((v) => (
                    <tr key={v.id} className="hover:bg-slate-50/40 text-sm">
                      <td className="px-5 py-3.5 font-semibold text-slate-800">
                        {v.registration_number}
                      </td>
                      <td className="px-3 py-3.5 text-slate-600">{v.model}</td>
                      <td className="px-3 py-3.5 text-slate-500">{v.vehicle_type}</td>
                      <td className="px-3 py-3.5 text-slate-600 font-medium">
                        {v.max_load_capacity.toLocaleString()} kg
                      </td>
                      <td className="px-3 py-3.5 text-slate-600">
                        {v.odometer.toLocaleString()} km
                      </td>
                      <td className="px-3 py-3.5">
                        <span className={getStatusBadge(v.status)}>
                          {v.status}
                        </span>
                      </td>
                      <td className="px-3 py-3.5 text-slate-600 font-medium">
                        ₹{v.acquisition_cost.toLocaleString()}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditDialog(v)}
                            className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-blue-600"
                            title="Edit Vehicle"
                          >
                            <PencilIcon className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => v.id && handleDeleteClick(v.id)}
                            className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-rose-600"
                            title="Delete Vehicle"
                          >
                            <Trash2Icon className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Create/Edit Modal Dialog */}
        {isDialogOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
            <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <h2 className="text-lg font-bold text-slate-950">
                  {editingVehicle ? 'Edit Vehicle' : 'Add Vehicle'}
                </h2>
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
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="reg-num" className="text-xs font-semibold text-slate-700 block mb-1">
                      Registration Number*
                    </label>
                    <input
                      id="reg-num"
                      type="text"
                      required
                      placeholder="e.g. MH-12-PQ-1234"
                      value={registrationNumber}
                      onChange={(e) => setRegistrationNumber(e.target.value)}
                      className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                  <div>
                    <label htmlFor="veh-model" className="text-xs font-semibold text-slate-700 block mb-1">
                      Model / Name*
                    </label>
                    <input
                      id="veh-model"
                      type="text"
                      required
                      placeholder="e.g. Tata Ace"
                      value={model}
                      onChange={(e) => setModel(e.target.value)}
                      className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="veh-type" className="text-xs font-semibold text-slate-700 block mb-1">
                      Vehicle Type*
                    </label>
                    <input
                      id="veh-type"
                      type="text"
                      required
                      placeholder="e.g. Mini Truck, Van, Pickup"
                      value={vehicleType}
                      onChange={(e) => setVehicleType(e.target.value)}
                      className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                  <div>
                    <label htmlFor="max-capacity" className="text-xs font-semibold text-slate-700 block mb-1">
                      Max Load Capacity (kg)*
                    </label>
                    <input
                      id="max-capacity"
                      type="number"
                      required
                      min="1"
                      value={maxLoadCapacity}
                      onChange={(e) => setMaxLoadCapacity(Number(e.target.value))}
                      className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="veh-odometer" className="text-xs font-semibold text-slate-700 block mb-1">
                      Current Odometer (km)*
                    </label>
                    <input
                      id="veh-odometer"
                      type="number"
                      required
                      min="0"
                      value={odometer}
                      onChange={(e) => setOdometer(Number(e.target.value))}
                      className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                  <div>
                    <label htmlFor="acq-cost" className="text-xs font-semibold text-slate-700 block mb-1">
                      Acquisition Cost (INR)*
                    </label>
                    <input
                      id="acq-cost"
                      type="number"
                      required
                      min="0"
                      value={acquisitionCost}
                      onChange={(e) => setAcquisitionCost(Number(e.target.value))}
                      className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="veh-status" className="text-xs font-semibold text-slate-700 block mb-1">
                    Vehicle Status*
                  </label>
                  <select
                    id="veh-status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-white"
                  >
                    <option value="Available">Available</option>
                    <option value="On Trip">On Trip</option>
                    <option value="In Shop">In Shop</option>
                    <option value="Retired">Retired</option>
                  </select>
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
                    Save vehicle
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
        
        <ConfirmDialog 
          isOpen={deleteVehicleId !== null} 
          title="Delete Vehicle?" 
          message="Are you sure you want to delete this vehicle? This action will permanently remove all associated maintenance logs, fuel logs, expenses, and trip assignments." 
          confirmLabel="Delete Vehicle"
          onConfirm={confirmDelete} 
          onCancel={() => setDeleteVehicleId(null)} 
        />
      </div>
    </main>
  );
}
