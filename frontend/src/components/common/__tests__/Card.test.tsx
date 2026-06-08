import React from 'react';
import renderer, { act } from 'react-test-renderer';
import { Card } from '../Card';
import { Text, View } from 'react-native';

describe('Card Component', () => {
  it('renders correctly with children', () => {
    let component: any;
    act(() => {
      component = renderer.create(
        <Card>
          <Text>Inside Card</Text>
        </Card>
      );
    });
    
    const view = component.root.findByType(View);
    expect(view.props.className).toContain('bg-surface');
    
    const text = component.root.findByType(Text);
    expect(text.props.children).toBe('Inside Card');
  });

  it('merges custom className prop', () => {
    let component: any;
    act(() => {
      component = renderer.create(
        <Card className="custom-class">
          <Text>Inside Card</Text>
        </Card>
      );
    });
    
    const view = component.root.findByType(View);
    expect(view.props.className).toContain('custom-class');
  });
});
