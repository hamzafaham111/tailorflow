import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

const api = axios.create({
    baseURL: API_URL
});

// Add token to requests
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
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
    register: (data: any) =>
        api.post('/auth/register', data),
    getMe: () =>
        api.get('/auth/me')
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

// Orders API
export const ordersAPI = {
    getAll: (params?: any) =>
        api.get('/orders', { params }),
    getStats: () =>
        api.get('/orders/stats'),
    getById: (id: string) =>
        api.get(`/orders/${id}`),
    create: (data: any) =>
        api.post('/orders', data),
    update: (id: string, data: any) =>
        api.put(`/orders/${id}`, data),
    updateStatus: (id: string, status: string) =>
        api.patch(`/orders/${id}/status`, { status }),
    updatePayment: (id: string, data: any) =>
        api.patch(`/orders/${id}/payment`, data)
};

// Notifications API
export const notificationsAPI = {
    getAll: () =>
        api.get('/notifications'),
    markAsRead: (id: string) =>
        api.patch(`/notifications/${id}/read`)
};

// Settings API
export const settingsAPI = {
    get: () =>
        api.get('/settings'),
    update: (data: any) =>
        api.put('/settings', data)
};

// Public API (no auth needed)
export const publicAPI = {
    getOrderStatus: (phone: string, orderId: string) =>
        axios.post(`${API_URL}/public/order-status`, { phone, orderId })
};
