import React from 'react';
import renderer, { act } from 'react-test-renderer';
import { SettingsView } from '../SettingsView';
import { useSettingsStore } from '../../../store/settingsStore';
import { Text, TouchableOpacity, TextInput, Linking, ActivityIndicator } from 'react-native';
import { ToggleRow } from '../../../components/common/ToggleRow';
import { FavouriteView } from '../FavouriteView';

// Mock expo/vector-icons to prevent loader errors
jest.mock('@expo/vector-icons', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return {
    Ionicons: (props: any) => React.createElement(Text, null, props.name),
  };
});

describe('SettingsView Component', () => {
  const initialSettingsState = useSettingsStore.getState();
  let componentInstance: any = null;

  beforeEach(() => {
    act(() => {
      useSettingsStore.setState(initialSettingsState, true);
    });
    componentInstance = null;
    jest.clearAllMocks();
  });

  afterEach(() => {
    if (componentInstance) {
      act(() => {
        componentInstance.unmount();
      });
      componentInstance = null;
    }
  });

  it('renders correctly and calls onBack when pressed', () => {
    const mockBack = jest.fn();
    act(() => {
      componentInstance = renderer.create(<SettingsView onBack={mockBack} />);
    });

    const headerText = componentInstance.root.findByProps({ children: 'SETTINGS' });
    expect(headerText).toBeDefined();

    // Click back button
    const backBtn = componentInstance.root.findAllByType(TouchableOpacity)[0];
    act(() => {
      backBtn.props.onPress();
    });
    expect(mockBack).toHaveBeenCalled();
  });

  it('navigates to FavouriteView and back', () => {
    act(() => {
      componentInstance = renderer.create(<SettingsView onBack={jest.fn()} />);
    });

    const touchables = componentInstance.root.findAllByType(TouchableOpacity);
    // Find Favourite Driver & Team row (opens FavouriteView)
    const favRow = touchables.find((t: any) => {
      const texts = t.findAllByType(Text);
      return texts.some((textNode: any) => textNode.props.children === 'Favourite Driver & Team');
    });

    expect(favRow).toBeDefined();
    act(() => {
      favRow.props.onPress();
    });

    // Verify FavouriteView is now rendered
    const favView = componentInstance.root.findByType(FavouriteView);
    expect(favView).toBeDefined();

    // Click back in FavouriteView to return to SettingsView (first TouchableOpacity in FavouriteView)
    const favBackBtn = favView.findAllByType(TouchableOpacity)[0];
    act(() => {
      favBackBtn.props.onPress();
    });

    // FavouriteView should be unmounted, SettingsView rendered again
    expect(() => componentInstance.root.findByType(FavouriteView)).toThrow();
  });

  it('updates toggles correctly in settingsStore', () => {
    act(() => {
      componentInstance = renderer.create(<SettingsView onBack={jest.fn()} />);
    });

    const toggles = componentInstance.root.findAllByType(ToggleRow);
    
    // Find Leader Gap View toggle
    const leaderGapToggle = toggles.find((t: any) => t.props.title === 'Leader Gap View');
    expect(leaderGapToggle).toBeDefined();
    expect(leaderGapToggle.props.value).toBe(false); // Default is INTERVAL (false)

    act(() => {
      leaderGapToggle.props.onValueChange(true);
    });
    expect(useSettingsStore.getState().gapDisplayMode).toBe('LEADER');

    // Find Show DRS Zones toggle
    const drsToggle = toggles.find((t: any) => t.props.title === 'Show DRS Zones');
    expect(drsToggle).toBeDefined();
    expect(drsToggle.props.value).toBe(true);

    act(() => {
      drsToggle.props.onValueChange(false);
    });
    expect(useSettingsStore.getState().showDRSZones).toBe(false);
  });

  it('allows picking accent colors (preset & custom hex)', () => {
    act(() => {
      componentInstance = renderer.create(<SettingsView onBack={jest.fn()} />);
    });

    // Check default color
    expect(useSettingsStore.getState().accentColor).toBe('#E8002D');

    // Find custom hex text input (using placeholder as selector)
    const textInput = componentInstance.root.findByProps({ placeholder: '#E8002D' });
    expect(textInput).toBeDefined();

    // Set invalid hex
    act(() => {
      textInput.props.onChangeText('123');
    });
    
    const touchables = componentInstance.root.findAllByType(TouchableOpacity);
    const setBtn = touchables.find((t: any) => {
      const texts = t.findAllByType(Text);
      return texts.some((textNode: any) => textNode.props.children === 'SET');
    });
    expect(setBtn).toBeDefined();

    act(() => {
      setBtn.props.onPress();
    });

    // Should display invalid hex error text
    const texts = componentInstance.root.findAllByType(Text).map((t: any) => t.props.children);
    expect(texts.some(t => String(t).includes('Invalid hex code'))).toBe(true);
    expect(useSettingsStore.getState().accentColor).toBe('#E8002D'); // Unchanged

    // Set valid hex
    act(() => {
      textInput.props.onChangeText('#FF8000');
    });
    act(() => {
      setBtn.props.onPress();
    });
    expect(useSettingsStore.getState().accentColor).toBe('#FF8000');
  });

  it('manages Cloudflare Gateway setup flow (collapsed, change, test success, save)', async () => {
    // 1. Collapse state initially if proxyUrl is present
    act(() => {
      useSettingsStore.setState({ proxyUrl: 'https://my-proxy.com' });
    });

    act(() => {
      componentInstance = renderer.create(<SettingsView onBack={jest.fn()} />);
    });

    let texts = componentInstance.root.findAllByType(Text).map((t: any) => t.props.children);
    expect(texts).toContain('Cloudflare Worker');
    expect(texts).toContain('my-proxy.com');

    // Click CHANGE
    const touchables = componentInstance.root.findAllByType(TouchableOpacity);
    const changeBtn = touchables.find((t: any) => {
      const texts = t.findAllByType(Text);
      return texts.some((textNode: any) => textNode.props.children === 'CHANGE');
    });
    expect(changeBtn).toBeDefined();

    act(() => {
      changeBtn.props.onPress();
    });

    // Now expanded view should be present
    // Let's verify Step 1: Deploy button triggers Linking
    const openSpy = jest.spyOn(Linking, 'openURL').mockImplementation(() => Promise.resolve(true));
    
    const expandedTouchables = componentInstance.root.findAllByType(TouchableOpacity);
    const deployBtn = expandedTouchables.find((t: any) => {
      const texts = t.findAllByType(Text);
      return texts.some((textNode: any) => textNode.props.children === 'DEPLOY MY FREE GATEWAY');
    });
    expect(deployBtn).toBeDefined();

    act(() => {
      deployBtn.props.onPress();
    });
    expect(openSpy).toHaveBeenCalled();

    // Step 2: Pasting URL & Testing
    const proxyInput = componentInstance.root.findByProps({ placeholder: 'https://pitstop-proxy.XXXX.workers.dev' });
    expect(proxyInput).toBeDefined();

    // Set new URL
    act(() => {
      proxyInput.props.onChangeText('https://test-worker.dev');
    });

    // Mock successful test fetch response
    global.fetch = jest.fn().mockImplementation(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ isLive: true })
      })
    ) as jest.Mock;

    const testBtn = componentInstance.root.findAllByType(TouchableOpacity).find((t: any) => {
      const texts = t.findAllByType(Text);
      return texts.some((textNode: any) => textNode.props.children === 'TEST');
    });
    expect(testBtn).toBeDefined();

    // Click TEST
    await act(async () => {
      testBtn.props.onPress();
      await Promise.resolve();
    });

    // Verify test passed message is present
    const updatedTexts = componentInstance.root.findAllByType(Text).map((t: any) => {
      const c = t.props.children;
      return Array.isArray(c) ? c.join('') : String(c);
    });
    expect(updatedTexts.some(t => t.includes('Connected — live session active'))).toBe(true);

    // Click SAVE
    const saveBtn = componentInstance.root.findAllByType(TouchableOpacity).find((t: any) => {
      const texts = t.findAllByType(Text);
      return texts.some((textNode: any) => textNode.props.children === 'SAVE');
    });
    expect(saveBtn).toBeDefined();

    act(() => {
      saveBtn.props.onPress();
    });

    // Check store is updated and collapsed again
    expect(useSettingsStore.getState().proxyUrl).toBe('https://test-worker.dev');
    
    openSpy.mockRestore();
  });

  it('handles test failure state when proxy returns non-ok response', async () => {
    act(() => {
      useSettingsStore.setState({ proxyUrl: '' });
    });

    act(() => {
      componentInstance = renderer.create(<SettingsView onBack={jest.fn()} />);
    });

    const proxyInput = componentInstance.root.findByProps({ placeholder: 'https://pitstop-proxy.XXXX.workers.dev' });
    act(() => {
      proxyInput.props.onChangeText('https://bad-worker.dev');
    });

    // Mock failing test fetch response (non-ok response)
    global.fetch = jest.fn().mockImplementation(() =>
      Promise.resolve({
        ok: false,
        status: 502
      })
    ) as jest.Mock;

    const testBtn = componentInstance.root.findAllByType(TouchableOpacity).find((t: any) => {
      const texts = t.findAllByType(Text);
      return texts.some((textNode: any) => textNode.props.children === 'TEST');
    });

    await act(async () => {
      testBtn.props.onPress();
      await Promise.resolve();
    });

    const updatedTexts = componentInstance.root.findAllByType(Text).map((t: any) => {
      const c = t.props.children;
      return Array.isArray(c) ? c.join('') : String(c);
    });
    expect(updatedTexts.some(t => t.includes('TEST FAILED'))).toBe(true);
  });
});
