// Mock react-native-reanimated
jest.mock('react-native-reanimated', () => {
  const mock = jest.requireActual('react-native-reanimated/mock');
  mock.getUseOfValueInStyleWarning = () => {};
  if (mock.default) {
    mock.default.getUseOfValueInStyleWarning = () => {};
  }
  return mock;
});


// Mock @react-native-async-storage/async-storage
jest.mock('@react-native-async-storage/async-storage', () => {
  return {
    getItem: jest.fn(() => Promise.resolve(null)),
    setItem: jest.fn(() => Promise.resolve(null)),
    removeItem: jest.fn(() => Promise.resolve(null)),
    clear: jest.fn(() => Promise.resolve(null)),
    getAllKeys: jest.fn(() => Promise.resolve([])),
    multiGet: jest.fn(() => Promise.resolve([])),
    multiSet: jest.fn(() => Promise.resolve(null)),
    multiRemove: jest.fn(() => Promise.resolve(null)),
  };
});

// Mock react-native-worklets to prevent native part errors in Jest
jest.mock('react-native-worklets', () => {
  return {
    createSerializable: (val) => val,
    isWorkletFunction: () => false,
    RuntimeKind: { ReactNative: 'ReactNative', UI: 'UI', Web: 'Web' },
    scheduleOnUI: (fn) => fn,
    serializableMappingCache: new Map(),
  };
});
