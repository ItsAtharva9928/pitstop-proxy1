import React from 'react';
import { View, FlatList, ActivityIndicator, Text, TouchableOpacity } from 'react-native';
import { useRaceStore, DriverData } from '../../store/raceStore';
import { TimingRow } from '../../components/common/TimingRow';
import { useSettingsStore } from '../../store/settingsStore';
import { BattleModeCard } from '../../components/common/BattleModeCard';
import { Ionicons } from '@expo/vector-icons';

// ── Gap calculation ─────────────────────────────────────────────────────────
const parseGap = (gapStr: string): number => {
  if (!gapStr || gapStr.toLowerCase() === 'leader' || gapStr === 'LEADER') return 0;
  const cleaned = gapStr.replace('+', '').replace('s', '').trim();
  const parsed = parseFloat(cleaned);
  return isNaN(parsed) ? 0 : parsed;
};

const getIntervalData = (
  leaderboard: DriverData[],
  gapDisplayMode: 'INTERVAL' | 'LEADER'
): DriverData[] => {
  if (gapDisplayMode === 'LEADER') return leaderboard;

  return leaderboard.map((driver, index) => {
    if (index === 0) return driver;
    const prev = leaderboard[index - 1];
    const lo = driver.interval?.toLowerCase() ?? '';
    const prevLo = prev.interval?.toLowerCase() ?? '';

    if (lo.includes('lap') || prevLo.includes('lap') || lo === 'dnf' || prevLo === 'dnf') {
      return driver;
    }

    const gap = parseGap(driver.interval) - parseGap(prev.interval);
    return {
      ...driver,
      interval: gap <= 0 ? 'LEADER' : `+${gap.toFixed(3)}`,
    };
  });
};

// ── Track Status Banner ─────────────────────────────────────────────────────
const TrackStatusBanner: React.FC<{ status: string; message: string }> = ({ status, message }) => {
  if (status === '1' || message === 'AllClear') return null;

  let bg = '#997700';
  let textColor = '#FFF';
  let icon = '⚠️';
  let label = message.toUpperCase();

  if (status === '5') {
    bg = '#C00020'; textColor = '#FFF'; icon = '🚩'; label = 'RED FLAG — ' + message.toUpperCase();
  } else if (status === '4') {
    bg = '#CC7000'; textColor = '#000'; icon = '🟡'; label = 'SAFETY CAR — ' + message.toUpperCase();
  } else if (status === '6') {
    bg = '#AA8800'; textColor = '#000'; icon = '🟡'; label = 'VIRTUAL SAFETY CAR';
  } else if (status === '2') {
    bg = '#886600'; textColor = '#FFF'; icon = '🟡'; label = 'YELLOW FLAG';
  }

  return (
    <View
      style={{
        backgroundColor: bg,
        paddingVertical: 10,
        paddingHorizontal: 16,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
      }}
    >
      <Text style={{ fontSize: 13 }}>{icon}</Text>
      <Text
        style={{
          color: textColor,
          fontWeight: '900',
          fontSize: 11,
          letterSpacing: 2,
          fontFamily: 'ArchivoNarrow',
        }}
      >
        {label}
      </Text>
    </View>
  );
};

// ── Empty / Waiting State ───────────────────────────────────────────────────
const WaitingState: React.FC<{ accentColor: string; onRetry: () => void }> = ({
  accentColor,
  onRetry,
}) => (
  <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 }}>
    {/* Animated F1 flag icon */}
    <View
      style={{
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#1A1A1A',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 24,
        borderWidth: 2,
        borderColor: accentColor + '40',
      }}
    >
      <Text style={{ fontSize: 36 }}>🏁</Text>
    </View>

    <Text
      style={{
        color: '#E5E2E1',
        fontSize: 20,
        fontWeight: '800',
        textAlign: 'center',
        letterSpacing: 0.5,
        fontFamily: 'ArchivoNarrow',
        marginBottom: 10,
      }}
    >
      Waiting for cars to{'\n'}hit the track...
    </Text>

    <Text
      style={{
        color: '#666',
        fontSize: 13,
        textAlign: 'center',
        lineHeight: 20,
        marginBottom: 32,
        maxWidth: 260,
      }}
    >
      No live session is currently active. The timing tower will populate automatically when a session starts.
    </Text>

    <TouchableOpacity
      onPress={onRetry}
      activeOpacity={0.8}
      style={{
        backgroundColor: accentColor,
        paddingHorizontal: 28,
        paddingVertical: 14,
        borderRadius: 30,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
      }}
    >
      <Ionicons name="refresh" size={16} color="#FFF" />
      <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 13, letterSpacing: 1 }}>
        RETRY
      </Text>
    </TouchableOpacity>
  </View>
);

