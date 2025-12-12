import axios, { AxiosInstance, AxiosError } from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

// Create axios instance
const api: AxiosInstance = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor - add auth token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('access_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor - handle errors
api.interceptors.response.use(
    (response) => response,
    (error: AxiosError) => {
        if (error.response?.status === 401) {
            // Unauthorized - clear token and redirect to login
            localStorage.removeItem('access_token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// API methods
export const authAPI = {
    login: (username: string, password: string) => {
        const formData = new FormData();
        formData.append('username', username);
        formData.append('password', password);
        return api.post('/auth/login', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
    },
    register: (data: any) => api.post('/auth/register', data),
    getCurrentUser: () => api.get('/auth/me'),
    logout: () => api.post('/auth/logout'),
    ssoLogin: () => {
        window.location.href = `${API_URL}/auth/sso/login`;
    },
};

export const patientAPI = {
    list: (params?: any) => api.get('/patients/', { params }),
    get: (id: number) => api.get(`/patients/${id}`),
    getByHospitalId: (hospitalId: string) => api.get(`/patients/hospital-id/${hospitalId}`),
    create: (data: any) => api.post('/patients/', data),
    update: (id: number, data: any) => api.put(`/patients/${id}`, data),
    delete: (id: number) => api.delete(`/patients/${id}`),
    getHistory: (id: number) => api.get(`/patients/${id}/history`),
};

export const ecgAPI = {
    upload: (patientId: number, file: File, recordingDate?: string) => {
        const formData = new FormData();
        formData.append('patient_id', patientId.toString());
        formData.append('file', file);
        if (recordingDate) {
            formData.append('recording_date', recordingDate);
        }
        return api.post('/ecg/upload', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
    },
    analyze: (ecgRecordId: number) => api.post(`/ecg/analyze/${ecgRecordId}`),
    uploadAndAnalyze: (patientId: number, file: File, recordingDate?: string) => {
        const formData = new FormData();
        formData.append('patient_id', patientId.toString());
        formData.append('file', file);
        if (recordingDate) {
            formData.append('recording_date', recordingDate);
        }
        return api.post('/ecg/upload-and-analyze', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
    },
    getRecord: (id: number) => api.get(`/ecg/records/${id}`),
    listRecords: (params?: any) => api.get('/ecg/records', { params }),
    deleteRecord: (id: number) => api.delete(`/ecg/records/${id}`),
    getData: (id: number) => api.get(`/ecg/data/${id}`),
};

export const dashboardAPI = {
    getStats: () => api.get('/dashboard/stats'),
};

export default api;
