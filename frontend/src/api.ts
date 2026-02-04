import axios from 'axios';
import { Application, AuthResponse } from './types';

const API_URL = '/api';

const getAuthHeader = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const api = {
  // Auth
  login: (email: string, password: string) => 
    axios.post<AuthResponse>(`${API_URL}/auth/login`, { email, password }),
  register: (email: string, password: string) => 
    axios.post<AuthResponse>(`${API_URL}/auth/register`, { email, password }),
  
  // Applications
  getApplications: () => 
    axios.get<Application[]>(`${API_URL}/applications`, { headers: getAuthHeader() }),
  createApplication: (data: Omit<Application, '_id' | 'userId'>) => 
    axios.post<Application>(`${API_URL}/applications`, data, { headers: getAuthHeader() }),
  updateApplication: (id: string, data: Partial<Application>) => 
    axios.put<Application>(`${API_URL}/applications/${id}`, data, { headers: getAuthHeader() }),
  deleteApplication: (id: string) => 
    axios.delete(`${API_URL}/applications/${id}`, { headers: getAuthHeader() })
};