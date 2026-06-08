import React from 'react';
import renderer, { act } from 'react-test-renderer';
import { useSettingsStore } from '../store/settingsStore';
import { Platform, UIManager, Modal, TouchableOpacity, Text } from 'react-native';

// Mock react-native
jest.mock('react-native', () => {
  const RN = jest.requireActual('react-native');
  RN.Platform.OS = 'android';
  RN.UIManager.setLayoutAnimationEnabledExperimental = jest.fn();
  RN.LayoutAnimation = {
    configureNext: jest.fn(),
    Presets: {
      easeInEaseOut: 'easeInEaseOut',
    },
  };
  return RN;
});

// Mock expo/other modules
jest.mock('expo-status-bar', () => {
  const React = require('react');
  return {
    StatusBar: () => null,
  };
});

jest.mock('expo-notifications', () => ({
  setNotificationHandler: jest.fn(),
}));

jest.mock('react-native-safe-area-context', () => {
  const React = require('react');
  return {
    SafeAreaProvider: ({ children }: { children: React.ReactNode }) => children,
    useSafeAreaInsets: () => ({ top: 0, bottom: 20, left: 0, right: 0 }),
  };
});

jest.mock('@expo/vector-icons', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return {
    Ionicons: ({ name }: { name: string }) => React.createElement(Text, null, `[Icon ${name}]`),
  };
});

// Mock local store/hook dependencies
jest.mock('../hooks/usePushNotifications', () => ({
  usePushNotifications: jest.fn(),
}));

jest.mock('../store/providers/PollingProvider', () => ({
  usePollingProvider: jest.fn(),
}));

// Mock feature views
jest.mock('../features/leaderboard/LeaderboardView', () => {
  const React = require('react');
  const { Text, TouchableOpacity } = require('react-native');
  return {
    LeaderboardView: ({ onOpenSettings }: any) => (
      React.createElement(
        React.Fragment,
        null,
        React.createElement(Text, null, 'LeaderboardView Content'),
        React.createElement(
          TouchableOpacity,
          { testID: 'open-settings-button', onPress: onOpenSettings },
          React.createElement(Text, null, 'Go Settings')
        )
      )
    ),
  };
});

jest.mock('../features/standings/StandingsView', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return {
    StandingsView: () => React.createElement(Text, null, 'StandingsView Content'),
  };
});

jest.mock('../features/schedule/ScheduleView', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return {
    ScheduleView: () => React.createElement(Text, null, 'ScheduleView Content'),
  };
});

jest.mock('../features/circuits/CircuitView', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return {
    CircuitView: () => React.createElement(Text, null, 'CircuitView Content'),
  };
});

jest.mock('../features/settings/SettingsView', () => {
  const React = require('react');
  const { Text, TouchableOpacity } = require('react-native');
  return {
    SettingsView: ({ onBack }: any) => (
      React.createElement(
        React.Fragment,
        null,
        React.createElement(Text, null, 'SettingsView Content'),
        React.createElement(
          TouchableOpacity,
          { testID: 'settings-back-button', onPress: onBack },
          React.createElement(Text, null, 'Back')
        )
      )
    ),
  };
});

// Helper to find ancestor of type TouchableOpacity
const findTouchableOpacityAncestor = (startNode: any) => {
  let node = startNode;
  while (node) {
    if (node.type === TouchableOpacity || node.type === 'TouchableOpacity') {
      return node;
    }
    node = node.parent;
  }
  return null;
};

