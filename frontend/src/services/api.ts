import axios from 'axios';
import { User, Profile, CommuteRoute, Match, Connection, Message } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  try {
    const token = typeof window !== 'undefined' && window.localStorage ? localStorage.getItem('token') : null;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch {}
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      try {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      } catch {}
      if (typeof window !== 'undefined' && window.location.pathname !== '/login' && window.location.pathname !== '/register' && window.location.pathname !== '/') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth
export const authApi = {
  register: (data: any) => api.post<{ access_token: string; user: User }>('/auth/register', data),
  login: (data: any) => api.post<{ access_token: string; user: User }>('/auth/login', data),
  loginWithGmail: (data: { email: string; password: string; full_name?: string; avatar_url?: string; google_id?: string }) =>
    api.post<{ access_token: string; user: User }>('/auth/gmail', data),
  getMe: () => api.get<User>('/auth/me'),
  logout: () => api.post('/auth/logout'),
};

// Profile
export const profileApi = {
  getMyProfile: () => api.get<Profile>('/profile/me'),
  updateProfile: (data: Partial<Profile>) => api.put<User>('/profile/me', data),
  getUserProfile: (userId: number) => api.get<Profile>(`/profile/${userId}`),
};

// Commutes
export const commuteApi = {
  getMyCommutes: () => api.get<CommuteRoute[]>('/commutes/'),
  getCommute: (id: number) => api.get<CommuteRoute>(`/commutes/${id}`),
  createCommute: (data: any) => api.post<CommuteRoute>('/commutes/', data),
  updateCommute: (id: number, data: any) => api.put<CommuteRoute>(`/commutes/${id}`, data),
  deleteCommute: (id: number) => api.delete(`/commutes/${id}`),
  previewRoute: (coords: { origin_lat: number; origin_lng: number; dest_lat: number; dest_lng: number }) =>
    api.post<{ geometry: [number, number][]; distance_km: number; duration_mins: number }>('/commutes/preview-route', coords),
};

// Matches
export const matchApi = {
  getMatches: (params?: { commute_id?: number; min_score?: number; transport_mode?: string }) =>
    api.get<Match[]>('/matches/', { params }),
};

// Connections
export const connectionApi = {
  getConnections: (status?: string) =>
    api.get<Connection[]>('/connections/', { params: { status } }),
  sendRequest: (data: { receiver_id: number; intro_note?: string; overlap_percentage?: number; match_score?: number }) =>
    api.post<Connection>('/connections/', data),
  updateStatus: (id: number, status: 'accepted' | 'rejected' | 'cancelled') =>
    api.put<Connection>(`/connections/${id}`, { status }),
};

// Messages
export const messageApi = {
  getMessages: (connectionId: number) => api.get<Message[]>(`/messages/${connectionId}`),
  sendMessage: (connectionId: number, content: string) =>
    api.post<Message>(`/messages/${connectionId}`, { content }),
};

export default api;
