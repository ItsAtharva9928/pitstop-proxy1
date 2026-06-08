import React from 'react';
import { View, Switch, Text } from 'react-native';
import { useSettingsStore } from '../../store/settingsStore';

interface ToggleRowProps {
  title: string;
  description: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  className?: string;
}

export const ToggleRow: React.FC<ToggleRowProps> = ({
  title,
  description,
  value,
  onValueChange,
  className = '',
}) => {
  const accentColor = useSettingsStore((s) => s.accentColor);

  return (
    <View
      style={{
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
      }}
    >
      <View style={{ flex: 1, paddingRight: 16 }}>
        <Text
          style={{
            color: '#E5E2E1',
            fontSize: 14,
            fontWeight: '700',
            fontFamily: 'Inter',
          }}
        >
          {title}
        </Text>
        <Text
          style={{
            color: '#666',
            fontSize: 11,
            marginTop: 2,
            fontFamily: 'Inter',
          }}
        >
          {description}
        </Text>
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: '#2A2A2A', true: `${accentColor}80` }}
        thumbColor={value ? accentColor : '#555'}
        ios_backgroundColor="#2A2A2A"
      />
    </View>
  );
};
