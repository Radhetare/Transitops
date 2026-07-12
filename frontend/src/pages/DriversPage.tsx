import React, { useState, useEffect } from 'react';
import { driverService, Driver } from '../services/api';
import { 
  UsersRoundIcon, PlusIcon, SearchIcon, PencilIcon, Trash2Icon, 
  Loader2Icon, AlertCircleIcon, XIcon, CheckCircle2Icon, ShieldAlertIcon 
} from 'lucide-react';
import { showToast } from '../utils/toast';
import { TableSkeleton, EmptyState, ConfirmDialog } from '../components/FeedbackStates';

export function DriversPage() {
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Dialog State
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingDriver, setEditingDriver] = useState<Driver | null>(null);
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  
  // Custom confirm delete state
  const [deleteDriverId, setDeleteDriverId] = useState<number | null>(null);

  // Form Fields
  const [name, setName] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [licenseCategory, setLicenseCategory] = useState('HEAVY');
  const [licenseExpiry, setLicenseExpiry] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [safetyScore, setSafetyScore] = useState(100);
  const [status, setStatus] = useState<'Available' | 'On Trip' | 'Off Duty' | 'Suspended'>('Available');

  const fetchDrivers = async () => {
    setLoading(true);
    try {
      const data = await driverService.getAll();
      setDrivers(data);
      setError('');
    } catch (err: any) {
      console.error(err);
      setError('Failed to fetch drivers list.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDrivers();
  }, []);

  const openAddDialog = () => {
    setEditingDriver(null);
    setName('');
    setLicenseNumber('');
    setLicenseCategory('HEAVY');
    setLicenseExpiry('');
    setContactNumber('');
    setSafetyScore(100);
    setStatus('Available');
    setFormError('');
    setIsDialogOpen(true);
  };

  const openEditDialog = (driver: Driver) => {
    setEditingDriver(driver);
    setName(driver.name);
    setLicenseNumber(driver.license_number);
    setLicenseCategory(driver.license_category);
    setLicenseExpiry(driver.license_expiry);
    setContactNumber(driver.contact_number);
    setSafetyScore(driver.safety_score);
    setStatus(driver.status);
    setFormError('');
    setIsDialogOpen(true);
  };

  const handleDeleteClick = (id: number) => {
    setDeleteDriverId(id);
  };

  const confirmDelete = async () => {
    if (deleteDriverId === null) return;
    try {
      await driverService.delete(deleteDriverId);
      showToast('Driver profile deleted successfully!', 'success');
      fetchDrivers();
    } catch (err: any) {
      showToast(err.response?.data?.detail || 'Failed to delete driver.', 'error');
    } finally {
      setDeleteDriverId(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitting(true);
    setFormError('');

    const payload: Driver = {
      name: name.trim(),
      license_number: licenseNumber.trim(),
      license_category: licenseCategory,
      license_expiry: licenseExpiry,
      contact_number: contactNumber.trim(),
      safety_score: Number(safetyScore),
      status,
    };

    try {
      if (editingDriver && editingDriver.id) {
        await driverService.update(editingDriver.id, payload);
        showToast('Driver profile updated successfully!', 'success');
      } else {
        await driverService.create(payload);
        showToast('Driver registered successfully!', 'success');
      }
      setIsDialogOpen(false);
      fetchDrivers();
    } catch (err: any) {
      console.error(err);
      setFormError(err.response?.data?.detail || 'Failed to save driver profile.');
      showToast('Failed to save driver profile. Please verify input fields.', 'error');
    } finally {
      setFormSubmitting(false);
    }
  };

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

  const filteredDrivers = drivers.filter((d) => {
    const matchesSearch = 
      d.name.toLowerCase().includes(search.toLowerCase()) ||
      d.license_number.toLowerCase().includes(search.toLowerCase()) ||
      d.contact_number.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter ? d.status === statusFilter : true;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    const base = 'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold';
    switch (status) {
      case 'Available':
        return `${base} bg-emerald-50 text-emerald-700`;
      case 'On Trip':
        return `${base} bg-blue-50 text-blue-700`;
      case 'Off Duty':
        return `${base} bg-slate-100 text-slate-700`;
      case 'Suspended':
        return `${base} bg-rose-50 text-rose-700`;
      default:
        return `${base} bg-slate-50 text-slate-505`;
    }
  };

  const getSafetyScoreColor = (score: number) => {
    if (score >= 90) return 'text-emerald-600 font-bold';
    if (score >= 75) return 'text-amber-600 font-bold';
    return 'text-rose-600 font-bold';
  };

  return (
    <main className="min-w-0 flex-1 overflow-y-auto bg-[#f7f8fa]">
      <div className="mx-auto max-w-[1540px] px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
        
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500">Fleet Operations</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-[-0.04em] text-slate-950 sm:text-[28px]">
              Driver directory
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Manage driver profiles, credentials, license validity, safety scores, and status.
            </p>
          </div>
          <button
            type="button"
            onClick={openAddDialog}
            className="flex h-9 items-center gap-2 rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            <PlusIcon className="h-4 w-4" />
            Add driver
          </button>
        </div>

        {/* Stats Strip */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-medium text-slate-500">Total Drivers</p>
            <p className="mt-2 text-xl font-semibold text-slate-950">{drivers.length}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-medium text-slate-500">Active Duty (Available/On Trip)</p>
            <p className="mt-2 text-xl font-semibold text-emerald-600">
              {drivers.filter(d => d.status === 'Available' || d.status === 'On Trip').length}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-medium text-slate-500">Suspended</p>
            <p className="mt-2 text-xl font-semibold text-rose-600">
              {drivers.filter(d => d.status === 'Suspended').length}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-medium text-slate-500">Expired Licenses</p>
            <p className="mt-2 text-xl font-semibold text-amber-600">
              {drivers.filter(d => isLicenseExpired(d.license_expiry)).length}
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
                placeholder="Search drivers by name, license number, or phone..."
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
                <option value="Available">Available</option>
                <option value="On Trip">On Trip</option>
                <option value="Off Duty">Off Duty</option>
                <option value="Suspended">Suspended</option>
              </select>
            </div>
          </div>
        </div>

        {/* Drivers List Table */}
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
                  onClick={fetchDrivers}
                  className="mt-4 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-600 hover:bg-blue-100"
                >
                  Retry
                </button>
              </div>
            </div>
          ) : filteredDrivers.length === 0 ? (
            <div className="p-6">
              <EmptyState
                title="No drivers found"
                description="Get started by registering your transport drivers or adjust filters."
                actionLabel="Register driver"
                onAction={openAddDialog}
                icon={UsersRoundIcon}
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left min-w-[850px]">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-semibold uppercase tracking-[0.06em] text-slate-400">
                    <th className="px-5 py-3">Driver Name</th>
                    <th className="px-3 py-3">License Number</th>
                    <th className="px-3 py-3">Category</th>
                    <th className="px-3 py-3">License Expiry</th>
                    <th className="px-3 py-3">Contact</th>
                    <th className="px-3 py-3">Safety Score</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="w-24 px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredDrivers.map((d) => {
                    const expired = isLicenseExpired(d.license_expiry);
                    return (
                      <tr key={d.id} className="hover:bg-slate-50/40 text-sm">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className="grid h-8 w-8 place-items-center rounded-full bg-slate-100 font-semibold text-slate-700 text-xs">
                              {d.name.split(' ').map(n => n[0]).join('')}
                            </div>
                            <span className="font-semibold text-slate-800">{d.name}</span>
                          </div>
                        </td>
                        <td className="px-3 py-3.5 text-slate-600 font-mono text-xs">{d.license_number}</td>
                        <td className="px-3 py-3.5 text-slate-600">
                          <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                            {d.license_category}
                          </span>
                        </td>
                        <td className="px-3 py-3.5">
                          <div className="flex items-center gap-1 text-slate-600">
                            <span>{d.license_expiry}</span>
                            {expired && (
                              <span className="inline-flex items-center gap-0.5 rounded-full bg-rose-50 px-1.5 py-0.5 text-[9px] font-bold text-rose-600">
                                <ShieldAlertIcon className="h-3 w-3" />
                                Expired
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-3 py-3.5 text-slate-600">{d.contact_number}</td>
                        <td className="px-3 py-3.5">
                          <span className={getSafetyScoreColor(d.safety_score)}>
                            {d.safety_score}%
                          </span>
                        </td>
                        <td className="px-3 py-3.5">
                          <span className={getStatusBadge(d.status)}>
                            {d.status}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditDialog(d)}
                              className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-blue-600"
                              title="Edit Profile"
                            >
                              <PencilIcon className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => d.id && handleDeleteClick(d.id)}
                              className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-rose-600"
                              title="Delete Profile"
                            >
                              <Trash2Icon className="h-4 w-4" />
                            </button>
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

        {/* Modal Dialog Form */}
        {isDialogOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
            <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <h2 className="text-lg font-bold text-slate-950">
                  {editingDriver ? 'Edit Driver' : 'Add Driver'}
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
                <div>
                  <label htmlFor="driver-name" className="text-xs font-semibold text-slate-700 block mb-1">
                    Driver Name*
                  </label>
                  <input
                    id="driver-name"
                    type="text"
                    required
                    placeholder="e.g. Alex Kumar"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="lic-num" className="text-xs font-semibold text-slate-700 block mb-1">
                      License Number*
                    </label>
                    <input
                      id="lic-num"
                      type="text"
                      required
                      placeholder="e.g. DL-1420200012345"
                      value={licenseNumber}
                      onChange={(e) => setLicenseNumber(e.target.value)}
                      className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 font-mono"
                    />
                  </div>
                  <div>
                    <label htmlFor="lic-cat" className="text-xs font-semibold text-slate-700 block mb-1">
                      License Category*
                    </label>
                    <select
                      id="lic-cat"
                      value={licenseCategory}
                      onChange={(e) => setLicenseCategory(e.target.value)}
                      className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-white"
                    >
                      <option value="HEAVY">HEAVY (HGV)</option>
                      <option value="LIGHT">LIGHT (LMV)</option>
                      <option value="MOTORCYCLE">MOTORCYCLE</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="lic-expiry" className="text-xs font-semibold text-slate-700 block mb-1">
                      License Expiry Date*
                    </label>
                    <input
                      id="lic-expiry"
                      type="date"
                      required
                      value={licenseExpiry}
                      onChange={(e) => setLicenseExpiry(e.target.value)}
                      className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                  <div>
                    <label htmlFor="drv-contact" className="text-xs font-semibold text-slate-700 block mb-1">
                      Contact Number*
                    </label>
                    <input
                      id="drv-contact"
                      type="text"
                      required
                      placeholder="e.g. +919876543210"
                      value={contactNumber}
                      onChange={(e) => setContactNumber(e.target.value)}
                      className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="safety-score" className="text-xs font-semibold text-slate-700 block mb-1">
                      Safety Score (%)*
                    </label>
                    <input
                      id="safety-score"
                      type="number"
                      required
                      min="0"
                      max="100"
                      value={safetyScore}
                      onChange={(e) => setSafetyScore(Number(e.target.value))}
                      className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                  <div>
                    <label htmlFor="drv-status" className="text-xs font-semibold text-slate-700 block mb-1">
                      Driver Status*
                    </label>
                    <select
                      id="drv-status"
                      value={status}
                      onChange={(e) => setStatus(e.target.value as any)}
                      className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-white"
                    >
                      <option value="Available">Available</option>
                      <option value="On Trip">On Trip</option>
                      <option value="Off Duty">Off Duty</option>
                      <option value="Suspended">Suspended</option>
                    </select>
                  </div>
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
                    Save driver
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
        
        <ConfirmDialog 
          isOpen={deleteDriverId !== null} 
          title="Delete Driver Profile?" 
          message="Are you sure you want to delete this driver profile? This action will permanently remove their record and all historical trip assignments from the system." 
          confirmLabel="Delete Driver"
          onConfirm={confirmDelete} 
          onCancel={() => setDeleteDriverId(null)} 
        />
      </div>
    </main>
  );
}
