import React from 'react';
import renderer, { act } from 'react-test-renderer';
import { usePollingProvider } from '../PollingProvider';
import { useRaceStore } from '../../raceStore';
import { useSettingsStore } from '../../settingsStore';
import { Vibration } from 'react-native';
import { scheduleF1Notification } from '../../../hooks/usePushNotifications';

// Mock expo modules
jest.mock('expo-device', () => ({ isDevice: false }));
jest.mock('expo-notifications', () => ({
  scheduleNotificationAsync: jest.fn(),
  AndroidNotificationPriority: { MAX: 'max' },
}));
jest.mock('react-native', () => {
  const RN = jest.requireActual('react-native');
  RN.Vibration = { vibrate: jest.fn() };
  return RN;
});

// Mock the notification hook
jest.mock('../../../hooks/usePushNotifications', () => ({
  scheduleF1Notification: jest.fn(),
}));

// Mock config
jest.mock('../../../config/api', () => ({
  WORKER_BASE_URL: 'http://localhost:8787',
  POLL_INTERVAL_MS: 999999, // Use huge interval to control polls manually
}));

const TestComponent = () => {
  usePollingProvider();
  return null;
};

const mockLivePayload = {
  isLive: true,
  trackStatus: '1',
  trackMessage: 'AllClear',
  weatherData: { AirTemp: '25', TrackTemp: '38', Humidity: '40', Rainfall: '10' },
  Lines: {
    '44': { Position: '1', GapToLeader: '', Retired: false, InPit: false, Compound: 'SOFT', TireAge: 5 },
    '16': { Position: '2', GapToLeader: '+1.234', Retired: false, InPit: false, Compound: 'MEDIUM', TireAge: 12 },
  },
};

const mockOfflinePayload = {
  isLive: false,
  trackStatus: '1',
  trackMessage: 'AllClear',
  Lines: {},
};

