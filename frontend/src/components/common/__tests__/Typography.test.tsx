import React from 'react';
import renderer, { act } from 'react-test-renderer';
import { Typography } from '../Typography';
import { Text } from 'react-native';

describe('Typography Component', () => {
  const variants = ['display', 'headline', 'body', 'label', 'data'] as const;

  variants.forEach(variant => {
    it(`renders correctly with variant "${variant}"`, () => {
      let component: any;
      act(() => {
        component = renderer.create(
          <Typography variant={variant}>{`Test ${variant}`}</Typography>
        );
      });
      
      const text = component.root.findByType(Text);
      expect(text.props.children).toBe(`Test ${variant}`);
      
      // Verify variant class names
      let expectedClass = '';
      if (variant === 'display') expectedClass = 'font-display text-5xl';
      if (variant === 'headline') expectedClass = 'font-display text-2xl';
      if (variant === 'body') expectedClass = 'font-sans text-base';
      if (variant === 'label') expectedClass = 'font-display text-xs';
      if (variant === 'data') expectedClass = 'font-mono text-sm';
      
      expect(text.props.className).toContain(expectedClass);
    });
  });

  it('merges custom className prop', () => {
    let component: any;
    act(() => {
      component = renderer.create(
        <Typography className="custom-text-class">Hello</Typography>
      );
    });
    
    const text = component.root.findByType(Text);
    expect(text.props.className).toContain('custom-text-class');
  });
});
