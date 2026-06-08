import { useRaceStore } from '../raceStore';

describe('RaceStore', () => {
  const initialState = useRaceStore.getState();

  beforeEach(() => {
    useRaceStore.setState(initialState, true);
  });

  it('should initialize with default state', () => {
    const state = useRaceStore.getState();
    expect(state.leaderboard).toEqual([]);
    expect(state.connectionStatus).toBe('disconnected');
    expect(state.isLive).toBe(false);
    expect(state.sessionStatus).toBe('ended');
    expect(state.weatherData).toBeNull();
    expect(state.trackStatus).toBeNull();
    expect(state.reconnectTrigger).toBe(0);
  });

  it('should update leaderboard correctly on state mutation', () => {
    const mockData = [
      { position: 1, driverNumber: 1, driverName: 'VER', teamColor: '#3671C6', interval: 'Leader', isPits: false },
      { position: 2, driverNumber: 4, driverName: 'NOR', teamColor: '#FF8000', interval: '+1.234', isPits: false }
    ];
    
    useRaceStore.getState().setLeaderboard(mockData);
    
    expect(useRaceStore.getState().leaderboard).toEqual(mockData);
  });

  it('should handle connection status changes, including disconnection edge cases', () => {
    // Test transition to polling (new polling architecture status)
    useRaceStore.getState().setConnectionStatus('polling');
    expect(useRaceStore.getState().connectionStatus).toBe('polling');
    
    // Test transition to connected
    useRaceStore.getState().setConnectionStatus('connected');
    expect(useRaceStore.getState().connectionStatus).toBe('connected');
    
    // Test disconnection
    useRaceStore.getState().setConnectionStatus('disconnected');
    expect(useRaceStore.getState().connectionStatus).toBe('disconnected');
  });

  it('should update isLive flag', () => {
    useRaceStore.getState().setIsLive(true);
    expect(useRaceStore.getState().isLive).toBe(true);
    useRaceStore.getState().setIsLive(false);
    expect(useRaceStore.getState().isLive).toBe(false);
  });

  it('should allow clearing leaderboard upon disconnection if required', () => {
    // Populate
    const mockData = [
      { position: 1, driverNumber: 1, driverName: 'VER', teamColor: '#3671C6', interval: 'Leader', isPits: false }
    ];
    useRaceStore.getState().setLeaderboard(mockData);
    useRaceStore.getState().setConnectionStatus('connected');
    
    // Disconnect and manually clear leaderboard
    useRaceStore.getState().setConnectionStatus('disconnected');
    useRaceStore.getState().setLeaderboard([]);
    
    expect(useRaceStore.getState().connectionStatus).toBe('disconnected');
    expect(useRaceStore.getState().leaderboard).toEqual([]);
  });

  it('should update weatherData correctly', () => {
    const mockWeather = {
      AirTemp: '21.5',
      TrackTemp: '34.2',
      Rainfall: '0',
    };
    useRaceStore.getState().setWeatherData(mockWeather);
    expect(useRaceStore.getState().weatherData).toEqual(mockWeather);
  });

  it('should update trackStatus correctly', () => {
    const mockStatus = {
      Status: '1',
      Message: 'Track Clear',
    };
    useRaceStore.getState().setTrackStatus(mockStatus);
    expect(useRaceStore.getState().trackStatus).toEqual(mockStatus);

    useRaceStore.getState().setTrackStatus(null);
    expect(useRaceStore.getState().trackStatus).toBeNull();
  });

  it('should update sessionStatus correctly', () => {
    useRaceStore.getState().setSessionStatus('active');
    expect(useRaceStore.getState().sessionStatus).toBe('active');
  });

  it('should increment reconnectTrigger on triggerReconnect', () => {
    const initialTrigger = useRaceStore.getState().reconnectTrigger;
    useRaceStore.getState().triggerReconnect();
    expect(useRaceStore.getState().reconnectTrigger).toBe(initialTrigger + 1);

    useRaceStore.getState().triggerReconnect();
    expect(useRaceStore.getState().reconnectTrigger).toBe(initialTrigger + 2);
  });
});
