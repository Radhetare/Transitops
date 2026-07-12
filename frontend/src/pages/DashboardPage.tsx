import React, { useState, useEffect } from 'react';
import { 
  ActivityIcon, CarFrontIcon, CircleGaugeIcon, RouteIcon, UsersRoundIcon, 
  Loader2Icon, AlertCircleIcon, AlertTriangleIcon, ClockIcon, ShieldCheckIcon,
  FuelIcon, ReceiptTextIcon
} from 'lucide-react';
import { FleetUtilizationChart } from '../components/FleetUtilizationChart';
import { KpiCard } from '../components/KpiCard';
import { MaintenanceAlerts } from '../components/MaintenanceAlerts';
import { RecentTripsTable } from '../components/RecentTripsTable';
import { VehicleStatusChart } from '../components/VehicleStatusChart';
import { dashboardService, vehicleService, driverService, DashboardData, Vehicle, Driver, authService } from '../services/api';

interface DashboardPageProps {
  onNavigate?: (page: any) => void;
  refreshInterval?: string;
}

const actionStyles = {
  blue: {
    icon: 'bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white',
    text: 'group-hover:text-blue-600'
  },
  violet: {
    icon: 'bg-violet-50 text-violet-600 group-hover:bg-violet-600 group-hover:text-white',
    text: 'group-hover:text-violet-600'
  },
  amber: {
    icon: 'bg-amber-50 text-amber-600 group-hover:bg-amber-600 group-hover:text-white',
    text: 'group-hover:text-amber-600'
  },
  rose: {
    icon: 'bg-rose-50 text-rose-600 group-hover:bg-rose-600 group-hover:text-white',
    text: 'group-hover:text-rose-600'
  },
  emerald: {
    icon: 'bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white',
    text: 'group-hover:text-emerald-600'
  }
};