describe('App Root Component', () => {
  const initialSettings = useSettingsStore.getState();

  beforeEach(() => {
    useSettingsStore.setState(initialSettings, true);
    jest.clearAllMocks();
  });

  it('renders correctly on Android and initializes UIManager layout animation', () => {
    const App = require('../../App').default;
    
    let root: renderer.ReactTestRenderer;
    act(() => {
      root = renderer.create(<App />);
    });

    expect(UIManager.setLayoutAnimationEnabledExperimental).toHaveBeenCalledWith(true);

    // Verify it renders the live tab by default
    const json = root!.toJSON();
    expect(JSON.stringify(json)).toContain('LeaderboardView Content');
    
    act(() => {
      root.unmount();
    });
  });

  it('supports tab switching via bottom navigation bar', () => {
    const App = require('../../App').default;
    
    let root: renderer.ReactTestRenderer;
    act(() => {
      root = renderer.create(<App />);
    });

    // Find the NavItems by label prop
    const standingsNavItem = root!.root.findByProps({ label: 'Standings' });
    const scheduleNavItem = root!.root.findByProps({ label: 'Schedule' });
    const circuitsNavItem = root!.root.findByProps({ label: 'Circuits' });
    const liveNavItem = root!.root.findByProps({ label: 'Live' });
    
    // Switch to Standings
    act(() => {
      standingsNavItem.props.onPress();
    });
    expect(JSON.stringify(root!.toJSON())).toContain('StandingsView Content');

    // Switch to Schedule
    act(() => {
      scheduleNavItem.props.onPress();
    });
    expect(JSON.stringify(root!.toJSON())).toContain('ScheduleView Content');

    // Switch to Circuits
    act(() => {
      circuitsNavItem.props.onPress();
    });
    expect(JSON.stringify(root!.toJSON())).toContain('CircuitView Content');

    // Switch back to Live
    act(() => {
      liveNavItem.props.onPress();
    });
    expect(JSON.stringify(root!.toJSON())).toContain('LeaderboardView Content');

    act(() => {
      root.unmount();
    });
  });

  it('navigates to settings and returns back', () => {
    const App = require('../../App').default;
    
    let root: renderer.ReactTestRenderer;
    act(() => {
      root = renderer.create(<App />);
    });

    // Go to settings from LeaderboardView
    const goSettingsBtn = root!.root.findByProps({ testID: 'open-settings-button' });
    act(() => {
      goSettingsBtn.props.onPress();
    });

    expect(JSON.stringify(root!.toJSON())).toContain('SettingsView Content');

    // Back from settings
    const backSettingsBtn = root!.root.findByProps({ testID: 'settings-back-button' });
    act(() => {
      backSettingsBtn.props.onPress();
    });

    expect(JSON.stringify(root!.toJSON())).toContain('LeaderboardView Content');

    act(() => {
      root.unmount();
    });
  });

  it('handles quick settings bottom sheet and toggling values', () => {
    const App = require('../../App').default;
    
    let root: renderer.ReactTestRenderer;
    act(() => {
      root = renderer.create(<App />);
    });

    // Find the FAB (which has Ionicons ellipsis-horizontal inside)
    const fabIcon = root!.root.findByProps({ name: 'ellipsis-horizontal' });
    const fab = findTouchableOpacityAncestor(fabIcon);

    expect(fab).toBeDefined();

    // Open Quick Settings Sheet
    act(() => {
      fab.props.onPress();
    });

    // Check modal visibility
    const modal = root!.root.findByType(Modal);
    expect(modal.props.visible).toBe(true);

    // Find ToggleRow components
    const ToggleRow = require('../components/common/ToggleRow').ToggleRow;
    const toggles = root!.root.findAllByType(ToggleRow);
    expect(toggles.length).toBe(4);

    // Toggle 1: Leader Gap View
    act(() => {
      toggles[0].props.onValueChange(true);
    });
    expect(useSettingsStore.getState().gapDisplayMode).toBe('LEADER');

    act(() => {
      toggles[0].props.onValueChange(false);
    });
    expect(useSettingsStore.getState().gapDisplayMode).toBe('INTERVAL');

    // Toggle 2: Flag Alerts & Haptics
    act(() => {
      toggles[1].props.onValueChange(true);
    });
    expect(useSettingsStore.getState().alertOnFlags).toBe(true);

    // Toggle 3: Pit Lane Alerts
    act(() => {
      toggles[2].props.onValueChange(true);
    });
    expect(useSettingsStore.getState().pitLaneAlerts).toBe(true);

    // Toggle 4: Fahrenheit Temps
    act(() => {
      toggles[3].props.onValueChange(true);
    });
    expect(useSettingsStore.getState().temperatureUnit).toBe('F');

    // Find "Full Settings" touchable inside the modal
    const settingsOutlineIcon = modal.findByProps({ name: 'settings-outline' });
    const fullSettingsBtn = findTouchableOpacityAncestor(settingsOutlineIcon);

    expect(fullSettingsBtn).toBeDefined();
    act(() => {
      fullSettingsBtn.props.onPress();
    });

    // Modal should close and active tab should be Settings
    expect(modal.props.visible).toBe(false);
    expect(JSON.stringify(root!.toJSON())).toContain('SettingsView Content');

    act(() => {
      root.unmount();
    });
  });

  it('renders favorite driver/team chip and handles click', () => {
    useSettingsStore.setState({
      favoriteDriver: 'LEC',
      favoriteTeam: 'Ferrari',
    });

    const App = require('../../App').default;
    
    let root: renderer.ReactTestRenderer;
    act(() => {
      root = renderer.create(<App />);
    });

    const fabIcon = root!.root.findByProps({ name: 'ellipsis-horizontal' });
    const fab = findTouchableOpacityAncestor(fabIcon);

    act(() => {
      fab.props.onPress();
    });

    const modal = root!.root.findByType(Modal);
    
    // Find the chip via heart Icon
    const heartIcon = modal.findByProps({ name: 'heart' });
    const chip = findTouchableOpacityAncestor(heartIcon);

    expect(chip).toBeDefined();
    
    act(() => {
      chip.props.onPress();
    });

    // Modal closes and switches to settings
    expect(modal.props.visible).toBe(false);
    expect(JSON.stringify(root!.toJSON())).toContain('SettingsView Content');

    act(() => {
      root.unmount();
    });
  });

  it('supports modal closing via background tap or request close', () => {
    const App = require('../../App').default;
    
    let root: renderer.ReactTestRenderer;
    act(() => {
      root = renderer.create(<App />);
    });

    const fabIcon = root!.root.findByProps({ name: 'ellipsis-horizontal' });
    const fab = findTouchableOpacityAncestor(fabIcon);

    act(() => {
      fab.props.onPress();
    });

    const modal = root!.root.findByType(Modal);
    
    // Close via request close
    act(() => {
      modal.props.onRequestClose();
    });
    expect(modal.props.visible).toBe(false);

    // Re-open
    act(() => {
      fab.props.onPress();
    });
    expect(modal.props.visible).toBe(true);

    // Close via background tap (first TouchableOpacity inside Modal)
    const bgTouchable = modal.findByType(TouchableOpacity);
    act(() => {
      bgTouchable.props.onPress();
    });
    expect(modal.props.visible).toBe(false);

    act(() => {
      root.unmount();
    });
  });
});
