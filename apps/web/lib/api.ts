import axios, { AxiosError } from 'axios';
import { toast } from './toast';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // 30 seconds
});

// Add token to requests if available
api.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle response errors globally
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<any>) => {
    if (error.response) {
      // Server responded with error
      const message = error.response.data?.error || error.response.data?.message || 'An error occurred';
      
      // Don't show toast for 401 (handled by pages)
      if (error.response.status !== 401) {
        toast.error(message);
      }
      
      // Redirect to login on 401
      if (error.response.status === 401 && typeof window !== 'undefined') {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('provider');
        window.location.href = '/login';
      }
    } else if (error.request) {
      // Request made but no response
      toast.error('Network error. Please check your connection.');
    } else {
      // Something else happened
      toast.error('An unexpected error occurred.');
    }
    
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  login: (phone: string, name?: string) => 
    api.post('/api/auth/login', { phone, name }),
  
  providerLogin: (phone: string, name?: string, skills?: string[], city_id?: number) =>
    api.post('/api/auth/provider/login', { phone, name, skills, city_id }),
};

// Services APIs
export const servicesAPI = {
  getAll: (category?: string) => 
    api.get('/api/services', { params: { category } }),
  
  getById: (id: string) => 
    api.get(`/api/services/${id}`),
};

// Cities APIs
export const citiesAPI = {
  getAll: () => api.get('/api/cities'),
};

// Bookings APIs
export const bookingsAPI = {
  create: (data: any) => api.post('/api/bookings', data),
  
  getAll: (user_id?: string, provider_id?: string, status?: string) =>
    api.get('/api/bookings', { params: { user_id, provider_id, status } }),
  
  getById: (id: string) => api.get(`/api/bookings/${id}`),
  
  updateStatus: (id: string, status: string, agreed_amount?: number, total_amount?: number) =>
    api.post(`/api/bookings/${id}/status`, { status, agreed_amount, total_amount }),
};

// Users APIs
export const usersAPI = {
  getProfile: (id: string) => api.get(`/api/users/${id}`),
  
  updateProfile: (id: string, data: any) => api.put(`/api/users/${id}`, data),
  
  getAddresses: (id: string) => api.get(`/api/users/${id}/addresses`),
  
  addAddress: (id: string, data: any) => api.post(`/api/users/${id}/addresses`, data),
};

// Providers APIs
export const providersAPI = {
  getAll: (city_id?: string, skill?: string, kyc_status?: string) =>
    api.get('/api/providers', { params: { city_id, skill, kyc_status } }),
  
  getById: (id: string) => api.get(`/api/providers/${id}`),
};

// Wallet APIs
export const walletAPI = {
  getBalance: (user_id: string) => api.get(`/api/wallet/balance?user_id=${user_id}`),
  
  getTransactions: (user_id: string) => api.get(`/api/wallet/transactions?user_id=${user_id}`),
};

// Rewards APIs
export const rewardsAPI = {
  getPoints: (user_id: string) => api.get(`/api/rewards?user_id=${user_id}`),
  
  getTransactions: (user_id: string) => api.get(`/api/rewards/transactions?user_id=${user_id}`),
};
