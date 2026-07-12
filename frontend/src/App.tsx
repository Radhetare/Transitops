import React, { useState, useEffect } from 'react';
import { XIcon } from 'lucide-react';
import { Sidebar, type PageId } from './components/Sidebar';
import { TopBar, AlertItem } from './components/TopBar';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { VehiclesPage } from './pages/VehiclesPage';
import { DriversPage } from './pages/DriversPage';
import { TripsPage } from './pages/TripsPage';
import { MaintenancePage } from './pages/MaintenancePage';
import { FuelLogsPage } from './pages/FuelLogsPage';
import { ExpensesPage } from './pages/ExpensesPage';
import { ReportsPage } from './pages/ReportsPage';
import { authService, maintenanceService, driverService, vehicleService, tripService, fuelService, expenseService } from './services/api';
import { ToastContainer } from './components/ToastContainer';
import { SettingsDialog } from './components/SettingsDialog';

export function App() {
  const [user, setUser] = useState<any>(null);
  const [activePage, setActivePage] = useState<PageId>('Dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    return localStorage.getItem('transitops_compact_sidebar') === 'true';
  });
  const [mobileNavigationOpen, setMobileNavigationOpen] = useState(false);
  const [appReady, setAppReady] = useState(false);

  // Settings & alerts states
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [maintenanceCount, setMaintenanceCount] = useState(0);
  const [alertsList, setAlertsList] = useState<AlertItem[]>([]);

  const [theme, setTheme] = useState(() => localStorage.getItem('transitops_theme') || 'light');
  const [refreshInterval, setRefreshInterval] = useState(() => localStorage.getItem('transitops_refresh_interval') || '10s');
  const [notificationsEnabled, setNotificationsEnabled] = useState(() => localStorage.getItem('transitops_notifications_enabled') !== 'false');

  // Handle dark mode style toggle based on theme setting
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else if (theme === 'light') {
      root.classList.remove('dark');
    } else {
      // system theme
      const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      if (systemDark) {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    }
  }, [theme]);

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

  const fetchAlertCounts = async () => {
    try {
      const token = localStorage.getItem('transitops_token');
      if (!token) return;

      const [maint, drivers, vehicles, trips, fuel, expenses] = await Promise.all([
        maintenanceService.getAll().catch(err => {
          if (err.response && err.response.status === 403) return [];
          throw err;
        }),
        driverService.getAll().catch(err => {
          if (err.response && err.response.status === 403) return [];
          throw err;
        }),
        vehicleService.getAll().catch(err => {
          if (err.response && err.response.status === 403) return [];
          throw err;
        }),
        tripService.getAll().catch(err => {
          if (err.response && err.response.status === 403) return [];
          throw err;
        }),
        fuelService.getAll().catch(err => {
          if (err.response && err.response.status === 403) return [];
          throw err;
        }),
        expenseService.getAll().catch(err => {
          if (err.response && err.response.status === 403) return [];
          throw err;
        })
      ]);

      // Calculate active maintenance (not completed)
      const activeMaint = maint.filter(m => m.status !== 'Completed').length;
      setMaintenanceCount(activeMaint);

      // Compile alerts list (expired licenses, suspended drivers, retired/in-shop vehicles, recent activity)
      const newAlerts: Array<AlertItem & { timestamp?: Date }> = [];
      
      // 1. Driver Compliance
      drivers.forEach(d => {
        if (isDriverLicenseExpired(d.license_expiry)) {
          newAlerts.push({
            id: `driver-exp-${d.id}`,
            message: `Compliance: Driver ${d.name}'s license is expired.`,
            type: 'error',
            timestamp: new Date(d.license_expiry)
          });
        } else {
          try {
            const expiry = new Date(d.license_expiry);
            const diff = expiry.getTime() - new Date().getTime();
            const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
            if (days > 0 && days <= 30) {
              newAlerts.push({
                id: `driver-soon-${d.id}`,
                message: `Compliance: Driver ${d.name}'s license expires in ${days} days.`,
                type: 'warning',
                timestamp: expiry
              });
            }
          } catch {}
        }
        if (d.status === 'Suspended') {
          newAlerts.push({
            id: `driver-susp-${d.id}`,
            message: `Compliance: Driver ${d.name} status is Suspended.`,
            type: 'warning',
            timestamp: new Date()
          });
        }
      });

      // 2. Vehicle Maintenance
      vehicles.forEach(v => {
        if (v.status === 'In Shop') {
          newAlerts.push({
            id: `veh-shop-${v.id}`,
            message: `Maintenance: Vehicle ${v.registration_number} entered service shop.`,
            type: 'warning',
            timestamp: new Date()
          });
        }
        if (v.status === 'Retired') {
          newAlerts.push({
            id: `veh-ret-${v.id}`,
            message: `Compliance: Vehicle ${v.registration_number} is Retired.`,
            type: 'error',
            timestamp: new Date()
          });
        }
        if (v.odometer > 25000 && v.status !== 'Retired') {
          newAlerts.push({
            id: `veh-odo-${v.id}`,
            message: `Maintenance: Vehicle ${v.registration_number} mileage is high (${v.odometer.toLocaleString()} km).`,
            type: 'warning',
            timestamp: new Date()
          });
        }
      });

      // 3. Recent Trips (latest 3)
      const sortedTrips = [...trips].sort((a, b) => (b.id || 0) - (a.id || 0)).slice(0, 3);
      sortedTrips.forEach(t => {
        const vReg = vehicles.find(v => v.id === t.vehicle_id)?.registration_number || `ID ${t.vehicle_id}`;
        if (t.status === 'Completed') {
          newAlerts.push({
            id: `trip-comp-${t.id}`,
            message: `Ops: Trip TRP-${t.id} to ${t.destination} has been Completed.`,
            type: 'warning',
            timestamp: t.end_time ? new Date(t.end_time) : new Date()
          });
        } else if (t.status === 'Dispatched') {
          newAlerts.push({
            id: `trip-disp-${t.id}`,
            message: `Ops: Trip TRP-${t.id} Dispatched using vehicle ${vReg}.`,
            type: 'warning',
            timestamp: t.start_time ? new Date(t.start_time) : new Date()
          });
        }
      });

      // 4. Recent Fuel Logs (latest 2)
      const sortedFuel = [...fuel].sort((a, b) => (b.id || 0) - (a.id || 0)).slice(0, 2);
      sortedFuel.forEach(f => {
        const vReg = vehicles.find(v => v.id === f.vehicle_id)?.registration_number || `ID ${f.vehicle_id}`;
        newAlerts.push({
          id: `fuel-log-${f.id}`,
          message: `Fuel: ${f.liters}L purchase logged for ${vReg}.`,
          type: 'warning',
          timestamp: new Date(f.date)
        });
      });

      // 5. Recent Expenses (latest 2)
      const sortedExp = [...expenses].sort((a, b) => (b.id || 0) - (a.id || 0)).slice(0, 2);
      sortedExp.forEach(e => {
        const vReg = vehicles.find(v => v.id === e.vehicle_id)?.registration_number || `ID ${e.vehicle_id}`;
        newAlerts.push({
          id: `exp-log-${e.id}`,
          message: `Expense: INR ${e.amount} (${e.category}) logged for ${vReg}.`,
          type: 'warning',
          timestamp: new Date(e.date)
        });
      });

      // Sort all by timestamp descending and slice to 10
      const finalAlerts = newAlerts
        .sort((a, b) => (b.timestamp?.getTime() || 0) - (a.timestamp?.getTime() || 0))
        .map(({ id, message, type }) => ({ id, message, type }))
        .slice(0, 10);

      setAlertsList(finalAlerts);
    } catch (err) {
      console.error('Failed to load dynamic notification counts:', err);
    }
  };

  useEffect(() => {
    // Check local storage for session
    const currentUser = authService.getCurrentUser();
    const token = localStorage.getItem('transitops_token');
    
    if (token && currentUser) {
      setUser(currentUser);
    }
    setAppReady(true);
  }, []);

  // Fetch count updates whenever activePage changes or user signs in, and respect auto refresh settings
  useEffect(() => {
    if (!user) return;
    fetchAlertCounts();

    if (refreshInterval === 'manual') return;

    const ms = refreshInterval === '30s' ? 30000 : (refreshInterval === '1m' ? 60000 : 10000);
    const refreshTimer = setInterval(() => {
      fetchAlertCounts();
    }, ms);

    return () => {
      clearInterval(refreshTimer);
    };
  }, [user, activePage, refreshInterval]);

  const handleSettingsSave = () => {
    setTheme(localStorage.getItem('transitops_theme') || 'light');
    setRefreshInterval(localStorage.getItem('transitops_refresh_interval') || '10s');
    setSidebarCollapsed(localStorage.getItem('transitops_compact_sidebar') === 'true');
    setNotificationsEnabled(localStorage.getItem('transitops_notifications_enabled') !== 'false');
  };

  const handlePageChange = (page: PageId) => {
    setActivePage(page);
    setMobileNavigationOpen(false);
  };

  const handleLogout = () => {
    authService.logout();
    setUser(null);
    setActivePage('Dashboard');
    setMaintenanceCount(0);
    setAlertsList([]);
    setIsSettingsOpen(false);
  };

  if (!appReady) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-slate-900">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />
      </div>
    );
  }

  if (!user) {
    return <LoginPage onLoginSuccess={(u) => setUser(u)} />;
  }

  const renderPage = () => {
    switch (activePage) {
      case 'Dashboard':
        return <DashboardPage onNavigate={setActivePage} refreshInterval={refreshInterval} />;
      case 'Vehicles':
        return <VehiclesPage />;
      case 'Drivers':
        return <DriversPage />;
      case 'Trips':
        return <TripsPage />;
      case 'Maintenance':
        return <MaintenancePage />;
      case 'Fuel Logs':
        return <FuelLogsPage />;
      case 'Expenses':
        return <ExpensesPage />;
      case 'Reports':
        return <ReportsPage />;
      default:
        return <DashboardPage onNavigate={setActivePage} refreshInterval={refreshInterval} />;
    }
  };

  return (
    <div className="flex h-screen min-h-[600px] w-full overflow-hidden bg-[#f7f8fa] font-sans text-slate-900">
      <Sidebar
        activePage={activePage}
        collapsed={sidebarCollapsed}
        onPageChange={handlePageChange}
        onToggle={() => setSidebarCollapsed((collapsed) => {
          const next = !collapsed;
          localStorage.setItem('transitops_compact_sidebar', String(next));
          return next;
        })} 
        maintenanceCount={maintenanceCount}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      {mobileNavigationOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <button
            type="button"
            aria-label="Close navigation"
            className="absolute inset-0 bg-slate-950/25"
            onClick={() => setMobileNavigationOpen(false)} 
          />
        
          <div className="relative h-full w-[272px] bg-white p-3 shadow-2xl">
            <div className="flex items-center justify-between px-2 py-3">
              <span className="text-base font-semibold tracking-[-0.03em] text-slate-950">
                TransitOps
              </span>
              <button
                type="button"
                className="grid h-8 w-8 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                onClick={() => setMobileNavigationOpen(false)}
                aria-label="Close navigation"
              >
                <XIcon className="h-4 w-4" />
              </button>
            </div>
            <Sidebar
              activePage={activePage}
              collapsed={false}
              mobile
              onPageChange={handlePageChange}
              onToggle={() => undefined} 
              maintenanceCount={maintenanceCount}
              onOpenSettings={() => {
                setMobileNavigationOpen(false);
                setIsSettingsOpen(true);
              }}
            />
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          page={activePage}
          onOpenMobileNavigation={() => setMobileNavigationOpen(true)} 
          onLogout={handleLogout}
          alerts={notificationsEnabled ? alertsList : []}
        />
        
        {renderPage()}
      </div>
      <ToastContainer />
      <SettingsDialog isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} onSaveSettings={handleSettingsSave} />
    </div>
  );
}
export default App;