import React, { useState, useEffect } from 'react';
import { 
  ActivityIcon, CarFrontIcon, CircleGaugeIcon, RouteIcon, UsersRoundIcon, Loader2Icon, AlertCircleIcon 
} from 'lucide-react';
import { FleetUtilizationChart } from '../components/FleetUtilizationChart';
import { KpiCard } from '../components/KpiCard';
import { MaintenanceAlerts } from '../components/MaintenanceAlerts';
import { RecentTripsTable } from '../components/RecentTripsTable';
import { VehicleStatusChart } from '../components/VehicleStatusChart';
import { dashboardService, vehicleService, driverService, DashboardData, Vehicle, Driver } from '../services/api';

export function DashboardPage() {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [dash, vehs, drvs] = await Promise.all([
        dashboardService.getData(),
        vehicleService.getAll(),
        driverService.getAll(),
      ]);
      setDashboardData(dash);
      setVehicles(vehs);
      setDrivers(drvs);
      setError('');
    } catch (err: any) {
      console.error(err);
      setError('Failed to load dashboard metrics from server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <main className="min-w-0 flex-1 overflow-y-auto bg-[#f7f8fa]">
        <div className="grid h-[80vh] place-items-center">
          <div className="flex flex-col items-center gap-2">
            <Loader2Icon className="h-8 w-8 animate-spin text-blue-600" />
            <span className="text-sm text-slate-500">Loading TransitOps Dashboard...</span>
          </div>
        </div>
      </main>
    );
  }

  if (error || !dashboardData) {
    return (
      <main className="min-w-0 flex-1 overflow-y-auto bg-[#f7f8fa]">
        <div className="mx-auto max-w-[1540px] px-4 py-12 text-center">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-rose-600">
            <AlertCircleIcon className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-slate-900">Dashboard Loading Error</h2>
          <p className="mt-2 text-sm text-slate-500">{error || 'Server connection timed out.'}</p>
          <button
            type="button"
            onClick={fetchDashboardData}
            className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow hover:bg-blue-700"
          >
            Retry Connection
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-w-0 flex-1 overflow-y-auto bg-[#f7f8fa]">
      <div className="mx-auto max-w-[1540px] px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
        
        {/* Header */}
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-[-0.04em] text-slate-950 sm:text-[28px]">
              Fleet overview
            </h1>
          </div>
          <button
            type="button"
            onClick={fetchDashboardData}
            className="flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-600 shadow-sm transition hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <ActivityIcon className="h-3.5 w-3.5 text-blue-600" />
            Live updates enabled
            <span
              className="h-1.5 w-1.5 rounded-full bg-emerald-500"
              aria-hidden="true" 
            />
          </button>
        </div>

        {/* KPI Strip */}
        <section
          className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5"
          aria-label="Key fleet metrics"
        >
          <KpiCard
            label="Active vehicles"
            value={dashboardData.active_vehicles.toString()}
            detail="On Trip status"
            icon={CarFrontIcon}
            tone="blue" 
          />
          
          <KpiCard
            label="Available vehicles"
            value={dashboardData.available_vehicles.toString()}
            detail="Ready to dispatch"
            icon={CircleGaugeIcon}
            tone="green" 
          />
          
          <KpiCard
            label="Drivers on duty"
            value={dashboardData.drivers_on_duty.toString()}
            detail="Available or On Trip"
            icon={UsersRoundIcon}
            tone="violet" 
          />
          
          <KpiCard
            label="Active trips"
            value={dashboardData.active_trips.toString()}
            detail="Currently Dispatched"
            icon={RouteIcon}
            tone="amber" 
          />
          
          <KpiCard
            label="Fleet utilization"
            value={`${dashboardData.fleet_utilization}%`}
            detail="Active vs non-retired"
            icon={ActivityIcon}
            tone="blue" 
          />
        </section>

        {/* Charts Section */}
        <section className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.68fr)_minmax(320px,0.82fr)]">
          <FleetUtilizationChart trendData={dashboardData.fuel_cost_trend} />
          <VehicleStatusChart statusData={dashboardData.vehicle_status as any} />
        </section>

        {/* Operational logs Section */}
        <section className="mt-5 grid gap-5 2xl:grid-cols-[minmax(0,1.68fr)_minmax(360px,0.82fr)]">
          <RecentTripsTable trips={dashboardData.recent_trips} />
          <MaintenanceAlerts vehicles={vehicles} drivers={drivers} />
        </section>
      </div>
    </main>
  );
}