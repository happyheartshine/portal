import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export const api = axios.create({
  baseURL: `${API_URL}/api`,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add token from sessionStorage
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = sessionStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Response interceptor for error handling and token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      if (typeof window !== 'undefined') {
        const refreshToken = sessionStorage.getItem('refresh_token');
        if (refreshToken) {
          try {
            const response = await axios.post(
              `${API_URL}/api/auth/refresh`,
              { refresh_token: refreshToken }
            );
            const { access_token } = response.data;
            sessionStorage.setItem('access_token', access_token);
            originalRequest.headers.Authorization = `Bearer ${access_token}`;
            return api(originalRequest);
          } catch (refreshError) {
            sessionStorage.removeItem('access_token');
            sessionStorage.removeItem('refresh_token');
            window.location.href = '/login';
            return Promise.reject(refreshError);
          }
        }
      }
    }

    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authApi = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  refresh: (refreshToken: string) =>
    api.post('/auth/refresh', { refresh_token: refreshToken }),
  getProfile: () => api.get('/auth/profile'),
  requestPasswordReset: (email: string) =>
    api.post('/auth/reset/request', { email }),
  confirmPasswordReset: (data: {
    email: string;
    otp: string;
    newPassword: string;
  }) => api.post('/auth/reset/confirm', data),
};

// Employee API
export const employeeApi = {
  getDashboard: (month?: string) =>
    api.get('/me/dashboard', { params: { month } }),
  getOrderTrends: (range: number) =>
    api.get('/me/orders/trends', { params: { range } }),
  getWarnings: () => api.get('/me/warnings'),
  markWarningRead: (id: string) => api.post(`/me/warnings/${id}/read`),
  markAttendance: () => api.post('/me/attendance/mark'),
  getAttendance: (month?: string) =>
    api.get('/me/attendance', { params: { month } }),
  createOrder: (data: { dateKey: string; submittedCount: number }) =>
    api.post('/me/orders', data),
  getOrders: (month?: string) =>
    api.get('/me/orders', { params: { month } }),
  createRefund: (formData: FormData) =>
    api.post('/me/refunds', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  getRefunds: (status?: string) =>
    api.get('/me/refunds', { params: { status } }),
  confirmRefundInformed: (id: string) =>
    api.post(`/me/refunds/${id}/confirm-informed`),
  generateCoupon: (data: {
    customerName: string;
    server: string;
    category: string;
    reason: string;
    zelleName: string;
    amount: number;
  }) => api.post('/me/coupons/generate', data),
  honorCoupon: (code: string) =>
    api.post('/me/coupons/honor', { code }),
  getCouponHistory: () => api.get('/me/coupons/history'),
};

// Manager API
export const managerApi = {
  getDashboardStats: () => api.get('/manager/dashboard/stats'),
  getPendingOrders: () => api.get('/manager/orders/pending'),
  approveOrder: (id: string, data: { action: 'approve' | 'reject'; approvedCount?: number }) =>
    api.post(`/manager/orders/${id}/approve`, data),
  getPendingRefunds: () => api.get('/manager/refunds/pending'),
  processRefund: (id: string) => api.post(`/manager/refunds/${id}/process`),
  issueWarning: (data: {
    userId: string;
    reason: string;
    note?: string;
    deductionAmount?: number;
  }) => api.post('/manager/warnings', data),
  getTeamAttendanceToday: () => api.get('/manager/attendance/today'),
  getTeamAttendance: (date?: string) =>
    api.get('/manager/attendance', { params: { date } }),
  searchCoupon: (code: string) =>
    api.get('/manager/coupons/search', { params: { code } }),
};

// Admin API
export const adminApi = {
  getUsers: () => api.get('/admin/users'),
  createUser: (data: {
    name: string;
    email: string;
    role: string;
    tempPassword: string;
    ratePerOrder?: number;
  }) => api.post('/admin/users', data),
  deleteUser: (id: string) => api.delete(`/admin/users/${id}`),
  getOrderAnalytics: (range: number) =>
    api.get('/admin/analytics/orders', { params: { range } }),
  getRefundAnalytics: (month?: string, byEmployee?: boolean) =>
    api.get('/admin/analytics/refunds', {
      params: { month, byEmployee },
    }),
  getCreditAnalytics: (month?: string) =>
    api.get('/admin/analytics/credits', { params: { month } }),
  getPendingSalary: (month?: string) =>
    api.get('/admin/liability/pending-salary', { params: { month } }),
  purgeData: (monthKey: string) =>
    api.post('/admin/purge', { monthKey }),
  issueWarning: (data: {
    userId: string;
    reason: string;
    note?: string;
    deductionAmount?: number;
  }) => api.post('/admin/warnings', data),
};
