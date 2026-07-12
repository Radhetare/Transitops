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
import { authService, maintenanceService, driverService, vehicleService } from './services/api';
import { ToastContainer } from './components/ToastContainer';
import { SettingsDialog } from './components/SettingsDialog';

export function App() {
  const [user, setUser] = useState<any>(null);
  const [activePage, setActivePage] = useState<PageId>('Dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavigationOpen, setMobileNavigationOpen] = useState(false);
  const [appReady, setAppReady] = useState(false);

  // Settings & alerts states
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [maintenanceCount, setMaintenanceCount] = useState(0);
  const [alertsList, setAlertsList] = useState<AlertItem[]>([]);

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

      const [maint, drivers, vehicles] = await Promise.all([
        maintenanceService.getAll(),
        driverService.getAll(),
        vehicleService.getAll()
      ]);

      // Calculate active maintenance (not completed)
      const activeMaint = maint.filter(m => m.status !== 'Completed').length;
      setMaintenanceCount(activeMaint);

      // Compile alerts list (expired licenses, suspended drivers, retired/in-shop vehicles)
      const newAlerts: AlertItem[] = [];
      drivers.forEach(d => {
        if (isDriverLicenseExpired(d.license_expiry)) {
          newAlerts.push({
            id: `driver-exp-${d.id}`,
            message: `Driver ${d.name}'s license is expired.`,
            type: 'error'
          });
        }
        if (d.status === 'Suspended') {
          newAlerts.push({
            id: `driver-susp-${d.id}`,
            message: `Driver ${d.name} is Suspended.`,
            type: 'warning'
          });
        }
      });
      vehicles.forEach(v => {
        if (v.status === 'In Shop') {
          newAlerts.push({
            id: `veh-shop-${v.id}`,
            message: `Vehicle ${v.registration_number} is In Shop.`,
            type: 'warning'
          });
        }
        if (v.status === 'Retired') {
          newAlerts.push({
            id: `veh-ret-${v.id}`,
            message: `Vehicle ${v.registration_number} is Retired.`,
            type: 'error'
          });
        }
      });
      setAlertsList(newAlerts);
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

  // Fetch count updates whenever activePage changes or user signs in
  useEffect(() => {
    if (user) {
      fetchAlertCounts();
    }
  }, [user, activePage]);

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
        return <DashboardPage onNavigate={setActivePage} />;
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
        return <DashboardPage />;
    }
  };

  return (
    <div className="flex h-screen min-h-[600px] w-full overflow-hidden bg-[#f7f8fa] font-sans text-slate-900">
      <Sidebar
        activePage={activePage}
        collapsed={sidebarCollapsed}
        onPageChange={handlePageChange}
        onToggle={() => setSidebarCollapsed((collapsed) => !collapsed)} 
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
          alerts={alertsList}
        />
        
        {renderPage()}
      </div>
      <ToastContainer />
      <SettingsDialog isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
    </div>
  );
}
export default App;