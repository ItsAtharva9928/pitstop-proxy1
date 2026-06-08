/**
 * Tests for usePushNotifications
 */
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { scheduleF1Notification } from '../usePushNotifications';

jest.mock('expo-device', () => ({ isDevice: false }));

const mockNotificationCallbacks = {
  received: null as any,
  response: null as any,
};

jest.mock('expo-notifications', () => ({
  scheduleNotificationAsync: jest.fn(() => Promise.resolve()),
  setNotificationChannelAsync: jest.fn(() => Promise.resolve()),
  getPermissionsAsync: jest.fn(() => Promise.resolve({ status: 'granted' })),
  requestPermissionsAsync: jest.fn(() => Promise.resolve({ status: 'granted' })),
  addNotificationReceivedListener: jest.fn((cb) => {
    mockNotificationCallbacks.received = cb;
    return { remove: jest.fn() };
  }),
  addNotificationResponseReceivedListener: jest.fn((cb) => {
    mockNotificationCallbacks.response = cb;
    return { remove: jest.fn() };
  }),
  removeNotificationSubscription: jest.fn(),
  AndroidNotificationPriority: { MAX: 'max' },
  AndroidImportance: { DEFAULT: 'default', MAX: 'max' },
}));

describe('scheduleF1Notification', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('includes pitstop-alerts channelId on Android', async () => {
    jest.replaceProperty(Platform, 'OS', 'android');

    await scheduleF1Notification('🔴 RED FLAG', 'Session suspended');

    expect(Notifications.scheduleNotificationAsync).toHaveBeenCalledWith({
      content: expect.objectContaining({
        title: '🔴 RED FLAG',
        body: 'Session suspended',
        sound: true,
        priority: 'max',
        channelId: 'pitstop-alerts',
      }),
      trigger: null,
    });
  });

  it('does NOT include channelId on iOS', async () => {
    jest.replaceProperty(Platform, 'OS', 'ios');

    await scheduleF1Notification('🟢 SESSION LIVE', 'The session has started!');

    const call = (Notifications.scheduleNotificationAsync as jest.Mock).mock.calls[0][0];
    expect(call.content.channelId).toBeUndefined();
    expect(call.content.title).toBe('🟢 SESSION LIVE');
    expect(call.trigger).toBeNull();
  });

  it('fires with correct title and body regardless of platform', async () => {
    jest.replaceProperty(Platform, 'OS', 'ios');
    await scheduleF1Notification('🟡 SAFETY CAR', 'Safety Car deployed');

    expect(Notifications.scheduleNotificationAsync).toHaveBeenCalledTimes(1);
    const { content } = (Notifications.scheduleNotificationAsync as jest.Mock).mock.calls[0][0];
    expect(content.title).toBe('🟡 SAFETY CAR');
    expect(content.body).toBe('Safety Car deployed');
  });
});

describe('registerForPushNotificationsAsync (via usePushNotifications side-effects)', () => {
  let instance: any = null;

  beforeEach(() => {
    jest.clearAllMocks();
    instance = null;
  });

  afterEach(() => {
    if (instance) {
      const React = require('react');
      renderer.act(() => {
        instance.unmount();
      });
      instance = null;
    }
  });

  const renderer = require('react-test-renderer');

  it('sets up pitstop-alerts notification channel on Android', async () => {
    jest.replaceProperty(Platform, 'OS', 'android');
    const { usePushNotifications } = require('../usePushNotifications');
    const React = require('react');

    await renderer.act(async () => {
      const TestComp = () => {
        usePushNotifications();
        return null;
      };
      instance = renderer.create(React.createElement(TestComp));
      await Promise.resolve();
    });

    expect(Notifications.setNotificationChannelAsync).toHaveBeenCalledWith(
      'pitstop-alerts',
      expect.objectContaining({
        name: 'PitStop Race Alerts',
        importance: 'max',
      })
    );
  });

  it('logs a message when running on a non-physical device', async () => {
    jest.replaceProperty(Platform, 'OS', 'ios');
    const consoleSpy = jest.spyOn(console, 'log').mockImplementation(() => {});

    const { usePushNotifications } = require('../usePushNotifications');
    const React = require('react');

    await renderer.act(async () => {
      const TestComp = () => {
        usePushNotifications();
        return null;
      };
      instance = renderer.create(React.createElement(TestComp));
      await Promise.resolve();
    });

    expect(consoleSpy).toHaveBeenCalledWith(
      'Must use physical device for Push Notifications'
    );
    consoleSpy.mockRestore();
  });

  it('requests permissions when not already granted', async () => {
    jest.replaceProperty(Platform, 'OS', 'ios');
    (Device as any).isDevice = true;

    (Notifications.getPermissionsAsync as jest.Mock).mockResolvedValueOnce({
      status: 'undetermined',
    });
    (Notifications.requestPermissionsAsync as jest.Mock).mockResolvedValueOnce({
      status: 'granted',
    });

    const { usePushNotifications } = require('../usePushNotifications');
    const React = require('react');

    await renderer.act(async () => {
      const TestComp = () => {
        usePushNotifications();
        return null;
      };
      instance = renderer.create(React.createElement(TestComp));
      await Promise.resolve();
    });

    expect(Notifications.requestPermissionsAsync).toHaveBeenCalled();

    // Reset device mock
    (Device as any).isDevice = false;
  });

  it('triggers notification callbacks when received or responded to', async () => {
    const { usePushNotifications } = require('../usePushNotifications');
    const React = require('react');
    const consoleSpy = jest.spyOn(console, 'log').mockImplementation(() => {});

    let receivedNotif: any;
    const TestComp = () => {
      const { notification } = usePushNotifications();
      receivedNotif = notification;
      return null;
    };

    await renderer.act(async () => {
      instance = renderer.create(React.createElement(TestComp));
      await Promise.resolve();
    });

    // Trigger notification received callback
    const dummyNotification = { request: { content: { title: 'Test' } } };
    await renderer.act(async () => {
      if (mockNotificationCallbacks.received) {
        mockNotificationCallbacks.received(dummyNotification);
      }
      await Promise.resolve();
    });

    expect(receivedNotif).toEqual(dummyNotification);

    // Trigger notification response callback
    const dummyResponse = { notification: dummyNotification };
    await renderer.act(async () => {
      if (mockNotificationCallbacks.response) {
        mockNotificationCallbacks.response(dummyResponse);
      }
      await Promise.resolve();
    });

    expect(consoleSpy).toHaveBeenCalledWith('User interacted with notification:', dummyResponse);
    consoleSpy.mockRestore();
  });

  it('logs error when push token permission is denied', async () => {
    jest.replaceProperty(Platform, 'OS', 'ios');
    (Device as any).isDevice = true;
    const consoleSpy = jest.spyOn(console, 'log').mockImplementation(() => {});

    (Notifications.getPermissionsAsync as jest.Mock).mockResolvedValueOnce({
      status: 'undetermined',
    });
    (Notifications.requestPermissionsAsync as jest.Mock).mockResolvedValueOnce({
      status: 'denied',
    });

    const { usePushNotifications } = require('../usePushNotifications');
    const React = require('react');

    await renderer.act(async () => {
      const TestComp = () => {
        usePushNotifications();
        return null;
      };
      instance = renderer.create(React.createElement(TestComp));
      await Promise.resolve();
    });

    expect(consoleSpy).toHaveBeenCalledWith('Failed to get push token for push notification!');

    consoleSpy.mockRestore();
    // Reset device mock
    (Device as any).isDevice = false;
  });
});
