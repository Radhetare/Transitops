import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to add Authorization header
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('transitops_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor to handle unauthorized errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('transitops_token');
      localStorage.removeItem('transitops_user');
      // Redirect to login if not already there and login page is active
      // For single-page app without react-router or managed by state, we can let the app state handle it
    }
    return Promise.reject(error);
  }
);

// Auth endpoints
export const authService = {
  login: async (email: string, password: string) => {
    const response = await api.post('/login', { email, password });
    if (response.data.access_token) {
      localStorage.setItem('transitops_token', response.data.access_token);
      localStorage.setItem('transitops_user', JSON.stringify(response.data.user));
    }
    return response.data;
  },
  logout: () => {
    localStorage.removeItem('transitops_token');
    localStorage.removeItem('transitops_user');
  },
  getCurrentUser: () => {
    const userStr = localStorage.getItem('transitops_user');
    return userStr ? JSON.parse(userStr) : null;
  },
  getMe: async () => {
    const response = await api.get('/me');
    return response.data;
  },
};

// Vehicles endpoints
export interface Vehicle {
  id?: number;
  registration_number: string;
  model: string;
  vehicle_type: string;
  max_load_capacity: number;
  odometer: number;
  acquisition_cost: number;
  status: 'Available' | 'On Trip' | 'In Shop' | 'Retired';
}

export const vehicleService = {
  getAll: async () => {
    const response = await api.get<Vehicle[]>('/vehicles');
    return response.data;
  },
  getById: async (id: number) => {
    const response = await api.get<Vehicle>(`/vehicles/${id}`);
    return response.data;
  },
  create: async (vehicle: Vehicle) => {
    const response = await api.post<Vehicle>('/vehicles', vehicle);
    return response.data;
  },
  update: async (id: number, vehicle: Partial<Vehicle>) => {
    const response = await api.put<Vehicle>(`/vehicles/${id}`, vehicle);
    return response.data;
  },
  delete: async (id: number) => {
    const response = await api.delete(`/vehicles/${id}`);
    return response.data;
  },
};

// Drivers endpoints
export interface Driver {
  id?: number;
  name: string;
  license_number: string;
  license_category: string;
  license_expiry: string; // YYYY-MM-DD
  contact_number: string;
  safety_score: number;
  status: 'Available' | 'On Trip' | 'Off Duty' | 'Suspended';
}

export const driverService = {
  getAll: async () => {
    const response = await api.get<Driver[]>('/drivers');
    return response.data;
  },
  create: async (driver: Driver) => {
    const response = await api.post<Driver>('/drivers', driver);
    return response.data;
  },
  update: async (id: number, driver: Partial<Driver>) => {
    const response = await api.put<Driver>(`/drivers/${id}`, driver);
    return response.data;
  },
  delete: async (id: number) => {
    const response = await api.delete(`/drivers/${id}`);
    return response.data;
  },
};

// Trips endpoints
export interface Trip {
  id?: number;
  source: string;
  destination: string;
  vehicle_id: number;
  driver_id: number;
  cargo_weight: number;
  planned_distance: number;
  actual_distance?: number;
  revenue?: number;
  status: 'Draft' | 'Dispatched' | 'Completed' | 'Cancelled';
  start_time?: string;
  end_time?: string;
  vehicle_reg?: string;
  vehicle_model?: string;
  driver_name?: string;
}

export interface TripCompleteReq {
  actual_distance: number;
  revenue: number;
  fuel_consumed?: number;
  fuel_cost?: number;
}

export const tripService = {
  getAll: async () => {
    const response = await api.get<Trip[]>('/trips');
    return response.data;
  },
  create: async (trip: Trip) => {
    const response = await api.post<Trip>('/trips', trip);
    return response.data;
  },
  update: async (id: number, trip: Partial<Trip>) => {
    const response = await api.put<Trip>(`/trips/${id}`, trip);
    return response.data;
  },
  dispatch: async (id: number) => {
    const response = await api.patch<Trip>(`/trips/${id}/dispatch`);
    return response.data;
  },
  complete: async (id: number, data: TripCompleteReq) => {
    const response = await api.patch<Trip>(`/trips/${id}/complete`, data);
    return response.data;
  },
  cancel: async (id: number) => {
    const response = await api.patch<Trip>(`/trips/${id}/cancel`);
    return response.data;
  },
};

