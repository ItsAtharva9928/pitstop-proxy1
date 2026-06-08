import React from 'react';
import renderer, { act } from 'react-test-renderer';
import { TimingRow } from '../TimingRow';
import { Text, View } from 'react-native';
import { useSettingsStore } from '../../../store/settingsStore';

describe('TimingRow Component', () => {
  const getRenderedText = (component: any) => {
    const textInstances = component.root.findAllByType(Text);
    return textInstances.map((inst: any) => {
      const children = inst.props.children;
      return Array.isArray(children) ? children.join(' ') : String(children);
    }).join(' ');
  };

  it('should render position, driver number, name and interval correctly', () => {
    let component: any;
    
    act(() => {
      component = renderer.create(
        <TimingRow
          position={3}
          driverNumber={44}
          driverName="HAM"
          teamColor="#00D2BE"
          interval="+4.567"
          isPits={false}
        />
      );
    });

    const textContent = getRenderedText(component);
    expect(textContent).toContain('3');
    expect(textContent).toContain('44');
    expect(textContent).toContain('HAM');
    expect(textContent).toContain('+4.567');
    expect(textContent).not.toContain('PIT');
  });

  it('should render PIT status when isPits is true', () => {
    let component: any;
    
    act(() => {
      component = renderer.create(
        <TimingRow
          position={5}
          driverNumber={16}
          driverName="LEC"
          teamColor="#F60000"
          interval="+12.345"
          isPits={true}
        />
      );
    });

    const textContent = getRenderedText(component);
    expect(textContent).toContain('5');
    expect(textContent).toContain('16');
    expect(textContent).toContain('LEC');
    expect(textContent).toContain('PIT');
  });

  it('should render DNF badge and grayed out style when isRetired is true', () => {
    let component: any;
    act(() => {
      component = renderer.create(
        <TimingRow
          position={18}
          driverNumber={2}
          driverName="SAR"
          teamColor="#64C4FF"
          interval="DNF"
          isRetired={true}
        />
      );
    });

    const textContent = getRenderedText(component);
    expect(textContent).toContain('SAR');
    expect(textContent).toContain('DNF');

    // Verify driverName has line-through text decoration
    const textInstances = component.root.findAllByType(Text);
    const sarText = textInstances.find((t: any) => t.props.children === 'SAR');
    expect(sarText?.props.style?.textDecorationLine).toBe('line-through');
  });

  it('should render — LDR — for LEADER interval', () => {
    let component: any;
    act(() => {
      component = renderer.create(
        <TimingRow
          position={1}
          driverNumber={1}
          driverName="VER"
          teamColor="#3671C6"
          interval="LEADER"
        />
      );
    });

    const textContent = getRenderedText(component);
    expect(textContent).toContain('— LDR —');
  });

  it('should highlight favourite driver row', () => {
    act(() => {
      useSettingsStore.getState().setFavoriteDriver('VER');
      useSettingsStore.getState().setAccentColor('#FF8000');
    });

    let component: any;
    act(() => {
      component = renderer.create(
        <TimingRow
          position={1}
          driverNumber={1}
          driverName="VER"
          teamColor="#3671C6"
          interval="LEADER"
        />
      );
    });

    const rootContainer = component.root.findByType(View);
    // Row style has custom highlight border / background
    expect(rootContainer.props.style.borderLeftColor).toBe('#FF8000');
    expect(rootContainer.props.style.borderLeftWidth).toBe(3);
  });
});
