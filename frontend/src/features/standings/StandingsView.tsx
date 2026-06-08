import React, { useEffect } from 'react';
import { View, ScrollView, ActivityIndicator, Text } from 'react-native';
import { useHistoricalStore } from '../../store/historicalStore';
import { useSettingsStore } from '../../store/settingsStore';
import { getCurrentSeason } from '../../config/api';

const MEDAL_COLORS = ['#FFD700', '#C0C0C0', '#CD7F32']; // Gold, Silver, Bronze

export const StandingsView: React.FC = () => {
  const { standings, isLoading, fetchStandings } = useHistoricalStore();
  const accentColor = useSettingsStore((s) => s.accentColor);
  const season = getCurrentSeason();

  useEffect(() => {
    fetchStandings();
  }, [fetchStandings]);


  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: '#0A0A0A' }}
      contentContainerStyle={{ paddingBottom: 120 }}
    >
      {/* Header */}
      <View style={{ height: 48 }} />
      <View
        style={{
          paddingHorizontal: 16,
          paddingVertical: 12,
          borderBottomWidth: 1,
          borderBottomColor: '#1A1A1A',
          backgroundColor: '#0D0D0D',
          marginBottom: 0,
        }}
      >
        <Text
          style={{
            color: '#E5E2E1',
            fontSize: 20,
            fontWeight: '900',
            letterSpacing: 3,
            fontFamily: 'ArchivoNarrow',
          }}
        >
          CHAMPIONSHIP
        </Text>
        <Text style={{ color: '#444', fontSize: 11, marginTop: 2, letterSpacing: 1 }}>
          {season} DRIVERS' STANDINGS
        </Text>
      </View>

      {isLoading ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 80 }}>
          <ActivityIndicator size="large" color={accentColor} />
          <Text style={{ color: '#444', fontSize: 12, marginTop: 12 }}>Loading {season} standings...</Text>
        </View>
      ) : standings.length === 0 ? (
        <View style={{ alignItems: 'center', paddingTop: 80 }}>
          <Text style={{ fontSize: 40, marginBottom: 16 }}>🏆</Text>
          <Text style={{ color: '#555', fontSize: 13, textAlign: 'center' }}>
            No standings data available yet.{'\n'}Season {season} may not have started.
          </Text>
        </View>
      ) : (
        <>
          {/* Podium Section */}
          {standings.length >= 3 && (() => {
            const [p1, p2, p3] = standings;
            return (
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'center',
                alignItems: 'flex-end',
                height: 200,
                gap: 8,
                paddingHorizontal: 12,
                paddingTop: 24,
                backgroundColor: '#0A0A0A',
              }}
            >
              {/* P2 */}
              <View style={{ flex: 1, alignItems: 'center' }}>
                <View
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: 26,
                    backgroundColor: '#1A1A1A',
                    borderWidth: 2,
                    borderColor: MEDAL_COLORS[1],
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: -10,
                    zIndex: 1,
                  }}
                >
                  <Text style={{ color: MEDAL_COLORS[1], fontWeight: '900', fontSize: 14 }}>2</Text>
                </View>
                <View
                  style={{
                    backgroundColor: '#141414',
                    borderTopWidth: 2,
                    borderTopColor: MEDAL_COLORS[1],
                    width: '100%',
                    borderRadius: 10,
                    paddingTop: 18,
                    paddingBottom: 10,
                    alignItems: 'center',
                    height: 110,
                    justifyContent: 'flex-end',
                  }}
                >
                  <Text
                    style={{ color: '#E5E2E1', fontWeight: '800', fontSize: 11, fontFamily: 'ArchivoNarrow' }}
                    numberOfLines={1}
                  >
                    {p2.Driver.familyName.toUpperCase()}
                  </Text>
                  <Text style={{ color: MEDAL_COLORS[1], fontWeight: '900', fontSize: 18, marginTop: 2 }}>
                    {p2.points}
                  </Text>
                  <Text style={{ color: '#444', fontSize: 9 }}>PTS</Text>
                </View>
              </View>

              {/* P1 */}
              <View style={{ flex: 1, alignItems: 'center' }}>
                <View
                  style={{
                    width: 60,
                    height: 60,
                    borderRadius: 30,
                    backgroundColor: '#1A1A1A',
                    borderWidth: 2,
                    borderColor: accentColor,
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: -10,
                    zIndex: 1,
                    shadowColor: accentColor,
                    shadowOffset: { width: 0, height: 0 },
                    shadowOpacity: 0.5,
                    shadowRadius: 8,
                    elevation: 6,
                  }}
                >
                  <Text style={{ color: accentColor, fontWeight: '900', fontSize: 18 }}>1</Text>
                </View>
                <View
                  style={{
                    backgroundColor: '#141414',
                    borderTopWidth: 3,
                    borderTopColor: accentColor,
                    width: '100%',
                    borderRadius: 10,
                    paddingTop: 18,
                    paddingBottom: 10,
                    alignItems: 'center',
                    height: 140,
                    justifyContent: 'flex-end',
                  }}
                >
                  <Text
                    style={{ color: '#E5E2E1', fontWeight: '900', fontSize: 13, fontFamily: 'ArchivoNarrow' }}
                    numberOfLines={1}
                  >
                    {p1.Driver.familyName.toUpperCase()}
                  </Text>
                  <Text style={{ color: accentColor, fontWeight: '900', fontSize: 22, marginTop: 2 }}>
                    {p1.points}
                  </Text>
                  <Text style={{ color: '#666', fontSize: 9 }}>PTS</Text>
                </View>
              </View>

              {/* P3 */}
              <View style={{ flex: 1, alignItems: 'center' }}>
                <View
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 22,
                    backgroundColor: '#1A1A1A',
                    borderWidth: 2,
                    borderColor: MEDAL_COLORS[2],
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: -10,
                    zIndex: 1,
                  }}
                >
                  <Text style={{ color: MEDAL_COLORS[2], fontWeight: '900', fontSize: 12 }}>3</Text>
                </View>
                <View
                  style={{
                    backgroundColor: '#141414',
                    borderTopWidth: 2,
                    borderTopColor: MEDAL_COLORS[2],
                    width: '100%',
                    borderRadius: 10,
                    paddingTop: 18,
                    paddingBottom: 10,
                    alignItems: 'center',
                    height: 90,
                    justifyContent: 'flex-end',
                  }}
                >
                  <Text
                    style={{ color: '#E5E2E1', fontWeight: '800', fontSize: 11, fontFamily: 'ArchivoNarrow' }}
                    numberOfLines={1}
                  >
                    {p3.Driver.familyName.toUpperCase()}
                  </Text>
                  <Text style={{ color: MEDAL_COLORS[2], fontWeight: '900', fontSize: 16, marginTop: 2 }}>
                    {p3.points}
                  </Text>
                  <Text style={{ color: '#444', fontSize: 9 }}>PTS</Text>
                </View>
              </View>
            </View>
            );
          })()}

          {/* Full standings list */}
          <View
            style={{
              marginHorizontal: 16,
              marginTop: 20,
              backgroundColor: '#111',
              borderRadius: 16,
              borderWidth: 1,
              borderColor: '#1E1E1E',
              overflow: 'hidden',
            }}
          >
            {/* Column headers */}
            <View
              style={{
                flexDirection: 'row',
                paddingHorizontal: 16,
                paddingVertical: 8,
                backgroundColor: '#0D0D0D',
                borderBottomWidth: 1,
                borderBottomColor: '#1E1E1E',
              }}
            >
              <Text style={{ color: '#333', fontSize: 9, fontWeight: '700', width: 32, letterSpacing: 1 }}>
                POS
              </Text>
              <Text style={{ color: '#333', fontSize: 9, fontWeight: '700', flex: 1, letterSpacing: 1 }}>
                DRIVER
              </Text>
              <Text style={{ color: '#333', fontSize: 9, fontWeight: '700', width: 52, textAlign: 'right', letterSpacing: 1 }}>
                PTS
              </Text>
            </View>

            {standings.map((driver, index) => {
              const isTop3 = index < 3;
              const medalColor = isTop3 ? MEDAL_COLORS[index] : null;

              return (
                <View
                  key={`${driver.Driver.familyName}-${index}`}
                  style={{
                    flexDirection: 'row',
                    paddingHorizontal: 16,
                    paddingVertical: 12,
                    alignItems: 'center',
                    borderBottomWidth: index < standings.length - 1 ? 1 : 0,
                    borderBottomColor: '#1A1A1A',
                    backgroundColor: index % 2 === 1 ? '#0D0D0D' : 'transparent',
                  }}
                >
                  <Text
                    style={{
                      color: medalColor ?? '#444',
                      fontSize: 12,
                      fontWeight: '700',
                      width: 32,
                      fontFamily: 'JetBrainsMono',
                    }}
                  >
                    {driver.position}
                  </Text>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        color: '#E5E2E1',
                        fontSize: 14,
                        fontWeight: '700',
                        fontFamily: 'ArchivoNarrow',
                        letterSpacing: 0.5,
                      }}
                    >
                      {driver.Driver.givenName} {driver.Driver.familyName}
                    </Text>
                    <Text style={{ color: '#444', fontSize: 10, marginTop: 1, letterSpacing: 0.5 }}>
                      {driver.Constructors[0]?.name?.toUpperCase() ?? 'UNKNOWN'}
                    </Text>
                  </View>
                  <Text
                    style={{
                      color: medalColor ?? '#AAA',
                      fontSize: 15,
                      fontWeight: '900',
                      width: 52,
                      textAlign: 'right',
                      fontFamily: 'JetBrainsMono',
                    }}
                  >
                    {driver.points}
                  </Text>
                </View>
              );
            })}
          </View>
        </>
      )}
    </ScrollView>
  );
};
