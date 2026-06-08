import { create } from 'zustand';
import { JOLPICA_BASE } from '../config/api';

export interface JolpicaCircuit {
  circuitId: string;
  circuitName: string;
  Location: {
    lat: string;
    long: string;
    locality: string;
    country: string;
  };
}

export interface JolpicaRace {
  season: string;
  round: string;
  raceName: string;
  Circuit: JolpicaCircuit;
  date: string;
  time: string;
}

interface CircuitState {
  currentRace: JolpicaRace | null;
  isLoading: boolean;
  fetchCurrentRace: () => Promise<void>;
}

export const useCircuitStore = create<CircuitState>((set) => ({
  currentRace: null,
  isLoading: false,
  fetchCurrentRace: async () => {
    set({ isLoading: true });
    try {
      // "current/next" returns the next upcoming race in current season
      const res = await fetch(`${JOLPICA_BASE}/current/next.json`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const races = data?.MRData?.RaceTable?.Races ?? [];

      if (races.length > 0) {
        set({ currentRace: races[0], isLoading: false });
        return;
      }
      throw new Error('No next race found');
    } catch (err) {
      console.warn('[circuitStore] /next failed, falling back to /last:', err);
      try {
        const fallback = await fetch(`${JOLPICA_BASE}/current/last.json`);
        if (!fallback.ok) throw new Error(`Fallback HTTP ${fallback.status}`);
        const fd = await fallback.json();
        const race = fd?.MRData?.RaceTable?.Races?.[0] ?? null;
        set({ currentRace: race, isLoading: false });
      } catch (fallbackErr) {
        console.error('[circuitStore] All circuit fetches failed:', fallbackErr);
        set({ isLoading: false });
      }
    }
  },
}));
