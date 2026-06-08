/**
 * PollingProvider — HTTP polling data layer (BYOP edition)
 *
 * Reads the user-configured proxy URL from the Zustand settings store.
 * If no URL is saved (first launch / onboarding incomplete) it stays idle.
 * Otherwise, polls the Cloudflare Worker every POLL_INTERVAL_MS (3s).
 * Normalises the payload into Zustand raceStore.
 * Fires expo-notifications for track status changes and driver events.
 */
import { useEffect, useRef } from 'react';
import { Vibration } from 'react-native';
import { useRaceStore, DriverData } from '../raceStore';
import { useSettingsStore } from '../settingsStore';
import { scheduleF1Notification } from '../../hooks/usePushNotifications';
import { POLL_INTERVAL_MS } from '../../config/api';

// 2026 driver registry — maps race number → { code, team color }
const DRIVER_REGISTRY: Record<string, { name: string; color: string }> = {
  '1':  { name: 'VER', color: '#3671C6' }, // World champion holds #1
  '4':  { name: 'NOR', color: '#FF8000' },
  '81': { name: 'PIA', color: '#FF8000' },
  '33': { name: 'VER', color: '#3671C6' },
  '11': { name: 'PER', color: '#3671C6' },
  '16': { name: 'LEC', color: '#E80020' },
  '44': { name: 'HAM', color: '#E80020' },
  '55': { name: 'SAI', color: '#005AFF' },
  '63': { name: 'RUS', color: '#27F4D2' },
  '12': { name: 'ANT', color: '#27F4D2' },
  '14': { name: 'ALO', color: '#229971' },
  '18': { name: 'STR', color: '#229971' },
  '23': { name: 'ALB', color: '#005AFF' },
  '43': { name: 'COL', color: '#005AFF' },
  '10': { name: 'GAS', color: '#FF87BC' },
  '41': { name: 'LIN', color: '#FF87BC' },
  '27': { name: 'HUL', color: '#00E701' },
  '5':  { name: 'BOR', color: '#00E701' },
  '77': { name: 'BOT', color: '#00E701' },
  '31': { name: 'OCO', color: '#FFFFFF' },
  '87': { name: 'BEA', color: '#FFFFFF' },
  '30': { name: 'LAW', color: '#6692FF' },
  '6':  { name: 'HAD', color: '#6692FF' },
  '22': { name: 'TSU', color: '#3671C6' },
};

/** Parse a gap string to a sortable number */
const parseSortGap = (gapStr: string): number => {
  if (!gapStr) return 999;
  const lower = gapStr.toLowerCase();
  if (lower === 'leader') return 0;
  if (lower.includes('lap')) {
    // Handle '+1 LAP', '+2 LAPS' — strip + before parseInt
    const laps = parseInt(lower.replace('+', ''));
    return isNaN(laps) ? 1000 : 1000 + laps;
  }
  if (lower === 'dnf' || lower === 'out' || lower === 'retired') return 9999;
  if (lower.includes('stop')) return 9998;
  const val = parseFloat(gapStr.replace('+', '').trim());
  return isNaN(val) ? 999 : val;
};

