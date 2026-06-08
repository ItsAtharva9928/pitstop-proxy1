import React from 'react';
import renderer, { act } from 'react-test-renderer';
import { DataRow } from '../DataRow';
import { Typography } from '../Typography';
import { View } from 'react-native';

describe('DataRow Component', () => {
  it('renders correctly with label and value', () => {
    let component: any;
    act(() => {
      component = renderer.create(<DataRow label="Laps" value="70" />);
    });
    
    const container = component.root.findByType(View);
    expect(container.props.className).toContain('flex-row');

    const typographies = component.root.findAllByType(Typography);
    expect(typographies).toHaveLength(2);
    
    // First Typography is the label
    expect(typographies[0].props.variant).toBe('body');
    expect(typographies[0].props.children).toBe('Laps');
    
    // Second Typography is the value
    expect(typographies[1].props.variant).toBe('data');
    expect(typographies[1].props.children).toBe('70');
  });

  it('applies custom valueClassName and container className', () => {
    let component: any;
    act(() => {
      component = renderer.create(
        <DataRow 
          label="Length" 
          value="4.361 km" 
          valueClassName="text-accent" 
          className="mb-2" 
        />
      );
    });
    
    const container = component.root.findByType(View);
    expect(container.props.className).toContain('mb-2');

    const typographies = component.root.findAllByType(Typography);
    // Value Typography should have text-accent
    expect(typographies[1].props.className).toContain('text-accent');
  });
});
