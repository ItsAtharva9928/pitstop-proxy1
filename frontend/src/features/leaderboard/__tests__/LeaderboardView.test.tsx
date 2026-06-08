import React from 'react';
import renderer, { act } from 'react-test-renderer';
import { LeaderboardView } from '../LeaderboardView';
import { useRaceStore } from '../../../store/raceStore';
import { useSettingsStore } from '../../../store/settingsStore';
import { Text, TouchableOpacity, ActivityIndicator, FlatList } from 'react-native';
import { TimingRow } from '../../../components/common/TimingRow';
import { BattleModeCard } from '../../../components/common/BattleModeCard';

// Mock expo/vector-icons to prevent loader errors
jest.mock('@expo/vector-icons', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return {
    Ionicons: (props: any) => React.createElement(Text, null, props.name),
  };
});

describe('LeaderboardView Component', () => {
  const initialRaceState = useRaceStore.getState();
  const initialSettingsState = useSettingsStore.getState();
  let componentInstance: any = null;

  beforeEach(() => {
    act(() => {
      useRaceStore.setState(initialRaceState, true);
      useSettingsStore.setState(initialSettingsState, true);
    });
    componentInstance = null;
  });

  afterEach(() => {
    if (componentInstance) {
      act(() => {
        componentInstance.unmount();
      });
      componentInstance = null;
    }
  });

  it('renders "No Gateway Connected" state when proxyUrl is empty', () => {
    act(() => {
      useSettingsStore.setState({ proxyUrl: '', accentColor: '#E8002D' });
    });

    const mockOpenSettings = jest.fn();
    act(() => {
      componentInstance = renderer.create(<LeaderboardView onOpenSettings={mockOpenSettings} />);
    });

    const texts = componentInstance.root.findAllByType(Text).map((t: any) => t.props.children);
    expect(texts).toContain('No Gateway Connected');

    // Click Setup
    const setupButton = componentInstance.root.findByType(TouchableOpacity);
    act(() => {
      setupButton.props.onPress();
    });
    expect(mockOpenSettings).toHaveBeenCalled();
  });

  it('renders "SIGNAL LOST" when disconnected', () => {
    act(() => {
      useSettingsStore.setState({ proxyUrl: 'http://my-proxy.com' });
      useRaceStore.setState({ connectionStatus: 'disconnected', leaderboard: [] });
    });

    const mockTriggerReconnect = jest.fn();
    act(() => {
      useRaceStore.setState({ triggerReconnect: mockTriggerReconnect });
    });

    act(() => {
      componentInstance = renderer.create(<LeaderboardView />);
    });

    const texts = componentInstance.root.findAllByType(Text).map((t: any) => t.props.children);
    expect(texts).toContain('SIGNAL LOST');

    const buttons = componentInstance.root.findAllByType(TouchableOpacity);
    const retryButton = buttons.find((b: any) => {
      const textsInButton = b.findAllByType(Text);
      return textsInButton.some((t: any) => t.props.children === 'RETRY CONNECTION');
    });

    expect(retryButton).toBeDefined();
    act(() => {
      retryButton.props.onPress();
    });
    expect(mockTriggerReconnect).toHaveBeenCalled();
  });

  it('renders "WaitingState" when connected but session is not live', () => {
    act(() => {
      useSettingsStore.setState({ proxyUrl: 'http://my-proxy.com' });
      useRaceStore.setState({ connectionStatus: 'connected', isLive: false, leaderboard: [] });
    });

    const mockTriggerReconnect = jest.fn();
    act(() => {
      useRaceStore.setState({ triggerReconnect: mockTriggerReconnect });
    });

    act(() => {
      componentInstance = renderer.create(<LeaderboardView />);
    });

    const texts = componentInstance.root.findAllByType(Text).map((t: any) => {
      const children = t.props.children;
      return Array.isArray(children) ? children.join('') : String(children);
    });
    expect(texts.some(text => text.includes('Waiting for cars to'))).toBe(true);

    const buttons = componentInstance.root.findAllByType(TouchableOpacity);
    const retryButton = buttons.find((b: any) => {
      const textsInButton = b.findAllByType(Text);
      return textsInButton.some((t: any) => t.props.children === 'RETRY');
    });

    expect(retryButton).toBeDefined();
    act(() => {
      retryButton.props.onPress();
    });
    expect(mockTriggerReconnect).toHaveBeenCalled();
  });

  it('renders active live leaderboard and BattleModeCard when live data exists', () => {
    const mockLeaderboard = [
      { position: 1, driverNumber: 1, driverName: 'VER', teamColor: '#3671C6', interval: 'LEADER', isPits: false, compound: 'SOFT', tireAge: 3 },
      { position: 2, driverNumber: 4, driverName: 'NOR', teamColor: '#FF8000', interval: '+1.500', isPits: false, compound: 'MEDIUM', tireAge: 5 },
      { position: 3, driverNumber: 81, driverName: 'PIA', teamColor: '#FF8000', interval: '+3.500', isPits: true, compound: 'HARD', tireAge: 1 },
    ];

    act(() => {
      useSettingsStore.setState({ proxyUrl: 'http://my-proxy.com', gapDisplayMode: 'INTERVAL' });
      useRaceStore.setState({
        connectionStatus: 'connected',
        isLive: true,
        leaderboard: mockLeaderboard,
        trackStatus: { Status: '1', Message: 'AllClear' }
      });
    });

    act(() => {
      componentInstance = renderer.create(<LeaderboardView />);
    });

    // Verify BattleModeCard is present (has drivers >= 2)
    const battleCard = componentInstance.root.findByType(BattleModeCard);
    expect(battleCard).toBeDefined();
    expect(battleCard.props.driver1.driverName).toBe('VER');
    expect(battleCard.props.driver2.driverName).toBe('NOR');

    // Verify FlatList is used
    const flatList = componentInstance.root.findByType(FlatList);
    expect(flatList).toBeDefined();
    expect(flatList.props.data).toHaveLength(3);

    // Verify interval gaps are calculated in INTERVAL mode
    // VER = LEADER
    // NOR = +1.500
    // PIA = +2.000 (3.500 - 1.500)
    const processed = flatList.props.data;
    expect(processed[0].interval).toBe('LEADER');
    expect(processed[1].interval).toBe('+1.500');
    expect(processed[2].interval).toBe('+2.000');
  });

  it('renders track status banners for flags', () => {
    const mockLeaderboard = [
      { position: 1, driverNumber: 1, driverName: 'VER', teamColor: '#3671C6', interval: 'LEADER', isPits: false },
    ];

    const flags = [
      { status: '5', message: 'Red Flag', expectedText: 'RED FLAG — RED FLAG' },
      { status: '4', message: 'Safety Car', expectedText: 'SAFETY CAR — SAFETY CAR' },
      { status: '6', message: 'VSC', expectedText: 'VIRTUAL SAFETY CAR' },
      { status: '2', message: 'Yellow Flag', expectedText: 'YELLOW FLAG' },
    ];

    flags.forEach((flag) => {
      act(() => {
        useSettingsStore.setState({ proxyUrl: 'http://my-proxy.com' });
        useRaceStore.setState({
          connectionStatus: 'connected',
          isLive: true,
          leaderboard: mockLeaderboard,
          trackStatus: { Status: flag.status, Message: flag.message }
        });
      });

      let localComponent: any;
      act(() => {
        localComponent = renderer.create(<LeaderboardView />);
      });

      const texts = localComponent.root.findAllByType(Text).map((t: any) => {
        const c = t.props.children;
        return Array.isArray(c) ? c.join('') : String(c);
      });
      expect(texts).toContain(flag.expectedText);

      act(() => {
        localComponent.unmount();
      });
    });
  });

  it('renders LEADER gap display mode correctly without interval conversion', () => {
    const mockLeaderboard = [
      { position: 1, driverNumber: 1, driverName: 'VER', teamColor: '#3671C6', interval: 'LEADER' },
      { position: 2, driverNumber: 4, driverName: 'NOR', teamColor: '#FF8000', interval: '+1.500' },
      { position: 3, driverNumber: 81, driverName: 'PIA', teamColor: '#FF8000', interval: '+3.500' },
    ];

    act(() => {
      useSettingsStore.setState({ proxyUrl: 'http://my-proxy.com', gapDisplayMode: 'LEADER' });
      useRaceStore.setState({
        connectionStatus: 'connected',
        isLive: true,
        leaderboard: mockLeaderboard,
        trackStatus: { Status: '1', Message: 'AllClear' }
      });
    });

    act(() => {
      componentInstance = renderer.create(<LeaderboardView />);
    });

    const flatList = componentInstance.root.findByType(FlatList);
    const processed = flatList.props.data;
    expect(processed[0].interval).toBe('LEADER');
    expect(processed[1].interval).toBe('+1.500');
    expect(processed[2].interval).toBe('+3.500');
  });
});
