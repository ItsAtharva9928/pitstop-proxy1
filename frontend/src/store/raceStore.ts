import { create } from 'zustand';

export interface DriverData {
  position: number;
  driverNumber: number;
  driverName: string;
  teamColor: string;
  interval: string;
  isPits: boolean;
  isRetired?: boolean;
  compound?: string;   // Tire compound: SOFT, MEDIUM, HARD, INTERMEDIATE, WET
  tireAge?: number;    // Laps on current tire
}

export interface WeatherData {
  AirTemp: string;
  TrackTemp: string;
  Rainfall: string;
}

export interface TrackStatusData {
  Status: string;
  Message: string;
}

interface RaceState {
  leaderboard: DriverData[];
  isLive: boolean;
  connectionStatus: 'polling' | 'connected' | 'disconnected' | 'connecting';
  sessionStatus: 'active' | 'ended';
  reconnectTrigger: number;
  weatherData: WeatherData | null;
  trackStatus: TrackStatusData | null;
  setLeaderboard: (data: DriverData[]) => void;
  setIsLive: (live: boolean) => void;
  setConnectionStatus: (status: 'polling' | 'connected' | 'disconnected' | 'connecting') => void;
  setSessionStatus: (status: 'active' | 'ended') => void;
  setWeatherData: (data: WeatherData) => void;
  setTrackStatus: (status: TrackStatusData | null) => void;
  triggerReconnect: () => void;
}

export const useRaceStore = create<RaceState>((set) => ({
  leaderboard: [],
  isLive: false,
  connectionStatus: 'disconnected',
  sessionStatus: 'ended',
  reconnectTrigger: 0,
  weatherData: null,
  trackStatus: null,
  setLeaderboard: (data) => set({ leaderboard: data }),
  setIsLive: (live) => set({ isLive: live }),
  setConnectionStatus: (status) => set({ connectionStatus: status }),
  setSessionStatus: (status) => set({ sessionStatus: status }),
  setWeatherData: (data) => set({ weatherData: data }),
  setTrackStatus: (status) => set({ trackStatus: status }),
  triggerReconnect: () => set((state) => ({ reconnectTrigger: state.reconnectTrigger + 1 })),
}));