export const usePollingProvider = () => {
  const setLeaderboard = useRaceStore((s) => s.setLeaderboard);
  const setConnectionStatus = useRaceStore((s) => s.setConnectionStatus);
  const setSessionStatus = useRaceStore((s) => s.setSessionStatus);
  const setTrackStatus = useRaceStore((s) => s.setTrackStatus);
  const setIsLive = useRaceStore((s) => s.setIsLive);
  const reconnectTrigger = useRaceStore((s) => s.reconnectTrigger);

  // BYOP: read URL dynamically — re-runs effect when user configures/changes it
  const proxyUrl = useSettingsStore((s) => s.proxyUrl);

  const intervalRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isMounted = useRef(true);
  // Per-hook instance ref for track status — survives React Fast Refresh correctly
  const prevTrackRef = useRef<string | null>(null);

  useEffect(() => {
    isMounted.current = true;
    // Reset track status on reconnect or URL change
    prevTrackRef.current = null;

    // ── Guard: skip polling until the user has configured a proxy URL ────────
    if (!proxyUrl) {
      setConnectionStatus('disconnected');
      setIsLive(false);
      return;
    }

    const poll = async () => {
      try {
        // Show spinner on first poll or after disconnect
        if (useRaceStore.getState().connectionStatus !== 'connected') {
          setConnectionStatus('connecting');
        }

        const res = await fetch(proxyUrl, {
          method: 'GET',
          headers: { 'Accept': 'application/json' },
        });

        if (!res.ok) {
          if (isMounted.current) setConnectionStatus('disconnected');
          return;
        }

        const payload = await res.json() as {
          isLive: boolean;
          trackStatus: string;
          trackMessage: string;
          weatherData?: { AirTemp: string; TrackTemp: string; Humidity: string; Rainfall: string };
          Lines: Record<string, any>;
        };

        if (!isMounted.current) return;

        // ── Store Weather Data ───────────────────────────────────────────
        if (payload.weatherData) {
          useRaceStore.getState().setWeatherData(payload.weatherData);
        }

        // ── Update live flag ─────────────────────────────────────────────
        setIsLive(payload.isLive);

        if (!payload.isLive) {
          setSessionStatus('ended');
          setConnectionStatus('connected');
          return;
        }

        setConnectionStatus('connected');
        setSessionStatus('active');

        // ── Track Status / Notifications ─────────────────────────────────
        const newStatus = payload.trackStatus;
        const { alertOnFlags } = useSettingsStore.getState();

        if (alertOnFlags && newStatus !== prevTrackRef.current) {
          if (prevTrackRef.current === null && newStatus === '1') {
            // Very first data point on a live session — announce race start
            scheduleF1Notification('🟢 SESSION LIVE', 'The session has started!');
          } else if (prevTrackRef.current !== null) {
            if (newStatus === '5') {
              Vibration.vibrate([0, 300, 150, 300, 150, 300]);
              scheduleF1Notification('🔴 RED FLAG', `Session suspended`);
            } else if (newStatus === '4') {
              Vibration.vibrate([0, 200, 100, 200]);
              scheduleF1Notification('🟡 SAFETY CAR', `Safety Car deployed`);
            } else if (newStatus === '6') {
              Vibration.vibrate([0, 200, 100, 200]);
              scheduleF1Notification('🟡 VIRTUAL SAFETY CAR', `VSC in effect`);
            } else if (newStatus === '7') {
              Vibration.vibrate([0, 100, 50, 100]);
              scheduleF1Notification('🟡 VSC ENDING', 'Virtual Safety Car ending');
            } else if (
              newStatus === '1' &&
              (prevTrackRef.current === '5' ||
                prevTrackRef.current === '4' ||
                prevTrackRef.current === '6' ||
                prevTrackRef.current === '7')
            ) {
              Vibration.vibrate([0, 100, 50, 100]);
              scheduleF1Notification('🟢 TRACK CLEAR', 'Racing has resumed!');
            }
          }
        }

        prevTrackRef.current = newStatus;
        setTrackStatus({ Status: newStatus, Message: payload.trackMessage ?? '' });

        // ── Build Leaderboard ────────────────────────────────────────────
        const prevLeaderboard = useRaceStore.getState().leaderboard;
        const driverMap = new Map<number, DriverData>(
          prevLeaderboard.map((d) => [d.driverNumber, { ...d }])
        );

        // Pre-populate from registry if empty
        if (driverMap.size === 0) {
          const seen = new Set<string>();
          for (const [numStr, info] of Object.entries(DRIVER_REGISTRY)) {
            const key = `${info.name}-${info.color}`;
            if (seen.has(key)) continue;
            seen.add(key);
            const num = parseInt(numStr, 10);
            driverMap.set(num, {
              driverNumber: num,
              driverName: info.name,
              teamColor: info.color,
              position: 99,
              interval: '',
              isPits: false,
              isRetired: false,
            });
          }
        }

        for (const [numStr, lineData] of Object.entries(payload.Lines)) {
          const raw = lineData as any;
          const num = parseInt(numStr, 10);

          const existing: DriverData = driverMap.get(num) ?? {
            driverNumber: num,
            driverName: DRIVER_REGISTRY[numStr]?.name ?? numStr,
            teamColor: DRIVER_REGISTRY[numStr]?.color ?? '#8A968A',
            position: 99,
            interval: '',
            isPits: false,
            isRetired: false,
          };

          if (raw.Position !== undefined) existing.position = parseInt(raw.Position, 10) || 99;
          if (raw.InPit !== undefined) existing.isPits = !!raw.InPit;
          if (raw.Retired !== undefined) existing.isRetired = !!raw.Retired;
          if (raw.Stopped !== undefined && raw.Stopped) existing.isRetired = true;

          // Gap / Interval
          if (raw.GapToLeader !== undefined) {
            existing.interval = raw.GapToLeader === '' ? 'LEADER' : raw.GapToLeader;
          } else if (raw.IntervalToPositionAhead?.Value && existing.interval === '') {
            existing.interval = raw.IntervalToPositionAhead.Value;
          }

          // Tires
          if (raw.Compound) existing.compound = raw.Compound;
          if (raw.TireAge !== undefined) existing.tireAge = Number(raw.TireAge);

          driverMap.set(num, existing);
        }

        // Sort by Position, then gap
        const sorted = Array.from(driverMap.values()).sort((a, b) => {
          const posA = isNaN(a.position) ? 99 : a.position;
          const posB = isNaN(b.position) ? 99 : b.position;
          if (posA < 99 && posB < 99) return posA - posB;
          if (posA < 99 && posB >= 99) return -1;
          if (posB < 99 && posA >= 99) return 1;
          const diff = parseSortGap(a.interval) - parseSortGap(b.interval);
          if (diff === 0) return posA - posB;
          return diff;
        });

        // Re-assign sequential positions
        sorted.forEach((d, i) => (d.position = i + 1));

        // ── Driver event notifications ────────────────────────────────────
        const { driverNotifications, favoriteDriver, pitLaneAlerts } = useSettingsStore.getState();

        if (driverNotifications && prevLeaderboard.length > 0) {
          sorted.forEach((driver) => {
            const prev = prevLeaderboard.find((d) => d.driverNumber === driver.driverNumber);
            if (!prev) return;

            // DNF / Retired
            if (!prev.isRetired && driver.isRetired) {
              scheduleF1Notification(
                '⛔ DRIVER RETIRED',
                `${driver.driverName} #${driver.driverNumber} is OUT of the session!`
              );
            }

            // Favorite driver pit alerts
            if (
              pitLaneAlerts &&
              favoriteDriver &&
              (driver.driverName === favoriteDriver || driver.driverNumber.toString() === favoriteDriver)
            ) {
              if (!prev.isPits && driver.isPits) {
                scheduleF1Notification('🔧 PIT STOP', `${driver.driverName} has entered the pits!`);
              } else if (prev.isPits && !driver.isPits) {
                scheduleF1Notification('🏎 OUT OF PITS', `${driver.driverName} is back on track!`);
              }
            }
          });
        }

        setLeaderboard(sorted);
      } catch (err) {
        if (isMounted.current) {
          console.error('[PollingProvider] fetch error:', err);
          setConnectionStatus('disconnected');
        }
      }
    };

    // Recursive setTimeout — always waits POLL_INTERVAL_MS *after* the
    // previous fetch completes, so we never have two in-flight at once.
    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    const schedulePoll = () => {
      timeoutId = setTimeout(async () => {
        await poll();
        if (isMounted.current) schedulePoll();
      }, POLL_INTERVAL_MS);
    };

    // Kick off immediately, then recurse
    poll().then(() => {
      if (isMounted.current) schedulePoll();
    });

    return () => {
      isMounted.current = false;
      if (timeoutId) {
        clearTimeout(timeoutId);
        timeoutId = null;
      }
    };
  }, [proxyUrl, reconnectTrigger]);
};