// ── Column Headers ──────────────────────────────────────────────────────────
const TableHeader: React.FC<{ gapMode: 'INTERVAL' | 'LEADER' }> = ({ gapMode }) => (
  <View
    style={{
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 6,
      paddingLeft: 3,
      borderBottomWidth: 1,
      borderBottomColor: '#222',
      backgroundColor: '#080808',
    }}
  >
    <View style={{ width: 32, alignItems: 'center' }}>
      <Text style={{ color: '#444', fontSize: 9, fontWeight: '700', letterSpacing: 1 }}>POS</Text>
    </View>
    <View style={{ width: 12, marginRight: 9 }} />
    <View style={{ flex: 1, flexDirection: 'row', gap: 6 }}>
      <View style={{ width: 26 }}>
        <Text style={{ color: '#444', fontSize: 9, fontWeight: '700', letterSpacing: 1 }}>NO.</Text>
      </View>
      <Text style={{ color: '#444', fontSize: 9, fontWeight: '700', letterSpacing: 1 }}>DRIVER</Text>
    </View>
    <View style={{ marginRight: 10, minWidth: 40 }}>
      <Text style={{ color: '#444', fontSize: 9, fontWeight: '700', letterSpacing: 1 }}>TYRE</Text>
    </View>
    <View style={{ width: 72, alignItems: 'flex-end', paddingRight: 12 }}>
      <Text style={{ color: '#444', fontSize: 9, fontWeight: '700', letterSpacing: 1 }}>
        {gapMode === 'LEADER' ? 'TO LDR' : 'INTERVAL'}
      </Text>
    </View>
  </View>
);

