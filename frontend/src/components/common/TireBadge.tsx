import React from 'react';
import { View, Text } from 'react-native';

/** F1 official tire compound colors */
const COMPOUND_COLORS: Record<string, { bg: string; text: string; label: string }> = {
  SOFT:         { bg: '#E8002D', text: '#FFFFFF', label: 'S' },
  MEDIUM:       { bg: '#FFD700', text: '#1A1A1A', label: 'M' },
  HARD:         { bg: '#EBEBEB', text: '#1A1A1A', label: 'H' },
  INTERMEDIATE: { bg: '#39B54A', text: '#FFFFFF', label: 'I' },
  WET:          { bg: '#0067FF', text: '#FFFFFF', label: 'W' },
  // Fallback for unknown/test compounds
  HYPERSOFT:    { bg: '#FF69B4', text: '#FFFFFF', label: 'H+' },
  ULTRASOFT:    { bg: '#9B59B6', text: '#FFFFFF', label: 'US' },
  SUPERSOFT:    { bg: '#E74C3C', text: '#FFFFFF', label: 'SS' },
};

interface TireBadgeProps {
  compound?: string;
  age?: number;
}

export const TireBadge: React.FC<TireBadgeProps> = ({ compound, age }) => {
  if (!compound) {
    return (
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: '#2A2A2A',
          borderRadius: 12,
          paddingHorizontal: 7,
          paddingVertical: 3,
          minWidth: 40,
        }}
      >
        <Text style={{ color: '#666', fontSize: 10, fontWeight: 'bold' }}>—</Text>
      </View>
    );
  }

  const key = compound.toUpperCase();
  const colors = COMPOUND_COLORS[key] ?? { bg: '#555', text: '#FFF', label: key.charAt(0) };

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.bg,
        borderRadius: 12,
        paddingHorizontal: 7,
        paddingVertical: 3,
        gap: 3,
      }}
    >
      <Text
        style={{
          color: colors.text,
          fontSize: 11,
          fontWeight: '900',
          letterSpacing: 0.5,
        }}
      >
        {colors.label}
      </Text>
      {age !== undefined && (
        <Text
          style={{
            color: colors.text,
            fontSize: 10,
            fontWeight: '600',
            opacity: 0.85,
          }}
        >
          {age}
        </Text>
      )}
    </View>
  );
};
