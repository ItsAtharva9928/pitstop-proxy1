import React from 'react';
import renderer, { act } from 'react-test-renderer';
import { BattleModeCard } from '../BattleModeCard';
import { Text, View } from 'react-native';
import { useSettingsStore } from '../../../store/settingsStore';

describe('BattleModeCard Component', () => {
  const mockDriver1 = {
    position: 1,
    driverNumber: 1,
    driverName: 'VER',
    teamColor: '#3671C6',
    interval: '0.000',
    isPits: false,
    compound: 'SOFT',
    tireAge: 5,
  };

  const mockDriver2 = {
    position: 2,
    driverNumber: 44,
    driverName: 'HAM',
    teamColor: '#27F4D2',
    interval: '1.234',
    isPits: true,
    compound: 'MEDIUM',
    tireAge: 12,
  };

  it('renders correctly with default settings', () => {
    let component: any;
    act(() => {
      component = renderer.create(
        <BattleModeCard 
          driver1={mockDriver1} 
          driver2={mockDriver2} 
          gap="1.234s" 
        />
      );
    });

    const rootText = component.root.findAllByType(Text);
    const textContents = rootText.map((t: any) => {
      const child = t.props.children;
      return Array.isArray(child) ? child.join('') : child;
    });
    
    expect(textContents).toContain('TRACK BATTLE');
    expect(textContents).toContain('Δ 1.234s');
    expect(textContents).toContain('VER');
    expect(textContents).toContain('HAM');
    expect(textContents).toContain('PIT');
  });

  it('reflects updated accentColor from settingsStore', () => {
    // Modify settingsStore accentColor
    act(() => {
      useSettingsStore.getState().setAccentColor('#FF8000');
    });

    let component: any;
    act(() => {
      component = renderer.create(
        <BattleModeCard 
          driver1={mockDriver1} 
          driver2={mockDriver2} 
          gap="1.234s" 
        />
      );
    });

    const views = component.root.findAllByType(View);
    // Find the accent strip view
    const accentStrip = views.find((v: any) => v.props.style?.backgroundColor === '#FF8000');
    expect(accentStrip).toBeDefined();
    expect(accentStrip?.props.style?.height).toBe(2);
  });
});
