import { useCircuitStore } from '../circuitStore';

describe('CircuitStore', () => {
  const initialState = useCircuitStore.getState();

  beforeEach(() => {
    useCircuitStore.setState(initialState, true);
    jest.clearAllMocks();
  });

  it('should initialize with default state', () => {
    const state = useCircuitStore.getState();
    expect(state.currentRace).toBeNull();
    expect(state.isLoading).toBe(false);
  });

  it('should fetch the next race successfully', async () => {
    const mockRace = {
      season: '2026',
      round: '5',
      raceName: 'Spanish Grand Prix',
      Circuit: {
        circuitId: 'catalunya',
        circuitName: 'Circuit de Barcelona-Catalunya',
        Location: { lat: '41.57', long: '2.261', locality: 'Montmeló', country: 'Spain' }
      },
      date: '2026-05-10',
      time: '13:00:00Z'
    };

    const mockResponse = {
      MRData: {
        RaceTable: {
          Races: [mockRace]
        }
      }
    };

    global.fetch = jest.fn().mockImplementation(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve(mockResponse)
      })
    ) as jest.Mock;

    const promise = useCircuitStore.getState().fetchCurrentRace();
    expect(useCircuitStore.getState().isLoading).toBe(true);

    await promise;

    expect(useCircuitStore.getState().isLoading).toBe(false);
    expect(useCircuitStore.getState().currentRace).toEqual(mockRace);
    expect(global.fetch).toHaveBeenCalledTimes(1);
    expect((global.fetch as jest.Mock).mock.calls[0][0]).toContain('current/next.json');
  });

  it('should fallback to last race if next race returns no races', async () => {
    const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
    
    const mockFallbackRace = {
      season: '2026',
      round: '4',
      raceName: 'Miami Grand Prix',
      Circuit: {
        circuitId: 'miami',
        circuitName: 'Miami International Autodrome',
        Location: { lat: '25.958', long: '-80.238', locality: 'Miami', country: 'USA' }
      },
      date: '2026-05-03',
      time: '19:30:00Z'
    };

    // First fetch returns empty races
    // Second fetch returns fallback race
    global.fetch = jest.fn()
      .mockImplementationOnce(() =>
        Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ MRData: { RaceTable: { Races: [] } } })
        })
      )
      .mockImplementationOnce(() =>
        Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ MRData: { RaceTable: { Races: [mockFallbackRace] } } })
        })
      ) as jest.Mock;

    await useCircuitStore.getState().fetchCurrentRace();

    expect(useCircuitStore.getState().isLoading).toBe(false);
    expect(useCircuitStore.getState().currentRace).toEqual(mockFallbackRace);
    expect(global.fetch).toHaveBeenCalledTimes(2);
    expect(consoleWarnSpy).toHaveBeenCalled();
    
    consoleWarnSpy.mockRestore();
  });

  it('should set isLoading to false when both fetches fail', async () => {
    const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    global.fetch = jest.fn().mockRejectedValue(new Error('Network Error')) as jest.Mock;

    await useCircuitStore.getState().fetchCurrentRace();

    expect(useCircuitStore.getState().isLoading).toBe(false);
    expect(useCircuitStore.getState().currentRace).toBeNull();
    expect(consoleErrorSpy).toHaveBeenCalled();

    consoleWarnSpy.mockRestore();
    consoleErrorSpy.mockRestore();
  });
});
