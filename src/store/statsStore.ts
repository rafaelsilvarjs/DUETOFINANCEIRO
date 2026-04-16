import { create } from 'zustand';
import type { StatisticsState } from '@/types';
import { statsService } from '@/services/api';

interface StatsStore extends StatisticsState {
  loadStats: () => Promise<void>;
  clearError: () => void;
}

export const useStatsStore = create<StatsStore>((set) => ({
  stats: null,
  isLoading: false,
  error: null,

  loadStats: async () => {
    set({ isLoading: true, error: null });
    try {
      const stats = await statsService.getStats();
      set({ stats, isLoading: false });
    } catch (error) {
      set({
        error: 'Erro ao carregar estatísticas',
        isLoading: false,
      });
    }
  },

  clearError: () => {
    set({ error: null });
  },
}));
