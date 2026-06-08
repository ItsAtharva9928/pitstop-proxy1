import React, { useState } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  Text,
  TextInput,
  Linking,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSettingsStore, ACCENT_PRESETS } from '../../store/settingsStore';
import { ToggleRow } from '../../components/common/ToggleRow';
import { FavouriteView } from './FavouriteView';
import { getCurrentSeason } from '../../config/api';

interface SettingsViewProps {
  onBack: () => void;
}

// ── Section Header ──────────────────────────────────────────────────────────
const SectionHeader = ({ title, accent }: { title: string; accent: string }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8, marginTop: 4 }}>
    <View style={{ width: 3, height: 14, borderRadius: 2, backgroundColor: accent }} />
    <Text
      style={{
        color: accent,
        fontSize: 10,
        fontWeight: '800',
        letterSpacing: 2,
        fontFamily: 'ArchivoNarrow',
      }}
    >
      {title}
    </Text>
  </View>
);

// ── Settings Card ───────────────────────────────────────────────────────────
const SettingsCard = ({ children }: { children: React.ReactNode }) => (
  <View
    style={{
      backgroundColor: '#141414',
      borderRadius: 20,
      borderWidth: 1,
      borderColor: '#222',
      paddingHorizontal: 16,
      paddingTop: 12,
      paddingBottom: 4,
      marginBottom: 12,
    }}
  >
    {children}
  </View>
);

// ── Nav Row ─────────────────────────────────────────────────────────────────
const NavRow = ({
  icon,
  iconColor,
  title,
  subtitle,
  badge,
  onPress,
}: {
  icon: string;
  iconColor: string;
  title: string;
  subtitle?: string;
  badge?: string;
  onPress: () => void;
}) => (
  <TouchableOpacity
    onPress={onPress}
    activeOpacity={0.7}
    style={{
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 12,
      paddingHorizontal: 2,
    }}
  >
    <View
      style={{
        width: 32,
        height: 32,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
        backgroundColor: iconColor + '22',
      }}
    >
      <Ionicons name={icon as any} size={16} color={iconColor} />
    </View>
    <View style={{ flex: 1 }}>
      <Text style={{ color: '#E5E2E1', fontWeight: '700', fontSize: 14 }}>{title}</Text>
      {subtitle && (
        <Text style={{ color: '#555', fontSize: 11, marginTop: 1 }}>{subtitle}</Text>
      )}
    </View>
    {badge && (
      <View
        style={{
          backgroundColor: iconColor + '22',
          paddingHorizontal: 8,
          paddingVertical: 2,
          borderRadius: 20,
          marginRight: 8,
        }}
      >
        <Text style={{ color: iconColor, fontSize: 10, fontWeight: '800' }}>{badge}</Text>
      </View>
    )}
    <Ionicons name="chevron-forward" size={15} color="#333" />
  </TouchableOpacity>
);