// Maintenance endpoints
export interface Maintenance {
  id?: number;
  vehicle_id: number;
  title: string;
  description: string;
  cost: number;
  start_date: string;
  end_date?: string;
  status: 'Open' | 'In Progress' | 'Completed';
  vehicle_reg?: string; // added manually on frontend mapping
}

export interface MaintCompleteReq {
  end_date?: string;
  cost?: number;
}

export const maintenanceService = {
  getAll: async () => {
    const response = await api.get<Maintenance[]>('/maintenance');
    return response.data;
  },
  create: async (maint: Maintenance) => {
    const response = await api.post<Maintenance>('/maintenance', maint);
    return response.data;
  },
  update: async (id: number, maint: Partial<Maintenance>) => {
    const response = await api.put<Maintenance>(`/maintenance/${id}`, maint);
    return response.data;
  },
  complete: async (id: number, data?: MaintCompleteReq) => {
    const response = await api.patch<Maintenance>(`/maintenance/${id}/complete`, data || {});
    return response.data;
  },
};

// Fuel Log endpoints
export interface FuelLog {
  id?: number;
  vehicle_id: number;
  liters: number;
  cost: number;
  date: string;
  vehicle_reg?: string;
}

export const fuelService = {
  getAll: async () => {
    const response = await api.get<FuelLog[]>('/fuel');
    return response.data;
  },
  create: async (log: FuelLog) => {
    const response = await api.post<FuelLog>('/fuel', log);
    return response.data;
  },
};

// Expense endpoints
export interface Expense {
  id?: number;
  vehicle_id: number;
  category: string;
  amount: number;
  description: string;
  date: string;
  vehicle_reg?: string;
}

export const expenseService = {
  getAll: async () => {
    const response = await api.get<Expense[]>('/expenses');
    return response.data;
  },
  create: async (expense: Expense) => {
    const response = await api.post<Expense>('/expenses', expense);
    return response.data;
  },
};

// Dashboard endpoints
export interface DashboardData {
  active_vehicles: number;
  available_vehicles: number;
  vehicles_in_shop: number;
  active_trips: number;
  drivers_on_duty: number;
  fleet_utilization: number;
  vehicle_status: Record<string, number>;
  fuel_cost_trend: Array<{ date: string; cost: number }>;
  operational_costs: {
    Fuel: number;
    Maintenance: number;
    Expenses: number;
  };
  recent_trips: Array<Trip & { vehicle_reg: string; driver_name: string }>;
  action_center?: {
    expired_licenses_count: number;
    vehicles_in_maintenance_count: number;
    trips_awaiting_dispatch_count: number;
    missing_fuel_logs_count: number;
  };
  activity_timeline?: Array<{
    time: string;
    message: string;
    type: string;
  }>;
}

export const dashboardService = {
  getData: async () => {
    const response = await api.get<DashboardData>('/dashboard');
    return response.data;
  },
};

// Reports endpoints
export interface ReportData {
  vehicle_id: number;
  registration_number: string;
  model: string;
  type: string;
  acquisition_cost: number;
  total_distance: number;
  total_revenue: number;
  total_fuel_liters: number;
  total_fuel_cost: number;
  total_maintenance_cost: number;
  total_other_expenses: number;
  total_operational_cost: number;
  fuel_efficiency: number;
  roi: number;
}

export const reportService = {
  getData: async () => {
    const response = await api.get<ReportData[]>('/reports');
    return response.data;
  },
  getExportUrl: () => {
    return `${API_URL}/reports/export-csv`;
  },
};
