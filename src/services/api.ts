import axios from 'axios';
import type {
  LoginPayload,
  CreateGastoDTO,
  UpdateGastoDTO,
  Gasto,
  Statistics,
  AuthResponse,
} from '@/types';

const API_URL = '/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Autenticação
export const authService = {
  login: async (payload: LoginPayload): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/login', payload);
    return response.data;
  },
};

// Gastos
export const gastosService = {
  create: async (gasto: CreateGastoDTO): Promise<{ success: boolean; id: number }> => {
    const response = await api.post('/gastos', gasto);
    return response.data;
  },

  getAll: async (): Promise<Gasto[]> => {
    const response = await api.get<Gasto[]>('/gastos');
    return response.data;
  },

  update: async (id: number, gasto: UpdateGastoDTO): Promise<{ success: boolean }> => {
    const response = await api.put(`/gastos/${id}`, gasto);
    return response.data;
  },

  delete: async (id: number): Promise<{ success: boolean }> => {
    const response = await api.delete(`/gastos/${id}`);
    return response.data;
  },
};

// Estatísticas
export const statsService = {
  getStats: async (): Promise<Statistics> => {
    const response = await api.get<Statistics>('/stats');
    return response.data;
  },
};

export default api;
