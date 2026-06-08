import React from 'react';
import { View, Text } from 'react-native';
import Svg, { Polyline } from 'react-native-svg';
import { DriverData } from '../../store/raceStore';
import { TireBadge } from './TireBadge';
import { useSettingsStore } from '../../store/settingsStore';

interface BattleModeCardProps {
  driver1: DriverData;
  driver2: DriverData;
  gap: string;
}

export const BattleModeCard: React.FC<BattleModeCardProps> = ({ driver1, driver2, gap }) => {
  const accentColor = useSettingsStore((s) => s.accentColor);

  // Generate fake telemetry wave lines for visual flair
  const wave1 = '0,32 15,18 30,26 45,10 60,22 75,8 90,20 105,4 120,16';
  const wave2 = '0,32 15,12 30,20 45,6 60,18 75,4 90,14 105,2 120,12';

  return (
    <View
      style={{
        backgroundColor: '#111',
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#222',
        overflow: 'hidden',
        marginBottom: 8,
      }}
    >
      {/* Accent edge strip */}
      <View
        style={{
          height: 2,
          backgroundColor: accentColor,
          opacity: 0.7,
        }}
      />

      <View style={{ padding: 12 }}>
        {/* Header row */}
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 10,
          }}
        >
          <Text
            style={{
              color: '#555',
              fontSize: 9,
              fontWeight: '800',
              letterSpacing: 2,
              fontFamily: 'ArchivoNarrow',
            }}
          >
            TRACK BATTLE
          </Text>
          <Text
            style={{
              color: accentColor,
              fontSize: 12,
              fontWeight: '800',
              fontFamily: 'JetBrainsMono',
            }}
          >
            Δ {gap}
          </Text>
        </View>

        {/* Two driver cards side by side */}
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {[driver1, driver2].map((driver, idx) => (
            <View
              key={driver.driverNumber}
              style={{
                flex: 1,
                backgroundColor: '#0D0D0D',
                borderRadius: 10,
                borderWidth: 1,
                borderLeftWidth: 3,
                borderColor: '#1E1E1E',
                borderLeftColor: driver.teamColor,
                padding: 10,
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 6 }}>
                <Text
                  style={{
                    color: '#555',
                    fontSize: 10,
                    fontFamily: 'JetBrainsMono',
                    width: 20,
                  }}
                >
                  P{driver.position}
                </Text>
                <Text
                  style={{
                    color: '#E5E2E1',
                    fontSize: 15,
                    fontWeight: '800',
                    letterSpacing: 1,
                    fontFamily: 'ArchivoNarrow',
                  }}
                >
                  {driver.driverName}
                </Text>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <TireBadge compound={driver.compound} age={driver.tireAge} />
                {driver.isPits && (
                  <Text style={{ color: '#39B54A', fontSize: 8, fontWeight: '900', letterSpacing: 0.5 }}>
                    PIT
                  </Text>
                )}
              </View>
            </View>
          ))}
        </View>

        {/* Telemetry sparkline */}
        <View style={{ height: 32, flexDirection: 'row', gap: 4, marginTop: 10 }}>
          {[{ color: driver1.teamColor, wave: wave1 }, { color: driver2.teamColor, wave: wave2 }].map(
            ({ color, wave }, idx) => (
              <View
                key={idx}
                style={{
                  flex: 1,
                  backgroundColor: '#080808',
                  borderRadius: 6,
                  overflow: 'hidden',
                }}
              >
                <Svg
                  style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
                  preserveAspectRatio="none"
                  viewBox="0 0 120 32"
                >
                  <Polyline
                    fill="none"
                    points={wave}
                    stroke={color}
                    strokeWidth="2"
                    strokeOpacity={0.8}
                  />
                </Svg>
              </View>
            )
          )}
        </View>
      </View>
    </View>
  );
};
