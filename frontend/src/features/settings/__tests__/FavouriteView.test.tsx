import React from 'react';
import renderer, { act } from 'react-test-renderer';
import { FavouriteView } from '../FavouriteView';
import { useSettingsStore } from '../../../store/settingsStore';
import { Text, TouchableOpacity } from 'react-native';

// Mock expo/vector-icons to prevent loader errors
jest.mock('@expo/vector-icons', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return {
    Ionicons: (props: any) => React.createElement(Text, null, props.name),
  };
});

describe('FavouriteView Component', () => {
  const initialSettingsState = useSettingsStore.getState();
  let componentInstance: any = null;

  beforeEach(() => {
    act(() => {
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

  it('renders Favourites view header and calls onBack when pressed', () => {
    const mockBack = jest.fn();
    act(() => {
      componentInstance = renderer.create(<FavouriteView onBack={mockBack} />);
    });

    const texts = componentInstance.root.findAllByType(Text).map((t: any) => t.props.children);
    expect(texts).toContain('FAVOURITES');

    // Click back button (first TouchableOpacity in the header)
    const touchables = componentInstance.root.findAllByType(TouchableOpacity);
    const backBtn = touchables[0];
    act(() => {
      backBtn.props.onPress();
    });
    expect(mockBack).toHaveBeenCalled();
  });

  it('allows selecting and clearing favorite driver', () => {
    act(() => {
      componentInstance = renderer.create(<FavouriteView onBack={jest.fn()} />);
    });

    // Verify initial state
    expect(useSettingsStore.getState().favoriteDriver).toBe('');

    const touchables = componentInstance.root.findAllByType(TouchableOpacity);
    
    // Find VER driver button (contains Text 'VER')
    const verButton = touchables.find((t: any) => {
      const texts = t.findAllByType(Text);
      return texts.some((textNode: any) => textNode.props.children === 'VER');
    });
    expect(verButton).toBeDefined();

    // Select VER
    act(() => {
      verButton.props.onPress();
    });
    expect(useSettingsStore.getState().favoriteDriver).toBe('VER');

    // Find "NO FAVOURITE" driver button (contains Text 'NO FAVOURITE')
    const noFavDriverButton = touchables.find((t: any) => {
      const texts = t.findAllByType(Text);
      return texts.some((textNode: any) => textNode.props.children === 'NO FAVOURITE');
    });
    expect(noFavDriverButton).toBeDefined();

    // Clear favorite driver
    act(() => {
      noFavDriverButton.props.onPress();
    });
    expect(useSettingsStore.getState().favoriteDriver).toBe('');
  });

  it('allows selecting and clearing favorite team', () => {
    act(() => {
      componentInstance = renderer.create(<FavouriteView onBack={jest.fn()} />);
    });

    expect(useSettingsStore.getState().favoriteTeam).toBe('');

    const touchables = componentInstance.root.findAllByType(TouchableOpacity);
    
    // Find Ferrari team button (contains exactly one Text node with content 'FERRARI')
    const ferrariButton = touchables.find((t: any) => {
      const texts = t.findAllByType(Text);
      return texts.length === 1 && String(texts[0].props.children).toUpperCase() === 'FERRARI';
    });
    expect(ferrariButton).toBeDefined();

    // Select Ferrari
    act(() => {
      ferrariButton.props.onPress();
    });
    expect(useSettingsStore.getState().favoriteTeam).toBe('Ferrari');

    // Toggle off by selecting Ferrari again
    act(() => {
      ferrariButton.props.onPress();
    });
    expect(useSettingsStore.getState().favoriteTeam).toBe('');
  });
});
