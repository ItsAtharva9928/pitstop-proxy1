import { create } from 'zustand';
import { JOLPICA_BASE, getCurrentSeason } from '../config/api';

export interface StandingData {
  position: string;
  points: string;
  Driver: {
    givenName: string;
    familyName: string;
    driverId: string;
  };
  Constructors: {
    name: string;
    constructorId: string;
  }[];
}

interface HistoricalState {
  standings: StandingData[];
  season: number;
  isLoading: boolean;
  fetchStandings: () => Promise<void>;
}

export const useHistoricalStore = create<HistoricalState>((set) => ({
  standings: [],
  season: getCurrentSeason(),
  isLoading: false,
  fetchStandings: async () => {
    set({ isLoading: true });
    const season = getCurrentSeason();
    try {
      const res = await fetch(`${JOLPICA_BASE}/${season}/driverStandings.json`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const lists = data?.MRData?.StandingsTable?.StandingsLists;
      const list = lists?.[0]?.DriverStandings ?? [];
      set({ standings: list, season, isLoading: false });
    } catch (err) {
      console.warn(`[historicalStore] ${season} standings failed, trying current:`, err);
      try {
        // Fallback to "current" keyword
        const fallback = await fetch(`${JOLPICA_BASE}/current/driverStandings.json`);
        const fd = await fallback.json();
        const list = fd?.MRData?.StandingsTable?.StandingsLists?.[0]?.DriverStandings ?? [];
        set({ standings: list, season, isLoading: false });
      } catch (fallbackErr) {
        console.error('[historicalStore] All standings fetches failed:', fallbackErr);
        set({ isLoading: false });
      }
    }
  },
}));
