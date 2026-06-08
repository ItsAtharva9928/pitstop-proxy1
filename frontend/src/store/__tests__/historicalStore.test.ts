import { useHistoricalStore } from '../historicalStore';

describe('HistoricalStore', () => {
  const initialState = useHistoricalStore.getState();

  beforeEach(() => {
    // Reset state before each test
    useHistoricalStore.setState(initialState, true);
    jest.clearAllMocks();
  });

  it('should initialize with default state', () => {
    const state = useHistoricalStore.getState();
    expect(state.standings).toEqual([]);
    expect(state.isLoading).toBe(false);
  });

  it('should fetch driver standings and update state successfully', async () => {
    const mockDriverStandings = [
      {
        position: '1',
        points: '25',
        Driver: { givenName: 'Max', familyName: 'Verstappen', driverId: 'verstappen' },
        Constructors: [{ name: 'Red Bull', constructorId: 'red_bull' }]
      }
    ];

    const mockResponse = {
      MRData: {
        StandingsTable: {
          StandingsLists: [
            {
              DriverStandings: mockDriverStandings
            }
          ]
        }
      }
    };

    // Mock global fetch
    global.fetch = jest.fn().mockImplementation(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      })
    ) as jest.Mock;

    const promise = useHistoricalStore.getState().fetchStandings();
    
    // Check loading state immediately
    expect(useHistoricalStore.getState().isLoading).toBe(true);

    await promise;

    // Check updated state
    expect(useHistoricalStore.getState().isLoading).toBe(false);
    expect(useHistoricalStore.getState().standings).toEqual(mockDriverStandings);
    expect(global.fetch).toHaveBeenCalled();
    const calledUrl = (global.fetch as jest.Mock).mock.calls[0][0] as string;
    expect(calledUrl).toMatch(/ergast\/f1\/\d{4}\/driverStandings\.json/);
  });

  it('should fallback to current standings if primary season standings fetch fails', async () => {
    const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});

    const mockFallbackStandings = [
      {
        position: '1',
        points: '25',
        Driver: { givenName: 'Lando', familyName: 'Norris', driverId: 'norris' },
        Constructors: [{ name: 'McLaren', constructorId: 'mclaren' }]
      }
    ];

    const mockFallbackResponse = {
      MRData: {
        StandingsTable: {
          StandingsLists: [
            {
              DriverStandings: mockFallbackStandings
            }
          ]
        }
      }
    };

    // First fetch fails, second fetch succeeds
    global.fetch = jest.fn()
      .mockImplementationOnce(() =>
        Promise.resolve({
          ok: false,
          status: 500,
        })
      )
      .mockImplementationOnce(() =>
        Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockFallbackResponse)
        })
      ) as jest.Mock;

    await useHistoricalStore.getState().fetchStandings();

    expect(useHistoricalStore.getState().isLoading).toBe(false);
    expect(useHistoricalStore.getState().standings).toEqual(mockFallbackStandings);
    expect(global.fetch).toHaveBeenCalledTimes(2);
    expect(consoleWarnSpy).toHaveBeenCalled();

    consoleWarnSpy.mockRestore();
  });

  it('should handle fetch failures gracefully when both fail', async () => {
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
    
    // Mock global fetch - both primary and fallback should fail
    global.fetch = jest.fn().mockRejectedValue(new Error('Network Error')) as jest.Mock;

    await useHistoricalStore.getState().fetchStandings();

    expect(useHistoricalStore.getState().isLoading).toBe(false);
    expect(useHistoricalStore.getState().standings).toEqual([]);
    expect(consoleErrorSpy).toHaveBeenCalled();
    
    consoleErrorSpy.mockRestore();
    consoleWarnSpy.mockRestore();
  });
});