// ── Accent Color Picker ─────────────────────────────────────────────────────
const AccentColorPicker: React.FC = () => {
  const accentColor = useSettingsStore((s) => s.accentColor);
  const setAccentColor = useSettingsStore((s) => s.setAccentColor);
  const [customHex, setCustomHex] = useState('');
  const [hexError, setHexError] = useState(false);

  const groups = ['F1', 'Teams', 'Material'];

  const applyCustomHex = () => {
    const cleaned = customHex.trim().replace('#', '');
    if (/^[0-9A-Fa-f]{6}$/.test(cleaned)) {
      setAccentColor('#' + cleaned.toUpperCase());
      setHexError(false);
    } else {
      setHexError(true);
    }
  };

  return (
    <View>
      {groups.map((group) => {
        const presets = ACCENT_PRESETS.filter((p) => p.group === group);
        return (
          <View key={group} style={{ marginBottom: 16 }}>
            <Text
              style={{
                color: '#444',
                fontSize: 10,
                fontWeight: '700',
                letterSpacing: 1.5,
                marginBottom: 10,
                fontFamily: 'ArchivoNarrow',
              }}
            >
              {group === 'F1' ? 'DEFAULT' : group.toUpperCase()}
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {presets.map((preset) => {
                const isActive = accentColor.toUpperCase() === preset.value.toUpperCase();
                return (
                  <TouchableOpacity
                    key={preset.value}
                    onPress={() => setAccentColor(preset.value)}
                    activeOpacity={0.8}
                    style={{ alignItems: 'center', gap: 5 }}
                  >
                    <View
                      style={{
                        width: 38,
                        height: 38,
                        borderRadius: 19,
                        backgroundColor: preset.value,
                        borderWidth: isActive ? 3 : 2,
                        borderColor: isActive ? '#FFF' : '#2A2A2A',
                        alignItems: 'center',
                        justifyContent: 'center',
                        shadowColor: preset.value,
                        shadowOffset: { width: 0, height: 0 },
                        shadowOpacity: isActive ? 0.8 : 0,
                        shadowRadius: 6,
                        elevation: isActive ? 4 : 0,
                      }}
                    >
                      {isActive && (
                        <Ionicons name="checkmark" size={16} color="rgba(0,0,0,0.7)" />
                      )}
                    </View>
                    <Text
                      style={{
                        color: isActive ? preset.value : '#444',
                        fontSize: 9,
                        fontWeight: isActive ? '800' : '500',
                        textAlign: 'center',
                        maxWidth: 44,
                      }}
                      numberOfLines={1}
                    >
                      {preset.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        );
      })}

      {/* Custom hex input */}
      <View>
        <Text
          style={{
            color: '#444',
            fontSize: 10,
            fontWeight: '700',
            letterSpacing: 1.5,
            marginBottom: 8,
            fontFamily: 'ArchivoNarrow',
          }}
        >
          CUSTOM HEX
        </Text>
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
          <View
            style={{
              width: 36,
              height: 36,
              borderRadius: 18,
              backgroundColor: accentColor,
              borderWidth: 2,
              borderColor: '#2A2A2A',
            }}
          />
          <TextInput
            value={customHex}
            onChangeText={(t) => {
              setCustomHex(t);
              setHexError(false);
            }}
            placeholder="#E8002D"
            placeholderTextColor="#333"
            maxLength={7}
            autoCapitalize="characters"
            onSubmitEditing={applyCustomHex}
            style={{
              flex: 1,
              backgroundColor: '#1A1A1A',
              borderRadius: 10,
              borderWidth: 1,
              borderColor: hexError ? '#E8002D' : '#2A2A2A',
              color: '#E5E2E1',
              paddingHorizontal: 12,
              paddingVertical: 10,
              fontSize: 13,
              fontFamily: 'JetBrainsMono',
            }}
          />
          <TouchableOpacity
            onPress={applyCustomHex}
            activeOpacity={0.8}
            style={{
              backgroundColor: accentColor,
              borderRadius: 10,
              paddingHorizontal: 14,
              paddingVertical: 10,
            }}
          >
            <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 12 }}>SET</Text>
          </TouchableOpacity>
        </View>
        {hexError && (
          <Text style={{ color: '#E8002D', fontSize: 10, marginTop: 4 }}>
            Invalid hex code — enter 6 hex digits (e.g. FF8000)
          </Text>
        )}
      </View>
    </View>
  );
};

// ── Gateway Card ─────────────────────────────────────────────────────────────
// Self-contained: shows connected status when URL is saved, expands to
// deploy + URL input + test + save when first setup or user taps CHANGE.
// ─────────────────────────────────────────────────────────────────────────────
const CLOUDFLARE_DEPLOY_URL =
  'https://deploy.workers.cloudflare.com/?url=https://github.com/ItsAtharva9928/PitStop';
const GITHUB_REPO_URL = 'https://github.com/ItsAtharva9928/PitStop';

type TestState = 'idle' | 'testing' | 'pass' | 'fail';

const GatewayCard: React.FC<{ accent: string }> = ({ accent }) => {
  const proxyUrl    = useSettingsStore((s) => s.proxyUrl);
  const setProxyUrl = useSettingsStore((s) => s.setProxyUrl);

  const [editing, setEditing]         = useState(!proxyUrl);
  const [inputUrl, setInputUrl]       = useState(proxyUrl);
  const [testState, setTestState]     = useState<TestState>('idle');
  const [testMessage, setTestMessage] = useState('');
  const [saveError, setSaveError]     = useState('');

  // Sync inputUrl if the store rehydrates from AsyncStorage after first mount
  // (Zustand persist is async — proxyUrl may arrive non-empty after initial render)
  React.useEffect(() => {
    if (proxyUrl && !editing) {
      setInputUrl(proxyUrl);
    }
  }, [proxyUrl]); // eslint-disable-line react-hooks/exhaustive-deps

  const resetTest = () => {
    setTestState('idle');
    setTestMessage('');
    setSaveError('');
  };

  const handleTest = async () => {
    let trimmed = inputUrl.trim();
    if (!trimmed) return;
    
    if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
      trimmed = 'https://' + trimmed;
      setInputUrl(trimmed); // auto-fix the UI
    }

    setTestState('testing');
    setTestMessage('');
    setSaveError('');
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15000);
      
      // Use the fast health check endpoint
      const testUrl = trimmed.replace(/\/+$/, '') + '/ping';
      const res = await fetch(testUrl, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      });
      clearTimeout(timeout);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      
      // Fallback: older workers ignore /ping and return the full payload containing isLive
      if (!json?.ok && typeof json?.isLive !== 'boolean') {
        throw new Error('Unexpected response — not a PitStop worker?');
      }
      setTestState('pass');
      setTestMessage(
        json.isLive
          ? '✓ Connected — live session active!'
          : '✓ Connected — worker is running. No active session right now.'
      );
    } catch (err: any) {
      const msg =
        err?.name === 'AbortError'
          ? 'Request timed out. Check the URL and try again.'
          : err?.message ?? 'Connection failed.';
      setTestState('fail');
      setTestMessage(msg);
    }
  };

  const handleSave = () => {
    let trimmed = inputUrl.trim();
    if (!trimmed) return;

    if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
      trimmed = 'https://' + trimmed;
      setInputUrl(trimmed);
    }

    setSaveError('');
    setProxyUrl(trimmed);
    setEditing(false);
    resetTest();
  };

  const handleChange = () => {
    setInputUrl(proxyUrl);
    resetTest();
    setEditing(true);
  };

  const testColor =
    testState === 'pass' ? '#27F4D2' :
    testState === 'fail' ? '#E8002D' : accent;

  // ── Collapsed: connected summary ──────────────────────────────────────────
  if (!editing) {
    return (
      <View
        style={{
          backgroundColor: '#141414',
          borderRadius: 20,
          borderWidth: 1,
          borderColor: '#222',
          paddingHorizontal: 16,
          paddingVertical: 14,
          marginBottom: 12,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View
            style={{
              width: 32, height: 32, borderRadius: 10,
              backgroundColor: '#27F4D230',
              alignItems: 'center', justifyContent: 'center',
              marginRight: 12,
            }}
          >
            <Ionicons name="wifi" size={16} color="#27F4D2" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: '#E5E2E1', fontWeight: '700', fontSize: 14 }}>
              Cloudflare Worker
            </Text>
            <Text style={{ color: '#555', fontSize: 11, marginTop: 2 }} numberOfLines={1}>
              {proxyUrl.replace('https://', '').replace('http://', '')}
            </Text>
          </View>
          <TouchableOpacity
            onPress={handleChange}
            activeOpacity={0.7}
            style={{
              backgroundColor: accent + '18',
              borderRadius: 20,
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderWidth: 1,
              borderColor: accent + '40',
            }}
          >
            <Text style={{ color: accent, fontSize: 11, fontWeight: '800', letterSpacing: 0.5 }}>
              CHANGE
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // ── Expanded: setup / edit form ───────────────────────────────────────────
  return (
    <View
      style={{
        backgroundColor: '#141414',
        borderRadius: 20,
        borderWidth: 1,
        borderColor: proxyUrl ? '#222' : accent + '30',
        paddingHorizontal: 16,
        paddingTop: 16,
        paddingBottom: 20,
        marginBottom: 12,
        gap: 14,
      }}
    >
      {/* Header row */}
      {proxyUrl ? (
        <TouchableOpacity
          onPress={() => setEditing(false)}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start' }}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={14} color="#555" />
          <Text style={{ color: '#555', fontSize: 12 }}>Cancel</Text>
        </TouchableOpacity>
      ) : (
        <Text
          style={{
            color: accent, fontSize: 11, fontWeight: '800',
            letterSpacing: 1.5, fontFamily: 'ArchivoNarrow',
          }}
        >
          ONE-TIME SETUP
        </Text>
      )}

      {/* Step 1 — Deploy */}
      <View style={{ gap: 8 }}>
        <Text style={{ color: '#888', fontSize: 11, fontWeight: '700', letterSpacing: 1 }}>
          STEP 1 — DEPLOY YOUR FREE WORKER
        </Text>
        <TouchableOpacity
          onPress={() => Linking.openURL(CLOUDFLARE_DEPLOY_URL)}
          activeOpacity={0.8}
          style={{
            backgroundColor: accent,
            borderRadius: 26,
            paddingVertical: 12,
            paddingHorizontal: 18,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
            alignSelf: 'flex-start',
          }}
        >
          <Ionicons name="cloud-upload" size={15} color="#000" />
          <Text style={{ color: '#000', fontWeight: '900', fontSize: 12, letterSpacing: 0.5 }}>
            DEPLOY MY FREE GATEWAY
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => Linking.openURL(GITHUB_REPO_URL)}
          activeOpacity={0.7}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 }}
        >
          <Ionicons name="logo-github" size={13} color="#555" />
          <Text style={{ color: '#555', fontSize: 11 }}>
            {'Or clone & run '}
            <Text style={{ color: '#888', fontFamily: 'JetBrainsMono', fontSize: 10 }}>
              npx wrangler deploy
            </Text>
          </Text>
        </TouchableOpacity>
      </View>

      {/* Divider */}
      <View style={{ height: 1, backgroundColor: '#1E1E1E' }} />

      {/* Step 2 — Paste URL */}
      <View style={{ gap: 8 }}>
        <Text style={{ color: '#888', fontSize: 11, fontWeight: '700', letterSpacing: 1 }}>
          STEP 2 — PASTE YOUR WORKER URL
        </Text>
        <TextInput
          value={inputUrl}
          onChangeText={(t) => {
            setInputUrl(t);
            resetTest();
          }}
          placeholder="https://pitstop-proxy.XXXX.workers.dev"
          placeholderTextColor="#333"
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="url"
          returnKeyType="done"
          onSubmitEditing={handleTest}
          style={{
            backgroundColor: '#0A0A0A',
            borderRadius: 14,
            borderWidth: 1,
            borderColor:
              testState === 'pass' ? '#27F4D2' :
              testState === 'fail' ? '#E8002D' : '#1E1E1E',
            color: '#E5E2E1',
            paddingHorizontal: 14,
            paddingVertical: 12,
            fontSize: 12,
            fontFamily: 'JetBrainsMono',
          }}
        />

        {/* Test result badge */}
        {testMessage !== '' && (
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'flex-start',
              gap: 6,
              backgroundColor: testColor + '12',
              borderRadius: 10,
              paddingHorizontal: 12,
              paddingVertical: 8,
              borderWidth: 1,
              borderColor: testColor + '30',
            }}
          >
            <Ionicons
              name={testState === 'pass' ? 'checkmark-circle' : 'alert-circle'}
              size={14}
              color={testColor}
              style={{ marginTop: 1 }}
            />
            <Text style={{ color: testColor, fontSize: 11, flex: 1, lineHeight: 17 }}>
              {testMessage}
            </Text>
          </View>
        )}

        {/* Test + Save row */}
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {/* Test button */}
          <TouchableOpacity
            onPress={handleTest}
            activeOpacity={0.8}
            disabled={!inputUrl.trim() || testState === 'testing'}
            style={{
              flex: 1,
              borderRadius: 26,
              paddingVertical: 12,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              backgroundColor:
                testState === 'pass' ? '#27F4D220' :
                testState === 'fail' ? '#E8002D20' : '#1A1A1A',
              borderWidth: 1,
              borderColor:
                testState === 'pass' ? '#27F4D240' :
                testState === 'fail' ? '#E8002D40' : '#252525',
              opacity: !inputUrl.trim() ? 0.4 : 1,
            }}
          >
            {testState === 'testing' ? (
              <ActivityIndicator size="small" color={accent} />
            ) : (
              <Ionicons
                name={
                  testState === 'pass' ? 'checkmark-circle' :
                  testState === 'fail' ? 'close-circle' : 'pulse'
                }
                size={15}
                color={testColor}
              />
            )}
            <Text
              style={{
                color: testColor,
                fontWeight: '800',
                fontSize: 12,
                letterSpacing: 0.5,
              }}
            >
              {testState === 'testing' ? 'TESTING...' :
               testState === 'pass'    ? 'TEST PASSED' :
               testState === 'fail'    ? 'TEST FAILED' : 'TEST'}
            </Text>
          </TouchableOpacity>

          {/* Save button — lights up after test passes */}
          <TouchableOpacity
            onPress={handleSave}
            activeOpacity={0.85}
            disabled={!inputUrl.trim()}
            style={{
              flex: 1,
              backgroundColor: testState === 'pass' ? accent : '#1A1A1A',
              borderRadius: 26,
              paddingVertical: 12,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              borderWidth: 1,
              borderColor: testState === 'pass' ? 'transparent' : '#252525',
              opacity: !inputUrl.trim() ? 0.4 : 1,
            }}
          >
            <Ionicons
              name="save-outline"
              size={15}
              color={testState === 'pass' ? '#000' : '#888'}
            />
            <Text
              style={{
                color: testState === 'pass' ? '#000' : '#888',
                fontWeight: '900',
                fontSize: 12,
                letterSpacing: 0.5,
              }}
            >
              SAVE
            </Text>
          </TouchableOpacity>
        </View>
        {/* Save format error */}
        {saveError !== '' && (
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              backgroundColor: '#E8002D12',
              borderRadius: 10,
              paddingHorizontal: 12,
              paddingVertical: 8,
              borderWidth: 1,
              borderColor: '#E8002D30',
            }}
          >
            <Ionicons name="alert-circle" size={14} color="#E8002D" style={{ marginTop: 1 }} />
            <Text style={{ color: '#E8002D', fontSize: 11, flex: 1, lineHeight: 17 }}>
              {saveError}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
};