describe('usePollingProvider', () => {
  const initialRaceState = useRaceStore.getState();
  const initialSettingsState = useSettingsStore.getState();

  beforeEach(() => {
    useRaceStore.setState(initialRaceState, true);
    useSettingsStore.setState(initialSettingsState, true);
    useSettingsStore.setState({ proxyUrl: 'http://localhost:8787' });
    
    // Set a default mock implementation so subsequent timer-triggered fetches do not return undefined
    global.fetch = jest.fn().mockImplementation(() =>
      Promise.resolve({
        ok: true,
        json: async () => mockLivePayload,
      })
    ) as jest.Mock;

    jest.clearAllMocks();
    jest.useFakeTimers();
  });

  afterEach(async () => {
    jest.clearAllTimers();
    jest.useRealTimers();
    // Wait 50ms for any pending promise chains (fetch, json) to resolve and terminate
    await new Promise(resolve => setTimeout(resolve, 50));
  });

  it('should set connectionStatus to connected and isLive=true on successful live fetch', async () => {
    let component: renderer.ReactTestRenderer;
    await act(async () => {
      component = renderer.create(<TestComponent />);
      await Promise.resolve();
    });

    const state = useRaceStore.getState();
    expect(state.connectionStatus).toBe('connected');
    expect(state.isLive).toBe(true);
    expect(state.sessionStatus).toBe('active');
    expect(state.weatherData).toEqual(mockLivePayload.weatherData);

    act(() => {
      component!.unmount();
    });
  });

  it('should set isLive=false and sessionStatus=ended when session is offline', async () => {
    global.fetch = jest.fn().mockImplementation(() =>
      Promise.resolve({
        ok: true,
        json: async () => mockOfflinePayload,
      })
    ) as jest.Mock;

    let component: renderer.ReactTestRenderer;
    await act(async () => {
      component = renderer.create(<TestComponent />);
      await Promise.resolve();
    });

    const state = useRaceStore.getState();
    expect(state.isLive).toBe(false);
    expect(state.sessionStatus).toBe('ended');
    expect(state.connectionStatus).toBe('connected');

    act(() => {
      component!.unmount();
    });
  });

  it('should set connectionStatus to disconnected on fetch failure', async () => {
    global.fetch = jest.fn().mockRejectedValue(new Error('Network Error')) as jest.Mock;

    let component: renderer.ReactTestRenderer;
    await act(async () => {
      component = renderer.create(<TestComponent />);
      await Promise.resolve();
    });

    expect(useRaceStore.getState().connectionStatus).toBe('disconnected');

    act(() => {
      component!.unmount();
    });
  });

  it('should populate leaderboard with driver data from Lines', async () => {
    let component: renderer.ReactTestRenderer;
    await act(async () => {
      component = renderer.create(<TestComponent />);
      await Promise.resolve();
    });

    const lb = useRaceStore.getState().leaderboard;
    expect(lb.length).toBeGreaterThanOrEqual(2);
    const driver44 = lb.find((d) => d.driverNumber === 44);
    expect(driver44).toBeDefined();
    expect(driver44?.position).toBe(1);
    expect(driver44?.compound).toBe('SOFT');
    expect(driver44?.tireAge).toBe(5);

    act(() => {
      component!.unmount();
    });
  });

  it('should handle track status flag alerts and vibrations', async () => {
    // 1. Initial poll returns status '1' (announces session live since prevTrack is null)
    global.fetch = jest.fn().mockImplementationOnce(() =>
      Promise.resolve({
        ok: true,
        json: async () => ({ ...mockLivePayload, trackStatus: '1' }),
      })
    ) as jest.Mock;

    let component: renderer.ReactTestRenderer;
    await act(async () => {
      component = renderer.create(<TestComponent />);
      await Promise.resolve();
    });

    expect(Vibration.vibrate).not.toHaveBeenCalled();
    expect(scheduleF1Notification).toHaveBeenCalledWith('🟢 SESSION LIVE', 'The session has started!');

    // Clear calls
    (scheduleF1Notification as jest.Mock).mockClear();
    (Vibration.vibrate as jest.Mock).mockClear();

    // 2. Next poll changes status to '5' (RED FLAG)
    global.fetch = jest.fn().mockImplementationOnce(() =>
      Promise.resolve({
        ok: true,
        json: async () => ({ ...mockLivePayload, trackStatus: '5', trackMessage: 'Red Flag' }),
      })
    ) as jest.Mock;

    await act(async () => {
      jest.advanceTimersByTime(999999);
      await Promise.resolve();
    });

    expect(Vibration.vibrate).toHaveBeenCalledWith([0, 300, 150, 300, 150, 300]);
    expect(scheduleF1Notification).toHaveBeenCalledWith('🔴 RED FLAG', 'Session suspended');

    // 3. Next poll changes status to '4' (SAFETY CAR)
    global.fetch = jest.fn().mockImplementationOnce(() =>
      Promise.resolve({
        ok: true,
        json: async () => ({ ...mockLivePayload, trackStatus: '4', trackMessage: 'Safety Car' }),
      })
    ) as jest.Mock;

    await act(async () => {
      jest.advanceTimersByTime(999999);
      await Promise.resolve();
    });

    expect(Vibration.vibrate).toHaveBeenCalledWith([0, 200, 100, 200]);
    expect(scheduleF1Notification).toHaveBeenCalledWith('🟡 SAFETY CAR', 'Safety Car deployed');

    // 4. Next poll changes status to '6' (VSC)
    global.fetch = jest.fn().mockImplementationOnce(() =>
      Promise.resolve({
        ok: true,
        json: async () => ({ ...mockLivePayload, trackStatus: '6', trackMessage: 'VSC' }),
      })
    ) as jest.Mock;

    await act(async () => {
      jest.advanceTimersByTime(999999);
      await Promise.resolve();
    });

    expect(Vibration.vibrate).toHaveBeenCalledWith([0, 200, 100, 200]);
    expect(scheduleF1Notification).toHaveBeenCalledWith('🟡 VIRTUAL SAFETY CAR', 'VSC in effect');

    // 4.1 Next poll changes status to '7' (VSC ENDING)
    global.fetch = jest.fn().mockImplementationOnce(() =>
      Promise.resolve({
        ok: true,
        json: async () => ({ ...mockLivePayload, trackStatus: '7', trackMessage: 'VSC Ending' }),
      })
    ) as jest.Mock;

    await act(async () => {
      jest.advanceTimersByTime(999999);
      await Promise.resolve();
    });

    expect(Vibration.vibrate).toHaveBeenCalledWith([0, 100, 50, 100]);
    expect(scheduleF1Notification).toHaveBeenCalledWith('🟡 VSC ENDING', 'Virtual Safety Car ending');

    // 5. Next poll changes status back to '1' (TRACK CLEAR)
    global.fetch = jest.fn().mockImplementationOnce(() =>
      Promise.resolve({
        ok: true,
        json: async () => ({ ...mockLivePayload, trackStatus: '1', trackMessage: 'Track Clear' }),
      })
    ) as jest.Mock;

    await act(async () => {
      jest.advanceTimersByTime(999999);
      await Promise.resolve();
    });

    expect(Vibration.vibrate).toHaveBeenCalledWith([0, 100, 50, 100]);
    expect(scheduleF1Notification).toHaveBeenCalledWith('🟢 TRACK CLEAR', 'Racing has resumed!');

    act(() => {
      component!.unmount();
    });
  });

  it('should trigger notifications for retired drivers and pit lane events for favorite drivers', async () => {
    // Enable settings in store
    useSettingsStore.setState({
      favoriteDriver: 'HAM',
      pitLaneAlerts: true,
      driverNotifications: true,
    });

    // Initial state setup via first poll
    global.fetch = jest.fn().mockImplementationOnce(() =>
      Promise.resolve({
        ok: true,
        json: async () => ({
          ...mockLivePayload,
          Lines: {
            '44': { Position: '1', GapToLeader: '', Retired: false, InPit: false },
            '16': { Position: '2', GapToLeader: '+1.234', Retired: false, InPit: false },
          },
        }),
      })
    ) as jest.Mock;

    let component: renderer.ReactTestRenderer;
    await act(async () => {
      component = renderer.create(<TestComponent />);
      await Promise.resolve();
    });

    // Clear the initial "session live" notification mock call
    (scheduleF1Notification as jest.Mock).mockClear();

    // 1. HAM (favorite) enters pits, LEC retires
    global.fetch = jest.fn().mockImplementationOnce(() =>
      Promise.resolve({
        ok: true,
        json: async () => ({
          ...mockLivePayload,
          Lines: {
            '44': { Position: '1', GapToLeader: '', Retired: false, InPit: true },
            '16': { Position: '2', GapToLeader: '+1.234', Retired: true, InPit: false },
          },
        }),
      })
    ) as jest.Mock;

    await act(async () => {
      jest.advanceTimersByTime(999999);
      await Promise.resolve();
    });

    expect(scheduleF1Notification).toHaveBeenCalledWith('🔧 PIT STOP', 'HAM has entered the pits!');
    expect(scheduleF1Notification).toHaveBeenCalledWith('⛔ DRIVER RETIRED', 'LEC #16 is OUT of the session!');

    // Reset calls
    (scheduleF1Notification as jest.Mock).mockClear();

    // 2. HAM exits pits
    global.fetch = jest.fn().mockImplementationOnce(() =>
      Promise.resolve({
        ok: true,
        json: async () => ({
          ...mockLivePayload,
          Lines: {
            '44': { Position: '1', GapToLeader: '', Retired: false, InPit: false },
            '16': { Position: '2', GapToLeader: '+1.234', Retired: true, InPit: false },
          },
        }),
      })
    ) as jest.Mock;

    await act(async () => {
      jest.advanceTimersByTime(999999);
      await Promise.resolve();
    });

    expect(scheduleF1Notification).toHaveBeenCalledWith('🏎 OUT OF PITS', 'HAM is back on track!');

    act(() => {
      component!.unmount();
    });
  });

  it('should parse special gap strings correctly during sorting', async () => {
    global.fetch = jest.fn().mockImplementationOnce(() =>
      Promise.resolve({
        ok: true,
        json: async () => ({
          ...mockLivePayload,
          Lines: {
            '44': { Position: 99, GapToLeader: 'LEADER' },
            '16': { Position: 99, GapToLeader: '+1.234' },
            '81': { Position: 99, GapToLeader: '+1 LAP' },
            '11': { Position: 99, GapToLeader: 'RETIRED' },
            '14': { Position: 99, GapToLeader: '3 STOPS' },
            '22': { Position: 99, GapToLeader: 'invalid-gap' },
            '23': { Position: 99, GapToLeader: undefined },
          },
        }),
      })
    ) as jest.Mock;

    let component: renderer.ReactTestRenderer;
    await act(async () => {
      component = renderer.create(<TestComponent />);
      await Promise.resolve();
    });

    const lb = useRaceStore.getState().leaderboard;
    // Verify sorting output matches expected order based on intervals
    // 44 (LEADER = 0), 16 (+1.234 = 1.234), 22 (invalid = 999), 23 (undefined = 999), 81 (+1 LAP = 1001), 14 (3 STOPS = 9998), 11 (RETIRED = 9999)
    // Note: 22 and 23 both have score 999. In the sorted list they should be sorted stably.
    const indexOf44 = lb.findIndex(d => d.driverNumber === 44);
    const indexOf16 = lb.findIndex(d => d.driverNumber === 16);
    const indexOf22 = lb.findIndex(d => d.driverNumber === 22);
    const indexOf23 = lb.findIndex(d => d.driverNumber === 23);
    const indexOf81 = lb.findIndex(d => d.driverNumber === 81);
    const indexOf14 = lb.findIndex(d => d.driverNumber === 14);
    const indexOf11 = lb.findIndex(d => d.driverNumber === 11);

    expect(indexOf44).toBeLessThan(indexOf16);
    expect(indexOf16).toBeLessThan(indexOf22);
    expect(indexOf16).toBeLessThan(indexOf23);
    expect(indexOf22).toBeLessThan(indexOf81);
    expect(indexOf23).toBeLessThan(indexOf81);
    expect(indexOf81).toBeLessThan(indexOf14);
    expect(indexOf14).toBeLessThan(indexOf11);

    act(() => {
      component!.unmount();
    });
  });

  it('should remain disconnected if proxyUrl is empty', async () => {
    useSettingsStore.setState({ proxyUrl: '' });

    let component: renderer.ReactTestRenderer;
    await act(async () => {
      component = renderer.create(<TestComponent />);
      await Promise.resolve();
    });

    const state = useRaceStore.getState();
    expect(state.connectionStatus).toBe('disconnected');
    expect(state.isLive).toBe(false);

    act(() => {
      component!.unmount();
    });
  });

  it('should handle non-OK responses from proxy', async () => {
    global.fetch = jest.fn().mockImplementation(() =>
      Promise.resolve({
        ok: false,
        status: 502,
      })
    ) as jest.Mock;

    let component: renderer.ReactTestRenderer;
    await act(async () => {
      component = renderer.create(<TestComponent />);
      await Promise.resolve();
    });

    const state = useRaceStore.getState();
    expect(state.connectionStatus).toBe('disconnected');

    act(() => {
      component!.unmount();
    });
  });

  it('should handle unmounting before fetch completes without throwing errors', async () => {
    let resolveFetch: any;
    global.fetch = jest.fn().mockImplementation(() =>
      new Promise((resolve) => {
        resolveFetch = resolve;
      })
    ) as jest.Mock;

    let component: renderer.ReactTestRenderer;
    await act(async () => {
      component = renderer.create(<TestComponent />);
      await Promise.resolve();
    });

    // Unmount while fetch is pending
    act(() => {
      component!.unmount();
    });

    // Resolve fetch now
    await act(async () => {
      resolveFetch({
        ok: true,
        json: async () => mockLivePayload,
      });
      await Promise.resolve();
    });
  });

  it('should fallback to IntervalToPositionAhead when GapToLeader is missing', async () => {
    global.fetch = jest.fn().mockImplementationOnce(() =>
      Promise.resolve({
        ok: true,
        json: async () => ({
          ...mockLivePayload,
          Lines: {
            '44': { Position: '1', GapToLeader: '' },
            '16': { Position: '2', IntervalToPositionAhead: { Value: '+1.5' } },
          },
        }),
      })
    ) as jest.Mock;

    let component: renderer.ReactTestRenderer;
    await act(async () => {
      component = renderer.create(<TestComponent />);
      await Promise.resolve();
    });

    const lb = useRaceStore.getState().leaderboard;
    const lec = lb.find((d) => d.driverNumber === 16);
    expect(lec?.interval).toBe('+1.5');

    act(() => {
      component!.unmount();
    });
  });

  it('should handle unlisted registry drivers and invalid gap strings', async () => {
    global.fetch = jest.fn().mockImplementationOnce(() =>
      Promise.resolve({
        ok: true,
        json: async () => ({
          ...mockLivePayload,
          Lines: {
            '99': { Position: '1', GapToLeader: 'invalid-gap' },
          },
        }),
      })
    ) as jest.Mock;

    let component: renderer.ReactTestRenderer;
    await act(async () => {
      component = renderer.create(<TestComponent />);
      await Promise.resolve();
    });

    const lb = useRaceStore.getState().leaderboard;
    const driver99 = lb.find((d) => d.driverNumber === 99);
    expect(driver99).toBeDefined();
    expect(driver99?.driverName).toBe('99'); // Fallback to driver number string

    act(() => {
      component!.unmount();
    });
  });
});
