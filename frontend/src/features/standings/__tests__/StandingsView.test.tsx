import React from 'react';
import renderer, { act } from 'react-test-renderer';
import { StandingsView } from '../StandingsView';
import { useHistoricalStore } from '../../../store/historicalStore';
import { useSettingsStore } from '../../../store/settingsStore';
import { ActivityIndicator, Text } from 'react-native';

describe('StandingsView Component', () => {
  const initialHistoricalState = useHistoricalStore.getState();
  const initialSettingsState = useSettingsStore.getState();

  const mockFetchStandings = jest.fn();

  beforeEach(() => {
    act(() => {
      useHistoricalStore.setState(initialHistoricalState, true);
      useSettingsStore.setState(initialSettingsState, true);
    });
    mockFetchStandings.mockClear();
  });

  it('renders ActivityIndicator when loading', () => {
    act(() => {
      useHistoricalStore.setState({
        isLoading: true,
        standings: [],
        fetchStandings: mockFetchStandings,
      });
    });

    let component: any;
    act(() => {
      component = renderer.create(<StandingsView />);
    });

    expect(component.root.findByType(ActivityIndicator)).toBeDefined();
    expect(mockFetchStandings).toHaveBeenCalled();

    act(() => {
      component.unmount();
    });
  });

  it('renders empty fallback when there is no standings data', () => {
    act(() => {
      useHistoricalStore.setState({
        isLoading: false,
        standings: [],
        fetchStandings: mockFetchStandings,
      });
    });

    let component: any;
    act(() => {
      component = renderer.create(<StandingsView />);
    });

    const texts = component.root.findAllByType(Text).map((t: any) => t.props.children);
    expect(texts.some(t => String(t).includes('No standings data available yet'))).toBe(true);

    act(() => {
      component.unmount();
    });
  });

  it('renders podium and full standings list when data exists', () => {
    const mockStandings = [
      {
        position: '1',
        points: '25',
        Driver: { givenName: 'Max', familyName: 'Verstappen', driverId: 'verstappen' },
        Constructors: [{ name: 'Red Bull', constructorId: 'red_bull' }]
      },
      {
        position: '2',
        points: '18',
        Driver: { givenName: 'Lando', familyName: 'Norris', driverId: 'norris' },
        Constructors: [{ name: 'McLaren', constructorId: 'mclaren' }]
      },
      {
        position: '3',
        points: '15',
        Driver: { givenName: 'Charles', familyName: 'Leclerc', driverId: 'leclerc' },
        Constructors: [{ name: 'Ferrari', constructorId: 'ferrari' }]
      },
      {
        position: '4',
        points: '12',
        Driver: { givenName: 'Oscar', familyName: 'Piastri', driverId: 'piastri' },
        Constructors: [{ name: 'McLaren', constructorId: 'mclaren' }]
      }
    ];

    act(() => {
      useHistoricalStore.setState({
        isLoading: false,
        standings: mockStandings,
        fetchStandings: mockFetchStandings,
      });
    });

    let component: any;
    act(() => {
      component = renderer.create(<StandingsView />);
    });

    const texts = component.root.findAllByType(Text).map((t: any) => {
      const c = t.props.children;
      return Array.isArray(c) ? c.join('') : String(c);
    });

    // Check P1, P2, P3 on Podium
    expect(texts).toContain('VERSTAPPEN');
    expect(texts).toContain('NORRIS');
    expect(texts).toContain('LECLERC');

    // Check full list items
    expect(texts).toContain('Max Verstappen');
    expect(texts).toContain('Lando Norris');
    expect(texts).toContain('Charles Leclerc');
    expect(texts).toContain('Oscar Piastri');

    act(() => {
      component.unmount();
    });
  });
});
