import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../config';

const api = axios.create({
    baseURL: API_URL
});

// Add token to requests
api.interceptors.request.use(async (config) => {
    const token = await AsyncStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default api;

// Auth API
export const authAPI = {
    login: (email: string, password: string) =>
        api.post('/auth/login', { email, password }),
    getMe: () =>
        api.get('/auth/me')
};

// Orders API
export const ordersAPI = {
    getAll: (params?: any) =>
        api.get('/orders', { params }),
    getById: (id: string) =>
        api.get(`/orders/${id}`),
    getStats: () =>
        api.get('/orders/stats'),
    create: (data: any) =>
        api.post('/orders', data),
    update: (id: string, data: any) =>
        api.put(`/orders/${id}`, data),
    updateStatus: (id: string, status: string) =>
        api.patch(`/orders/${id}/status`, { status })
};

// Customers API
export const customersAPI = {
    getAll: (searchParams?: any) =>
        api.get('/customers', { params: searchParams }),
    getById: (id: string) =>
        api.get(`/customers/${id}`),
    create: (data: any) =>
        api.post('/customers', data),
    update: (id: string, data: any) =>
        api.put(`/customers/${id}`, data),
    delete: (id: string) =>
        api.delete(`/customers/${id}`)
};

// Measurements API
export const measurementsAPI = {
    getByCustomer: (customerId: string) =>
        api.get(`/measurements/customer/${customerId}`),
    save: (data: any) =>
        api.post('/measurements', data),
    delete: (id: string) =>
        api.delete(`/measurements/${id}`)
};

// Settings API
export const settingsAPI = {
    get: () =>
        api.get('/settings'),
    update: (data: any) =>
        api.put('/settings', data)
};
