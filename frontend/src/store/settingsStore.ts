import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type GapDisplayMode = 'INTERVAL' | 'LEADER';
export type TemperatureUnit = 'C' | 'F';

/** Preset accent color options */
export const ACCENT_PRESETS = [
  // Team colors
  { label: 'F1 Red',        value: '#E8002D', group: 'F1'       },
  { label: 'Red Bull',      value: '#3671C6', group: 'Teams'    },
  { label: 'Ferrari',       value: '#E80020', group: 'Teams'    },
  { label: 'McLaren',       value: '#FF8000', group: 'Teams'    },
  { label: 'Mercedes',      value: '#27F4D2', group: 'Teams'    },
  { label: 'Aston Martin',  value: '#229971', group: 'Teams'    },
  { label: 'Alpine',        value: '#FF87BC', group: 'Teams'    },
  { label: 'Williams',      value: '#64C4FF', group: 'Teams'    },
  // Material palette
  { label: 'Mint',          value: '#00C896', group: 'Material' },
  { label: 'Lavender',      value: '#A78BFA', group: 'Material' },
  { label: 'Peach',         value: '#FB923C', group: 'Material' },
  { label: 'Amber',         value: '#FBBF24', group: 'Material' },
  { label: 'Coral',         value: '#F87171', group: 'Material' },
  { label: 'Sky',           value: '#38BDF8', group: 'Material' },
];

export interface SettingsState {
  // Gateway
  proxyUrl: string;
  // Favourite
  favoriteDriver: string;
  favoriteTeam: string;
  // Display
  gapDisplayMode: GapDisplayMode;
  temperatureUnit: TemperatureUnit;
  showDRSZones: boolean;
  // Accent color
  accentColor: string;
  // Alerts & Notifications
  alertOnFlags: boolean;
  pitLaneAlerts: boolean;
  driverNotifications: boolean;
  // Actions
  setProxyUrl: (url: string) => void;
  setFavoriteDriver: (driver: string) => void;
  setFavoriteTeam: (team: string) => void;
  setGapDisplayMode: (mode: GapDisplayMode) => void;
  setAlertOnFlags: (enabled: boolean) => void;
  setTemperatureUnit: (unit: TemperatureUnit) => void;
  setShowDRSZones: (show: boolean) => void;
  setPitLaneAlerts: (enabled: boolean) => void;
  setDriverNotifications: (enabled: boolean) => void;
  setAccentColor: (color: string) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      proxyUrl: '',
      favoriteDriver: '',
      favoriteTeam: '',
      gapDisplayMode: 'INTERVAL',
      temperatureUnit: 'C',
      showDRSZones: true,
      accentColor: '#E8002D',
      alertOnFlags: true,
      pitLaneAlerts: true,
      driverNotifications: true,
      setProxyUrl: (url) => set({ proxyUrl: url.trim() }),
      setFavoriteDriver: (driver) => set({ favoriteDriver: driver }),
      setFavoriteTeam: (team) => set({ favoriteTeam: team }),
      setGapDisplayMode: (mode) => set({ gapDisplayMode: mode }),
      setAlertOnFlags: (enabled) => set({ alertOnFlags: enabled }),
      setTemperatureUnit: (unit) => set({ temperatureUnit: unit }),
      setShowDRSZones: (show) => set({ showDRSZones: show }),
      setPitLaneAlerts: (enabled) => set({ pitLaneAlerts: enabled }),
      setDriverNotifications: (enabled) => set({ driverNotifications: enabled }),
      setAccentColor: (color) => set({ accentColor: color }),
    }),
    {
      name: 'pitstop-settings',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