export function DashboardPage({ onNavigate, refreshInterval = '10s' }: DashboardPageProps) {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Clock state for welcome banner
  const [time, setTime] = useState(new Date());

  const fetchDashboardData = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const [dash, vehs, drvs] = await Promise.all([
        dashboardService.getData(),
        vehicleService.getAll().catch(err => {
          if (err.response && err.response.status === 403) return [];
          throw err;
        }),
        driverService.getAll().catch(err => {
          if (err.response && err.response.status === 403) return [];
          throw err;
        }),
      ]);
      setDashboardData(dash);
      setVehicles(vehs);
      setDrivers(drvs);
      setError('');
    } catch (err: any) {
      console.error(err);
      if (!silent) setError('Failed to load dashboard metrics from server.');
    } finally {
      if (!silent) setLoading(false);
    }
  };

  // Initial mount: load data and set up clock timer
  useEffect(() => {
    fetchDashboardData();
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Polling updates: run on interval changes
  useEffect(() => {
    if (refreshInterval === 'manual') return;

    const ms = refreshInterval === '30s' ? 30000 : (refreshInterval === '1m' ? 60000 : 10000);
    const refreshTimer = setInterval(() => {
      fetchDashboardData(true); // silent refresh
    }, ms);

    return () => {
      clearInterval(refreshTimer);
    };
  }, [refreshInterval]);

  const getGreeting = () => {
    const hour = time.getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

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

  const user = authService.getCurrentUser();
  const userName = user?.name || 'User';
  const role = user?.role || 'Admin';

  const actionCenter = dashboardData.action_center || {
    expired_licenses_count: 0,
    vehicles_in_maintenance_count: 0,
    trips_awaiting_dispatch_count: 0,
    missing_fuel_logs_count: 0,
  };

  const activityTimeline = dashboardData.activity_timeline || [];

  // Calculate dynamic fleet health metric
  const getFleetHealth = () => {
    const expired = actionCenter.expired_licenses_count || 0;
    const inShop = dashboardData.vehicles_in_shop || 0;
    const suspended = drivers.filter(d => d.status === 'Suspended').length;
    
    let score = 100 - (inShop * 15) - (expired * 10) - (suspended * 15);
    score = Math.max(0, Math.min(100, score));
    
    let status = 'Excellent';
    let tone: 'green' | 'blue' | 'amber' | 'rose' = 'green';
    if (score < 50) {
      status = 'Critical';
      tone = 'rose';
    } else if (score < 70) {
      status = 'Warning';
      tone = 'amber';
    } else if (score < 90) {
      status = 'Good';
      tone = 'blue';
    }
    
    return { score, status, tone };
  };

  const fleetHealth = getFleetHealth();

  // Dynamic Fleet Intelligence Insight recommendations
  const getFleetIntelligence = () => {
    const list: Array<{ type: 'warning' | 'critical' | 'success' | 'info'; message: string }> = [];

    // 1. License expirations
    const today = new Date();
    let licensesClean = true;
    drivers.forEach(d => {
      try {
        const expiry = new Date(d.license_expiry);
        const diffTime = expiry.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        if (diffDays > 0 && diffDays <= 30) {
          list.push({
            type: 'warning',
            message: `Driver ${d.name}'s license expires in ${diffDays} days (${d.license_expiry}).`
          });
          licensesClean = false;
        } else if (diffDays <= 0) {
          list.push({
            type: 'critical',
            message: `Driver ${d.name}'s license is EXPIRED! Update compliance records.`
          });
          licensesClean = false;
        }
      } catch (err) {
        console.error(err);
      }
    });
    if (licensesClean) {
      list.push({
        type: 'success',
        message: 'All active drivers hold valid compliance licenses.'
      });
    }

    // 2. Mileage preventive checks
    let maintClean = true;
    vehicles.forEach(v => {
      if (v.status === 'In Shop') {
        list.push({
          type: 'warning',
          message: `Vehicle ${v.registration_number} is In Shop. Dispatch is blocked.`
        });
        maintClean = false;
      } else if (v.odometer > 25000 && v.status !== 'Retired') {
        list.push({
          type: 'info',
          message: `Vehicle ${v.registration_number} mileage (${v.odometer.toLocaleString()} km) is due for servicing.`
        });
        maintClean = false;
      }
    });
    if (maintClean) {
      list.push({
        type: 'success',
        message: 'No vehicles are currently due for routine preventive maintenance.'
      });
    }

    // 3. Performance metrics
    if (dashboardData.recent_trips && dashboardData.recent_trips.length > 0) {
      const topTrip = [...dashboardData.recent_trips].sort((a, b) => (b.revenue || 0) - (a.revenue || 0))[0];
      if (topTrip && topTrip.revenue > 0) {
        list.push({
          type: 'success',
          message: `Top dispatch: ${topTrip.source} → ${topTrip.destination} generated INR ${topTrip.revenue.toLocaleString()} revenue.`
        });
      }
    }

    // 4. Utilization rate
    if (dashboardData.fleet_utilization > 75) {
      list.push({
        type: 'success',
        message: `High Fleet Utilization (${dashboardData.fleet_utilization}%). Asset utilization is excellent!`
      });
    }

    return list.slice(0, 5);
  };

  const fleetIntelligence = getFleetIntelligence();

  // Dynamic Quick Actions based on Role permissions
  const quickActions = [];
  if (role === 'Admin' || role === 'Fleet Manager') {
    quickActions.push({
      label: 'Register Vehicle',
      page: 'Vehicles',
      desc: 'Add asset to registry',
      icon: CarFrontIcon,
      tone: 'blue' as const
    });
  }
  if (role === 'Admin' || role === 'Fleet Manager' || role === 'Safety Officer') {
    quickActions.push({
      label: 'Register Driver',
      page: 'Drivers',
      desc: 'Add compliance profile',
      icon: UsersRoundIcon,
      tone: 'violet' as const
    });
  }
  if (role === 'Admin' || role === 'Fleet Manager') {
    quickActions.push({
      label: 'Plan Route / Trip',
      page: 'Trips',
      desc: 'Dispatch cargo transport',
      icon: RouteIcon,
      tone: 'amber' as const
    });
  }
  if (role === 'Admin' || role === 'Fleet Manager' || role === 'Safety Officer') {
    quickActions.push({
      label: 'Schedule Service',
      page: 'Maintenance',
      desc: 'Book shop maintenance',
      icon: ActivityIcon,
      tone: 'rose' as const
    });
  }
  if (role === 'Admin' || role === 'Financial Analyst') {
    quickActions.push({
      label: 'Log Fuel Purchase',
      page: 'Fuel Logs',
      desc: 'Record diesel receipt',
      icon: FuelIcon,
      tone: 'emerald' as const
    });
    quickActions.push({
      label: 'Log Expense',
      page: 'Expenses',
      desc: 'Record team spending',
      icon: ReceiptTextIcon,
      tone: 'blue' as const
    });
  }

  return (
    <main className="min-w-0 flex-1 overflow-y-auto bg-[#f7f8fa]">
      <div className="mx-auto max-w-[1540px] px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
        
        {/* Welcome Banner */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 bg-slate-900 rounded-2xl p-6 text-white shadow-xl shadow-slate-900/10 border border-slate-800">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-400">
              {time.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {getGreeting()}, {userName}!
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Everything is operating normally today. Role clearance: <span className="font-semibold text-blue-400">{role}</span>.
            </p>
          </div>
          <div className="flex flex-col sm:items-end gap-1.5">
            <span className="text-2xl font-mono font-bold tracking-wider text-blue-300">
              {time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </span>
            <button
              type="button"
              onClick={fetchDashboardData}
              className="flex h-8 items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950 px-3 text-xs font-semibold text-slate-300 hover:text-white transition hover:bg-slate-800"
            >
              <ActivityIcon className="h-3.5 w-3.5 text-blue-400 animate-pulse" />
              Live Updates Enabled
            </button>
          </div>
        </div>

        {/* Quick Actions Panel */}
        {quickActions.length > 0 && (
          <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/40">
            <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-slate-400 mb-3.5">
              Dashboard Quick Actions
            </p>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {quickActions.map((action, idx) => {
                const Icon = action.icon;
                const style = actionStyles[action.tone];
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => onNavigate?.(action.page)}
                    className="flex items-center gap-3.5 p-3 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50/90 text-left transition group outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                  >
                    <div className={`grid h-9 w-9 place-items-center rounded-lg transition shrink-0 ${style.icon}`}>
                      <Icon className="h-4.5 w-4.5" />
                    </div>
                    <div className="min-w-0">
                      <span className={`block text-xs font-bold text-slate-900 transition truncate ${style.text}`}>
                        {action.label}
                      </span>
                      <span className="text-[9px] text-slate-400 truncate block">
                        {action.desc}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* KPI Strip */}
        <section
          className="grid gap-3 sm:grid-cols-2 xl:grid-cols-6"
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

          <KpiCard
            label="Fleet health"
            value={`${fleetHealth.score}%`}
            detail={fleetHealth.status}
            icon={ShieldCheckIcon}
            tone={fleetHealth.tone} 
          />
        </section>

        {/* Action Center, Timeline & Fleet Intelligence Grid */}
        <section className="mt-5 grid gap-5 lg:grid-cols-3">
          {/* Action Center Card */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/40">
            <h2 className="text-sm font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <AlertTriangleIcon className="h-4 w-4 text-amber-500" />
              Today's Action Center
            </h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                <span className="font-semibold text-slate-600">Expired Driver Licenses</span>
                <span className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] ${actionCenter.expired_licenses_count > 0 ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-500'}`}>
                  {actionCenter.expired_licenses_count}
                </span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                <span className="font-semibold text-slate-600">Vehicles in shop / Maintenance</span>
                <span className="px-2.5 py-0.5 rounded-full font-bold text-[10px] bg-slate-100 text-slate-600">
                  {actionCenter.vehicles_in_maintenance_count}
                </span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                <span className="font-semibold text-slate-600">Trips awaiting dispatch (Drafts)</span>
                <span className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] ${actionCenter.trips_awaiting_dispatch_count > 0 ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-500'}`}>
                  {actionCenter.trips_awaiting_dispatch_count}
                </span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                <span className="font-semibold text-slate-600">Missing Fuel Logs Today</span>
                <span className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] ${actionCenter.missing_fuel_logs_count > 0 ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-500'}`}>
                  {actionCenter.missing_fuel_logs_count}
                </span>
              </div>
            </div>
          </div>

          {/* Activity Timeline Card */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/40 flex flex-col justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 mb-4 flex items-center gap-2">
                <ClockIcon className="h-4 w-4 text-blue-600 animate-pulse" />
                Recent Activity Timeline
              </h2>
              <div className="relative border-l border-slate-200 pl-4 ml-2 space-y-3.5 max-h-[190px] overflow-y-auto">
                {activityTimeline.length === 0 ? (
                  <p className="text-xs text-slate-400 py-4">No recent activity logged.</p>
                ) : (
                  activityTimeline.map((item, idx) => (
                    <div key={idx} className="relative">
                      <span className="absolute -left-[21.5px] top-1 grid h-2.5 w-2.5 place-items-center rounded-full bg-blue-600 ring-4 ring-white" />
                      <div className="text-xs">
                        <p className="font-semibold text-slate-700">{item.message}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">{item.time}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Fleet Intelligence Card */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/40 flex flex-col justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 mb-4 flex items-center gap-2">
                <ShieldCheckIcon className="h-4 w-4 text-emerald-500" />
                Fleet Intelligence Insights
              </h2>
              <div className="space-y-2.5 max-h-[190px] overflow-y-auto pr-1">
                {fleetIntelligence.length === 0 ? (
                  <p className="text-xs text-slate-400 py-4">No operational recommendations available.</p>
                ) : (
                  fleetIntelligence.map((item, idx) => {
                    let border = 'border-slate-100 bg-slate-50 text-slate-700';
                    if (item.type === 'warning') border = 'border-amber-100 bg-amber-50/50 text-amber-800';
                    if (item.type === 'critical') border = 'border-rose-100 bg-rose-50/50 text-rose-800';
                    if (item.type === 'success') border = 'border-emerald-100 bg-emerald-50/50 text-emerald-800';
                    
                    return (
                      <div key={idx} className={`p-2 rounded-lg border text-[10px] leading-relaxed font-semibold ${border}`}>
                        {item.message}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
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
export default DashboardPage;