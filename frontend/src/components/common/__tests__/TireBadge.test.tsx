import React from 'react';
import renderer, { act } from 'react-test-renderer';
import { TireBadge } from '../TireBadge';
import { Text, View } from 'react-native';

describe('TireBadge Component', () => {
  it('renders fallback representation when compound is missing', () => {
    let component: any;
    act(() => {
      component = renderer.create(<TireBadge />);
    });
    
    const view = component.root.findByType(View);
    const text = component.root.findByType(Text);
    expect(text.props.children).toBe('—');
    expect(view.props.style.backgroundColor).toBe('#2A2A2A');
  });

  it('renders correct label and background for known compound (SOFT)', () => {
    let component: any;
    act(() => {
      component = renderer.create(<TireBadge compound="SOFT" />);
    });
    
    const view = component.root.findByType(View);
    const texts = component.root.findAllByType(Text);
    expect(texts).toHaveLength(1);
    expect(texts[0].props.children).toBe('S');
    expect(view.props.style.backgroundColor).toBe('#E8002D');
  });

  it('renders correct label and age for known compound (MEDIUM)', () => {
    let component: any;
    act(() => {
      component = renderer.create(<TireBadge compound="medium" age={12} />);
    });
    
    const view = component.root.findByType(View);
    const texts = component.root.findAllByType(Text);
    expect(texts).toHaveLength(2);
    expect(texts[0].props.children).toBe('M');
    expect(texts[1].props.children).toBe(12);
    expect(view.props.style.backgroundColor).toBe('#FFD700');
  });

  it('handles unknown compound fallback coloring', () => {
    let component: any;
    act(() => {
      component = renderer.create(<TireBadge compound="SUPERHARD" />);
    });
    
    const view = component.root.findByType(View);
    const text = component.root.findByType(Text);
    expect(text.props.children).toBe('S'); // S from SUPERHARD charAt(0)
    expect(view.props.style.backgroundColor).toBe('#555');
  });
});