// ── Main SettingsView ───────────────────────────────────────────────────────
export const SettingsView: React.FC<SettingsViewProps> = ({ onBack }) => {
  const [showFavourites, setShowFavourites] = useState(false);

  const accentColor         = useSettingsStore((s) => s.accentColor);
  const favoriteDriver      = useSettingsStore((s) => s.favoriteDriver);
  const favoriteTeam        = useSettingsStore((s) => s.favoriteTeam);
  const gapDisplayMode      = useSettingsStore((s) => s.gapDisplayMode);
  const temperatureUnit     = useSettingsStore((s) => s.temperatureUnit);
  const showDRSZones        = useSettingsStore((s) => s.showDRSZones);
  const alertOnFlags        = useSettingsStore((s) => s.alertOnFlags);
  const pitLaneAlerts       = useSettingsStore((s) => s.pitLaneAlerts);
  const driverNotifications = useSettingsStore((s) => s.driverNotifications);

  const setGapDisplayMode      = useSettingsStore((s) => s.setGapDisplayMode);
  const setTemperatureUnit     = useSettingsStore((s) => s.setTemperatureUnit);
  const setShowDRSZones        = useSettingsStore((s) => s.setShowDRSZones);
  const setAlertOnFlags        = useSettingsStore((s) => s.setAlertOnFlags);
  const setPitLaneAlerts       = useSettingsStore((s) => s.setPitLaneAlerts);
  const setDriverNotifications = useSettingsStore((s) => s.setDriverNotifications);

  const season = getCurrentSeason();

  if (showFavourites) {
    return <FavouriteView onBack={() => setShowFavourites(false)} />;
  }

  const favBadge = [favoriteDriver, favoriteTeam].filter(Boolean).join(' · ') || undefined;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: '#0A0A0A' }}
      contentContainerStyle={{ paddingBottom: 120 }}
      keyboardShouldPersistTaps="handled"
    >
      {/* Spacer for status bar */}
      <View style={{ height: 48 }} />

      {/* Header */}
      <View
        style={{
          paddingHorizontal: 16,
          paddingVertical: 12,
          flexDirection: 'row',
          alignItems: 'center',
          borderBottomWidth: 1,
          borderBottomColor: '#1A1A1A',
          backgroundColor: '#0D0D0D',
          marginBottom: 16,
        }}
      >
        <TouchableOpacity
          onPress={onBack}
          style={{
            marginRight: 12,
            width: 34,
            height: 34,
            borderRadius: 17,
            backgroundColor: '#1A1A1A',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons name="arrow-back" size={20} color={accentColor} />
        </TouchableOpacity>
        <Text
          style={{
            color: '#E5E2E1',
            fontSize: 20,
            fontWeight: '900',
            letterSpacing: 3,
            fontFamily: 'ArchivoNarrow',
          }}
        >
          SETTINGS
        </Text>
      </View>

      <View style={{ paddingHorizontal: 16 }}>
        {/* ── GATEWAY ────────────────────────────────────────────────── */}
        <SectionHeader title="GATEWAY" accent={accentColor} />
        <GatewayCard accent={accentColor} />

        {/* ── PERSONALISATION ─────────────────────────────────────────── */}
        <SectionHeader title="PERSONALISATION" accent={accentColor} />
        <SettingsCard>
          <NavRow
            icon="heart"
            iconColor={accentColor}
            title="Favourite Driver & Team"
            subtitle="Highlight rows and trigger personal alerts"
            badge={favBadge}
            onPress={() => setShowFavourites(true)}
          />
        </SettingsCard>

        {/* ── ACCENT COLOR ────────────────────────────────────────────── */}
        <SectionHeader title="ACCENT COLOR" accent={accentColor} />
        <SettingsCard>
          <View style={{ paddingBottom: 12 }}>
            <AccentColorPicker />
          </View>
        </SettingsCard>

        {/* ── TIMING DISPLAY ──────────────────────────────────────────── */}
        <SectionHeader title="TIMING DISPLAY" accent={accentColor} />
        <SettingsCard>
          <View style={{ borderBottomWidth: 1, borderBottomColor: '#1E1E1E' }}>
            <ToggleRow
              title="Leader Gap View"
              description="Show gap to P1 instead of car ahead"
              value={gapDisplayMode === 'LEADER'}
              onValueChange={(v) => setGapDisplayMode(v ? 'LEADER' : 'INTERVAL')}
            />
          </View>
          <ToggleRow
            title="Show DRS Zones"
            description="Overlay DRS activation on Circuit view"
            value={showDRSZones}
            onValueChange={setShowDRSZones}
          />
        </SettingsCard>

        {/* ── UNITS ───────────────────────────────────────────────────── */}
        <SectionHeader title="UNITS" accent={accentColor} />
        <SettingsCard>
          <ToggleRow
            title="Fahrenheit Temperatures"
            description="Display track & air temps in °F"
            value={temperatureUnit === 'F'}
            onValueChange={(v) => setTemperatureUnit(v ? 'F' : 'C')}
          />
        </SettingsCard>

        {/* ── ALERTS & NOTIFICATIONS ───────────────────────────────────── */}
        <SectionHeader title="ALERTS & NOTIFICATIONS" accent={accentColor} />
        <SettingsCard>
          <View style={{ borderBottomWidth: 1, borderBottomColor: '#1E1E1E' }}>
            <ToggleRow
              title="Track Flag Alerts"
              description="Vibration & notification on yellow, red, SC flags"
              value={alertOnFlags}
              onValueChange={setAlertOnFlags}
            />
          </View>
          <View style={{ borderBottomWidth: 1, borderBottomColor: '#1E1E1E' }}>
            <ToggleRow
              title="Pit Lane Alerts"
              description="Notify when any driver enters or exits pits"
              value={pitLaneAlerts}
              onValueChange={setPitLaneAlerts}
            />
          </View>
          <ToggleRow
            title="Driver Event Alerts"
            description="Notifications for DNFs and favourite driver events"
            value={driverNotifications}
            onValueChange={setDriverNotifications}
          />
        </SettingsCard>

        {/* ── ABOUT ───────────────────────────────────────────────────── */}
        <View
          style={{
            backgroundColor: '#141414',
            borderRadius: 20,
            borderWidth: 1,
            borderColor: '#222',
            padding: 20,
            alignItems: 'center',
            marginTop: 8,
          }}
        >
          <View
            style={{
              width: 52,
              height: 52,
              borderRadius: 26,
              backgroundColor: accentColor + '20',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 12,
            }}
          >
            <Ionicons name="flag" size={26} color={accentColor} />
          </View>
          <Text
            style={{
              color: '#E5E2E1',
              fontSize: 13,
              fontWeight: '800',
              letterSpacing: 2,
              fontFamily: 'ArchivoNarrow',
            }}
          >
            PITSTOP F1
          </Text>
          <Text style={{ color: '#444', fontSize: 11, marginTop: 4 }}>
            Season {season} · Version 2.0.0
          </Text>
          <Text
            style={{
              color: '#333',
              fontSize: 11,
              marginTop: 10,
              textAlign: 'center',
              lineHeight: 18,
            }}
          >
            Real-time F1 timing via Cloudflare Worker polling.{'\n'}Data sourced from F1 live timing CDN.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
};
