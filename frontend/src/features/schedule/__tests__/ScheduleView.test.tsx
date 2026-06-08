import React from 'react';
import renderer, { act } from 'react-test-renderer';
import { ScheduleView } from '../ScheduleView';
import { useSettingsStore } from '../../../store/settingsStore';
import { ActivityIndicator, Text } from 'react-native';

describe('ScheduleView Component', () => {
  const initialSettingsState = useSettingsStore.getState();

  const mockRaces = [
    {
      season: '2026',
      round: '1',
      raceName: 'Bahrain Grand Prix',
      date: '2026-03-02',
      time: '15:00:00Z',
      Circuit: {
        circuitName: 'Bahrain International Circuit',
        Location: { locality: 'Sakhir', country: 'Bahrain' },
      },
    },
    {
      season: '2026',
      round: '2',
      raceName: 'Saudi Arabian Grand Prix',
      date: '2026-03-09',
      time: '17:00:00Z',
      Circuit: {
        circuitName: 'Jeddah Corniche Circuit',
        Location: { locality: 'Jeddah', country: 'Saudi Arabia' },
      },
    },
    {
      season: '2026',
      round: '3',
      raceName: 'Australian Grand Prix',
      date: '2026-03-23',
      time: '05:00:00Z',
      Circuit: {
        circuitName: 'Albert Park Circuit',
        Location: { locality: 'Melbourne', country: 'Australia' },
      },
    },
  ];

  let originalDate: typeof Date;

  beforeEach(() => {
    useSettingsStore.setState(initialSettingsState, true);
    jest.clearAllMocks();

    // Mock Date to March 12, 2026
    originalDate = global.Date;
    const mockDate = new Date('2026-03-12T12:00:00Z');
    global.Date = class extends Date {
      constructor(...args: any[]) {
        if (args.length > 0) {
          return new originalDate(...args as any);
        }
        return mockDate;
      }
    } as any;
    global.Date.now = () => mockDate.getTime();
    global.Date.UTC = originalDate.UTC;
    global.Date.parse = originalDate.parse;
  });

  afterEach(() => {
    global.Date = originalDate;
  });

  it('renders loading indicator initially', async () => {
    let resolveFetch: any;
    global.fetch = jest.fn().mockImplementation(() =>
      new Promise((resolve) => {
        resolveFetch = resolve;
      })
    ) as jest.Mock;

    let component: any;
    act(() => {
      component = renderer.create(<ScheduleView />);
    });

    expect(component.root.findByType(ActivityIndicator)).toBeDefined();
    
    const textNode = component.root.findByType(Text);
    const children = textNode.props.children;
    const resolvedText = Array.isArray(children) ? children.join('') : String(children);
    expect(resolvedText).toContain('Loading 2026 race calendar...');

    // Cleanup
    act(() => {
      component.unmount();
    });

    resolveFetch({ ok: true, json: async () => ({}) });
    await act(async () => {
      await Promise.resolve();
    });
  });

  it('renders error state on fetch failure', async () => {
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    global.fetch = jest.fn().mockRejectedValue(new Error('Network Error')) as jest.Mock;

    let component: any;
    await act(async () => {
      component = renderer.create(<ScheduleView />);
    });

    const texts = component.root.findAllByType(Text).map((t: any) => {
      const c = t.props.children;
      return Array.isArray(c) ? c.join('') : String(c);
    });

    expect(texts.some(t => t.includes("Couldn't load the"))).toBe(true);

    act(() => {
      component.unmount();
    });
    consoleErrorSpy.mockRestore();
  });

  it('renders race weekend calendar correctly', async () => {
    const mockResponse = {
      MRData: {
        RaceTable: {
          Races: mockRaces
        }
      }
    };

    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => mockResponse,
    }) as jest.Mock;

    let component: any;
    await act(async () => {
      component = renderer.create(<ScheduleView />);
    });

    const texts = component.root.findAllByType(Text).map((t: any) => {
      const c = t.props.children;
      return Array.isArray(c) ? c.join('') : String(c);
    });

    // Header
    expect(texts).toContain('RACE CALENDAR');
    
    // Hero Section for Next Race
    expect(texts.some(t => t.includes('NEXT RACE'))).toBe(true);
    expect(texts.some(t => t.includes('AUSTRALIAN GP'))).toBe(true);

    // Past/Upcoming items in list
    expect(texts.some(t => t.includes('Bahrain GP'))).toBe(true);
    expect(texts.some(t => t.includes('Saudi Arabian GP'))).toBe(true);
    expect(texts.some(t => t.includes('Australian GP'))).toBe(true);
    
    // COMPLETED status for round 1 & 2
    expect(texts.filter(t => t.includes('COMPLETED'))).toHaveLength(2);

    act(() => {
      component.unmount();
    });
  });
});
