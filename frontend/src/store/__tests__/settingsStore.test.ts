import { useSettingsStore } from '../settingsStore';

describe('SettingsStore', () => {
  const initialState = useSettingsStore.getState();

  beforeEach(() => {
    useSettingsStore.setState(initialState, true);
  });

  it('should initialize with default settings', () => {
    const state = useSettingsStore.getState();
    expect(state.favoriteDriver).toBe('');
    expect(state.favoriteTeam).toBe('');
    expect(state.gapDisplayMode).toBe('INTERVAL');
    expect(state.alertOnFlags).toBe(true);
    expect(state.temperatureUnit).toBe('C');
    expect(state.showDRSZones).toBe(true);
    expect(state.accentColor).toBe('#E8002D');
    expect(state.pitLaneAlerts).toBe(true);
    expect(state.driverNotifications).toBe(true);
  });

  it('should update favoriteDriver correctly', () => {
    useSettingsStore.getState().setFavoriteDriver('HAM');
    expect(useSettingsStore.getState().favoriteDriver).toBe('HAM');
  });

  it('should update favoriteTeam correctly', () => {
    useSettingsStore.getState().setFavoriteTeam('Ferrari');
    expect(useSettingsStore.getState().favoriteTeam).toBe('Ferrari');
  });

  it('should update gapDisplayMode correctly', () => {
    useSettingsStore.getState().setGapDisplayMode('LEADER');
    expect(useSettingsStore.getState().gapDisplayMode).toBe('LEADER');
  });

  it('should update alertOnFlags correctly', () => {
    useSettingsStore.getState().setAlertOnFlags(false);
    expect(useSettingsStore.getState().alertOnFlags).toBe(false);
  });

  it('should update temperatureUnit correctly', () => {
    useSettingsStore.getState().setTemperatureUnit('F');
    expect(useSettingsStore.getState().temperatureUnit).toBe('F');
  });

  it('should update showDRSZones correctly', () => {
    useSettingsStore.getState().setShowDRSZones(false);
    expect(useSettingsStore.getState().showDRSZones).toBe(false);
  });

  it('should update pitLaneAlerts correctly', () => {
    useSettingsStore.getState().setPitLaneAlerts(false);
    expect(useSettingsStore.getState().pitLaneAlerts).toBe(false);
  });

  it('should update driverNotifications correctly', () => {
    useSettingsStore.getState().setDriverNotifications(false);
    expect(useSettingsStore.getState().driverNotifications).toBe(false);
  });

  it('should update accentColor correctly', () => {
    useSettingsStore.getState().setAccentColor('#FF8000');
    expect(useSettingsStore.getState().accentColor).toBe('#FF8000');
  });

  it('should update and trim proxyUrl correctly', () => {
    useSettingsStore.getState().setProxyUrl('  http://my-proxy.com/api  ');
    expect(useSettingsStore.getState().proxyUrl).toBe('http://my-proxy.com/api');
  });
});