// ── Main LeaderboardView ────────────────────────────────────────────────────
export const LeaderboardView: React.FC<{ onOpenSettings?: () => void }> = ({
  onOpenSettings,
}) => {
  const leaderboard = useRaceStore((s) => s.leaderboard);
  const connectionStatus = useRaceStore((s) => s.connectionStatus);
  const sessionStatus = useRaceStore((s) => s.sessionStatus);
  const isLive = useRaceStore((s) => s.isLive);
  const trackStatus = useRaceStore((s) => s.trackStatus);
  const triggerReconnect = useRaceStore((s) => s.triggerReconnect);

  const gapDisplayMode = useSettingsStore((s) => s.gapDisplayMode);
  const accentColor    = useSettingsStore((s) => s.accentColor);
  const proxyUrl       = useSettingsStore((s) => s.proxyUrl);

  const processedLeaderboard = React.useMemo(
    () => getIntervalData(leaderboard, gapDisplayMode),
    [leaderboard, gapDisplayMode]
  );

  const hasDrivers = processedLeaderboard.length >= 2;
  const isDisconnected = connectionStatus === 'disconnected';
  const isConnecting = connectionStatus === 'connecting' || (connectionStatus === 'disconnected' && leaderboard.length === 0);

  // ── No gateway configured — show inline prompt, keep nav accessible ─────
  if (!proxyUrl) {
    return (
      <View style={{ flex: 1, backgroundColor: '#0A0A0A', paddingTop: 48 }}>
        {/* Same header chrome */}
        <View
          style={{
            paddingHorizontal: 16,
            paddingVertical: 12,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottomWidth: 1,
            borderBottomColor: '#1A1A1A',
            backgroundColor: '#0D0D0D',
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
            LIVE RACE
          </Text>
          <Text style={{ color: '#444', fontSize: 10, letterSpacing: 1 }}>NO GATEWAY</Text>
        </View>

        {/* Inline card — centred in remaining space */}
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 28 }}>
          {/* Icon */}
          <View
            style={{
              width: 72,
              height: 72,
              borderRadius: 36,
              backgroundColor: '#111',
              borderWidth: 1,
              borderColor: accentColor + '30',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 20,
            }}
          >
            <Ionicons name="cloud-offline-outline" size={32} color={accentColor} />
          </View>

          <Text
            style={{
              color: '#E5E2E1',
              fontSize: 18,
              fontWeight: '900',
              letterSpacing: 1,
              textAlign: 'center',
              fontFamily: 'ArchivoNarrow',
              marginBottom: 8,
            }}
          >
            No Gateway Connected
          </Text>
          <Text
            style={{
              color: '#555',
              fontSize: 13,
              textAlign: 'center',
              lineHeight: 20,
              marginBottom: 28,
              maxWidth: 280,
            }}
          >
            Deploy your free Cloudflare Worker once — it only takes 30 seconds — and live timing will work automatically for every race this season.
          </Text>

          <TouchableOpacity
            onPress={() => onOpenSettings?.()}
            activeOpacity={0.85}
            style={{
              backgroundColor: accentColor,
              borderRadius: 30,
              paddingHorizontal: 28,
              paddingVertical: 14,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <Ionicons name="settings-outline" size={16} color="#000" />
            <Text
              style={{
                color: '#000',
                fontWeight: '900',
                fontSize: 13,
                letterSpacing: 1,
              }}
            >
              SETUP IN SETTINGS
            </Text>
          </TouchableOpacity>

          <Text style={{ color: '#333', fontSize: 11, marginTop: 16 }}>
            Settings → Gateway
          </Text>
        </View>
      </View>
    );
  }

  const renderItem = React.useCallback(
    ({ item }: { item: DriverData }) => (
      <TimingRow
        position={item.position}
        driverNumber={item.driverNumber}
        driverName={item.driverName}
        teamColor={item.teamColor}
        interval={item.interval}
        isPits={item.isPits}
        isRetired={item.isRetired}
        compound={item.compound}
        tireAge={item.tireAge}
      />
    ),
    []
  );

  return (
    <View style={{ flex: 1, backgroundColor: '#0A0A0A', paddingTop: 48 }}>
      {/* ── Header ──────────────────────────────────────────────────────── */}
      <View
        style={{
          paddingHorizontal: 16,
          paddingVertical: 12,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottomWidth: 1,
          borderBottomColor: '#1A1A1A',
          backgroundColor: '#0D0D0D',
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
          LIVE RACE
        </Text>

        {/* Status indicator */}
        {connectionStatus === 'connecting' && (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <ActivityIndicator size="small" color={accentColor} />
            <Text style={{ color: '#666', fontSize: 10, letterSpacing: 1 }}>POLLING...</Text>
          </View>
        )}

        {connectionStatus === 'connected' && isLive && (
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              backgroundColor: `${accentColor}18`,
              paddingHorizontal: 10,
              paddingVertical: 5,
              borderRadius: 20,
              borderWidth: 1,
              borderColor: `${accentColor}40`,
            }}
          >
            {/* Pulsing live dot */}
            <View
              style={{
                width: 7,
                height: 7,
                borderRadius: 4,
                backgroundColor: accentColor,
              }}
            />
            <Text
              style={{
                color: accentColor,
                fontSize: 10,
                fontWeight: '800',
                letterSpacing: 1.5,
              }}
            >
              LIVE
            </Text>
          </View>
        )}

        {connectionStatus === 'connected' && !isLive && (
          <Text style={{ color: '#444', fontSize: 10, letterSpacing: 1 }}>STANDBY</Text>
        )}

        {isDisconnected && (
          <TouchableOpacity onPress={triggerReconnect}>
            <Text style={{ color: '#E8002D', fontSize: 10, letterSpacing: 1 }}>DISCONNECTED</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* ── Track Status Banner ──────────────────────────────────────────── */}
      {trackStatus && (
        <TrackStatusBanner status={trackStatus.Status} message={trackStatus.Message} />
      )}

      {/* ── Content ─────────────────────────────────────────────────────── */}
      {isDisconnected ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 }}>
          <Text style={{ fontSize: 40, marginBottom: 16 }}>📡</Text>
          <Text
            style={{
              color: '#E5E2E1',
              fontSize: 18,
              fontWeight: '800',
              textAlign: 'center',
              letterSpacing: 2,
              fontFamily: 'ArchivoNarrow',
              marginBottom: 8,
            }}
          >
            SIGNAL LOST
          </Text>
          <Text
            style={{
              color: '#555',
              fontSize: 13,
              textAlign: 'center',
              lineHeight: 20,
              marginBottom: 28,
            }}
          >
            Cannot reach the F1 timing server.{'\n'}Check your connection and try again.
          </Text>
          <TouchableOpacity
            onPress={triggerReconnect}
            activeOpacity={0.8}
            style={{
              backgroundColor: accentColor,
              paddingHorizontal: 28,
              paddingVertical: 14,
              borderRadius: 30,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <Ionicons name="refresh" size={16} color="#FFF" />
            <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 13, letterSpacing: 1 }}>
              RETRY CONNECTION
            </Text>
          </TouchableOpacity>
        </View>
      ) : !isLive ? (
        <WaitingState accentColor={accentColor} onRetry={triggerReconnect} />
      ) : (
        <FlatList
          data={processedLeaderboard}
          keyExtractor={(item) => item.driverNumber.toString()}
          renderItem={renderItem}
          ListHeaderComponent={
            <>
              {hasDrivers && (
                <View style={{ paddingHorizontal: 12, paddingTop: 12, paddingBottom: 4 }}>
                  <BattleModeCard
                    driver1={processedLeaderboard[0]}
                    driver2={processedLeaderboard[1]}
                    gap={processedLeaderboard[1]?.interval ?? '—'}
                  />
                </View>
              )}
              <TableHeader gapMode={gapDisplayMode} />
            </>
          }
          contentContainerStyle={{ paddingBottom: 120 }}
          removeClippedSubviews
          maxToRenderPerBatch={10}
          windowSize={10}
        />
      )}
    </View>
  );
};
