import { create } from 'zustand';
import type { GastosState, CreateGastoDTO, UpdateGastoDTO } from '@/types';
import { gastosService } from '@/services/api';

interface GastosStore extends GastosState {
  loadGastos: () => Promise<void>;
  addGasto: (gasto: CreateGastoDTO) => Promise<void>;
  updateGasto: (id: number, gasto: UpdateGastoDTO) => Promise<void>;
  deleteGasto: (id: number) => Promise<void>;
  setFiltroMes: (mes: string | null) => void;
  clearError: () => void;
}

export const useGastosStore = create<GastosStore>((set, get) => ({
  gastos: [],
  isLoading: false,
  error: null,
  filtroMes: null,

  loadGastos: async () => {
    set({ isLoading: true, error: null });
    try {
      const gastos = await gastosService.getAll();
      set({ gastos, isLoading: false });
    } catch (error) {
      set({
        error: 'Erro ao carregar gastos',
        isLoading: false,
      });
    }
  },

  addGasto: async (gasto: CreateGastoDTO) => {
    set({ isLoading: true, error: null });
    try {
      await gastosService.create(gasto);
      const gastos = await gastosService.getAll();
      set({ gastos, isLoading: false });
    } catch (error) {
      set({
        error: 'Erro ao adicionar gasto',
        isLoading: false,
      });
    }
  },

  updateGasto: async (id: number, gasto: UpdateGastoDTO) => {
    set({ isLoading: true, error: null });
    try {
      await gastosService.update(id, gasto);
      const currentGastos = get().gastos;
      const updatedGastos = currentGastos.map((g) =>
        g.id === id ? { ...g, ...gasto } : g
      );
      set({ gastos: updatedGastos, isLoading: false });
    } catch (error) {
      set({
        error: 'Erro ao atualizar lançamento',
        isLoading: false,
      });
    }
  },

  deleteGasto: async (id: number) => {
    set({ isLoading: true, error: null });
    try {
      await gastosService.delete(id);
      const currentGastos = get().gastos;
      const filteredGastos = currentGastos.filter((g) => g.id !== id);
      set({ gastos: filteredGastos, isLoading: false });
    } catch (error) {
      set({
        error: 'Erro ao deletar gasto',
        isLoading: false,
      });
    }
  },

  setFiltroMes: (mes: string | null) => {
    set({ filtroMes: mes });
  },

  clearError: () => {
    set({ error: null });
  },
}));
