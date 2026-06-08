import React from 'react';
import { View, Text } from 'react-native';
import { useSettingsStore } from '../../store/settingsStore';
import { TireBadge } from './TireBadge';

interface TimingRowProps {
  position: number;
  driverNumber: number;
  driverName: string;
  teamColor: string;
  interval: string;
  isPits?: boolean;
  isRetired?: boolean;
  compound?: string;
  tireAge?: number;
}

export const TimingRow: React.FC<TimingRowProps> = React.memo(({
  position,
  driverNumber,
  driverName,
  teamColor,
  interval,
  isPits = false,
  isRetired = false,
  compound,
  tireAge,
}) => {
  const favoriteDriver = useSettingsStore((s) => s.favoriteDriver);
  const accentColor    = useSettingsStore((s) => s.accentColor);

  const isFavorite = favoriteDriver !== '' &&
    (driverName.toUpperCase() === favoriteDriver.toUpperCase() ||
     driverNumber.toString() === favoriteDriver);

  /** Retired drivers — grayed out, all text crossed through */
  if (isRetired) {
    return (
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          paddingVertical: 10,
          paddingHorizontal: 0,
          borderBottomWidth: 1,
          borderBottomColor: '#1E1E1E',
          opacity: 0.38,
          backgroundColor: '#0F0F0F',
        }}
      >
        {/* Position */}
        <View style={{ width: 32, alignItems: 'center' }}>
          <Text style={{ color: '#555', fontSize: 12, fontFamily: 'JetBrainsMono' }}>
            {position}
          </Text>
        </View>

        {/* Team stripe */}
        <View style={{ width: 3, height: 36, borderRadius: 2, marginRight: 8, backgroundColor: '#333' }} />

        {/* Driver code + number */}
        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Text style={{ color: '#555', fontSize: 11, fontFamily: 'JetBrainsMono', width: 26 }}>
            {driverNumber}
          </Text>
          <Text
            style={{
              color: '#555',
              fontSize: 16,
              fontWeight: 'bold',
              letterSpacing: 1,
              textDecorationLine: 'line-through',
            }}
          >
            {driverName}
          </Text>
        </View>

        {/* DNF badge */}
        <View
          style={{
            backgroundColor: '#2A1A1A',
            borderRadius: 8,
            paddingHorizontal: 8,
            paddingVertical: 3,
            marginRight: 12,
          }}
        >
          <Text style={{ color: '#FF4444', fontSize: 9, fontWeight: '900', letterSpacing: 1 }}>
            DNF
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 9,
        borderBottomWidth: 1,
        borderBottomColor: '#1A1A1A',
        backgroundColor: isFavorite ? `${accentColor}12` : '#0F0F0F',
        borderLeftWidth: isFavorite ? 3 : 0,
        borderLeftColor: isFavorite ? accentColor : 'transparent',
        paddingLeft: isFavorite ? 0 : 3,
      }}
    >
      {/* Position number */}
      <View style={{ width: 32, alignItems: 'center' }}>
        <Text
          style={{
            color: position <= 3 ? '#FED695' : '#888',
            fontSize: 12,
            fontWeight: position <= 3 ? '900' : '500',
            fontFamily: 'JetBrainsMono',
          }}
        >
          {position}
        </Text>
      </View>

      {/* Team color vertical bar */}
      <View
        style={{
          width: 3,
          height: 36,
          borderRadius: 2,
          marginRight: 9,
          backgroundColor: teamColor,
          shadowColor: teamColor,
          shadowOffset: { width: 0, height: 0 },
          shadowOpacity: 0.6,
          shadowRadius: 4,
          elevation: 2,
        }}
      />

      {/* Driver number + code */}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 }}>
        <Text
          style={{
            color: '#555',
            fontSize: 11,
            fontFamily: 'JetBrainsMono',
            width: 26,
          }}
        >
          {driverNumber}
        </Text>
        <Text
          style={{
            color: isFavorite ? accentColor : '#E5E2E1',
            fontSize: 17,
            fontWeight: '800',
            letterSpacing: 1.2,
            fontFamily: 'ArchivoNarrow',
          }}
        >
          {driverName}
        </Text>
      </View>

      {/* Tire Badge */}
      <View style={{ marginRight: 10 }}>
        <TireBadge compound={compound} age={tireAge} />
      </View>

      {/* Gap / Pits indicator */}
      <View style={{ width: 72, alignItems: 'flex-end', paddingRight: 12 }}>
        {isPits ? (
          <View
            style={{
              backgroundColor: '#1A2A1A',
              borderRadius: 8,
              paddingHorizontal: 6,
              paddingVertical: 2,
              borderWidth: 1,
              borderColor: '#39B54A55',
            }}
          >
            <Text style={{ color: '#39B54A', fontSize: 9, fontWeight: '900', letterSpacing: 0.8 }}>
              PIT
            </Text>
          </View>
        ) : (
          <Text
            style={{
              color: interval?.toLowerCase() === 'leader' ? '#FED695' : '#AAA',
              fontSize: 12,
              fontFamily: 'JetBrainsMono',
              fontWeight: interval?.toLowerCase() === 'leader' ? '700' : '400',
            }}
          >
            {interval === 'LEADER' ? '— LDR —' : (interval || '—')}
          </Text>
        )}
      </View>
    </View>
  );
});
