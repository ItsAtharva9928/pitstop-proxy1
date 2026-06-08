import React from 'react';
import renderer, { act } from 'react-test-renderer';
import { CircuitView } from '../CircuitView';
import { useCircuitStore } from '../../../store/circuitStore';
import { useRaceStore } from '../../../store/raceStore';
import { useSettingsStore } from '../../../store/settingsStore';
import { ActivityIndicator, Text, Image } from 'react-native';

describe('CircuitView Component', () => {
  const initialCircuitState = useCircuitStore.getState();
  const initialRaceState = useRaceStore.getState();
  const initialSettingsState = useSettingsStore.getState();

  const mockFetchCurrentRace = jest.fn();

  const mockRace = {
    season: '2026',
    round: '1',
    raceName: 'Bahrain Grand Prix',
    Circuit: {
      circuitId: 'bahrain',
      circuitName: 'Bahrain International Circuit',
      Location: {
        lat: '26.0325',
        long: '50.5106',
        locality: 'Sakhir',
        country: 'Bahrain',
      },
    },
    date: '2026-03-02',
    time: '15:00:00Z',
  };

  beforeEach(() => {
    act(() => {
      useCircuitStore.setState(initialCircuitState, true);
      useRaceStore.setState(initialRaceState, true);
      useSettingsStore.setState(initialSettingsState, true);
    });
    mockFetchCurrentRace.mockClear();
  });

  it('renders ActivityIndicator when loading', () => {
    act(() => {
      useCircuitStore.setState({
        isLoading: true,
        currentRace: null,
        fetchCurrentRace: mockFetchCurrentRace,
      });
    });

    let component: any;
    act(() => {
      component = renderer.create(<CircuitView />);
    });

    expect(component.root.findByType(ActivityIndicator)).toBeDefined();
    expect(mockFetchCurrentRace).toHaveBeenCalled();

    act(() => {
      component.unmount();
    });
  });

  it('renders circuit details and weather in Celsius by default', () => {
    act(() => {
      useCircuitStore.setState({
        isLoading: false,
        currentRace: mockRace,
        fetchCurrentRace: mockFetchCurrentRace,
      });
      useRaceStore.setState({
        weatherData: {
          AirTemp: '24.0',
          TrackTemp: '36.5',
          Humidity: '45.0',
          Rainfall: '15',
        },
      });
    });

    let component: any;
    act(() => {
      component = renderer.create(<CircuitView />);
    });

    const texts = component.root.findAllByType(Text).map((t: any) => {
      const child = t.props.children;
      return Array.isArray(child) ? child.join('') : String(child);
    });

    expect(texts).toContain('ROUND 1');
    expect(texts).toContain('Bahrain International Circuit');
    expect(texts).toContain('Sakhir, Bahrain');
    
    // Facts
    expect(texts).toContain('3 DRS Zones Active');
    
    // Celsius Weather
    expect(texts).toContain('24.0°C');
    expect(texts).toContain('36.5°C');
    expect(texts).toContain('15%');
    expect(texts).toContain('45.0%');

    // Hero image source
    const image = component.root.findByType(Image);
    expect(image.props.source.uri).toContain('Bahrain_Circuit.png');

    act(() => {
      component.unmount();
    });
  });

  it('renders weather in Fahrenheit when configured', () => {
    act(() => {
      useCircuitStore.setState({
        isLoading: false,
        currentRace: mockRace,
        fetchCurrentRace: mockFetchCurrentRace,
      });
      useRaceStore.setState({
        weatherData: {
          AirTemp: '24.0',
          TrackTemp: '36.5',
          Humidity: '45.0',
          Rainfall: '15',
        },
      });
      useSettingsStore.setState({
        temperatureUnit: 'F',
      });
    });

    let component: any;
    act(() => {
      component = renderer.create(<CircuitView />);
    });

    const texts = component.root.findAllByType(Text).map((t: any) => {
      const child = t.props.children;
      return Array.isArray(child) ? child.join('') : String(child);
    });

    // 24C = 75F
    // 36.5C = 98F
    expect(texts).toContain('75°F');
    expect(texts).toContain('98°F');

    act(() => {
      component.unmount();
    });
  });
});
