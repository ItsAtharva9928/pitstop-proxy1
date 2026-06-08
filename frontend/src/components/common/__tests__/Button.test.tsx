import React from 'react';
import renderer, { act } from 'react-test-renderer';
import { Button } from '../Button';
import { TouchableOpacity } from 'react-native';

describe('Button Component', () => {
  it('renders correctly with label and default primary variant', () => {
    let component: any;
    act(() => {
      component = renderer.create(<Button label="Test Button" />);
    });
    
    const touchable = component.root.findByType(TouchableOpacity);
    expect(touchable.props.className).toContain('bg-primary');
    
    const text = component.root.findByProps({ children: 'Test Button' });
    expect(text.props.className).toContain('text-primary-foreground');
  });

  it('renders correctly with secondary variant', () => {
    let component: any;
    act(() => {
      component = renderer.create(<Button label="Secondary Button" variant="secondary" />);
    });
    
    const touchable = component.root.findByType(TouchableOpacity);
    expect(touchable.props.className).toContain('bg-surface');
    
    const text = component.root.findByProps({ children: 'Secondary Button' });
    expect(text.props.className).toContain('text-text-primary');
  });

  it('triggers onPress callback when clicked', () => {
    const mockOnPress = jest.fn();
    let component: any;
    act(() => {
      component = renderer.create(<Button label="Click Me" onPress={mockOnPress} />);
    });
    
    const touchable = component.root.findByType(TouchableOpacity);
    act(() => {
      touchable.props.onPress();
    });
    
    expect(mockOnPress).toHaveBeenCalled();
  });
});
