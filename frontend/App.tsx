import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import {
  View,
  TouchableOpacity,
  Text,
  LayoutAnimation,
  Platform,
  UIManager,
  Modal,
} from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LeaderboardView } from './src/features/leaderboard/LeaderboardView';
import { StandingsView } from './src/features/standings/StandingsView';
import { ScheduleView } from './src/features/schedule/ScheduleView';
import { CircuitView } from './src/features/circuits/CircuitView';
import { SettingsView } from './src/features/settings/SettingsView';
import { ToggleRow } from './src/components/common/ToggleRow';
import { usePollingProvider } from './src/store/providers/PollingProvider';
import { useSettingsStore } from './src/store/settingsStore';
import * as Notifications from 'expo-notifications';
import { usePushNotifications } from './src/hooks/usePushNotifications';

// Configure how notifications behave when app is in foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// Enable layout animation on Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppContent />
      <StatusBar style="light" />
    </SafeAreaProvider>
  );
}

type TabName = 'live' | 'standings' | 'schedule' | 'circuits' | 'settings';

const AppContent = () => {
  usePushNotifications();
  usePollingProvider();

  const [currentTab, setCurrentTab] = useState<TabName>('live');
  const [previousTab, setPreviousTab] = useState<TabName>('live');
  const [quickSettingsVisible, setQuickSettingsVisible] = useState(false);

  // Settings from store
  const accentColor         = useSettingsStore((s) => s.accentColor);
  const gapDisplayMode      = useSettingsStore((s) => s.gapDisplayMode);
  const alertOnFlags        = useSettingsStore((s) => s.alertOnFlags);
  const temperatureUnit     = useSettingsStore((s) => s.temperatureUnit);
  const pitLaneAlerts       = useSettingsStore((s) => s.pitLaneAlerts);
  const favoriteDriver      = useSettingsStore((s) => s.favoriteDriver);
  const favoriteTeam        = useSettingsStore((s) => s.favoriteTeam);
  const setGapDisplayMode   = useSettingsStore((s) => s.setGapDisplayMode);
  const setAlertOnFlags     = useSettingsStore((s) => s.setAlertOnFlags);
  const setTemperatureUnit  = useSettingsStore((s) => s.setTemperatureUnit);
  const setPitLaneAlerts    = useSettingsStore((s) => s.setPitLaneAlerts);

  const insets = useSafeAreaInsets();

  const handleTabChange = (tab: TabName) => {
    if (tab === 'settings') return;
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setPreviousTab(tab);
    setCurrentTab(tab);
  };

  const handleOpenSettings = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setCurrentTab('settings');
  };

  const handleBackFromSettings = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setCurrentTab(previousTab);
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#0A0A0A' }}>
      {currentTab === 'live'      && <LeaderboardView onOpenSettings={handleOpenSettings} />}
      {currentTab === 'standings' && <StandingsView />}
      {currentTab === 'schedule'  && <ScheduleView />}
      {currentTab === 'circuits'  && <CircuitView />}
      {currentTab === 'settings'  && <SettingsView onBack={handleBackFromSettings} />}

      {/* ── Bottom Floating Navigation Bar ──────────────────────────────── */}
      {currentTab !== 'settings' && (
        <View
          style={{
            position: 'absolute',
            bottom: Math.max(insets.bottom, 20),
            left: 16,
            right: 16,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            alignSelf: 'center',
            maxWidth: 420,
          }}
        >
          {/* Main capsule nav pill */}
          <View
            style={{
              flex: 1,
              flexDirection: 'row',
              justifyContent: 'space-around',
              alignItems: 'center',
              height: 60,
              borderRadius: 30,
              paddingHorizontal: 8,
              backgroundColor: 'rgba(18, 18, 18, 0.97)',
              borderWidth: 1,
              borderColor: '#2A2A2A',
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 6 },
              shadowOpacity: 0.5,
              shadowRadius: 12,
              elevation: 12,
            }}
          >
            <NavItem
              label="Live"
              iconName="flash"
              isActive={currentTab === 'live'}
              accentColor={accentColor}
              onPress={() => handleTabChange('live')}
            />
            <NavItem
              label="Standings"
              iconName="trophy"
              isActive={currentTab === 'standings'}
              accentColor={accentColor}
              onPress={() => handleTabChange('standings')}
            />
            <NavItem
              label="Schedule"
              iconName="calendar"
              isActive={currentTab === 'schedule'}
              accentColor={accentColor}
              onPress={() => handleTabChange('schedule')}
            />
            <NavItem
              label="Circuits"
              iconName="map"
              isActive={currentTab === 'circuits'}
              accentColor={accentColor}
              onPress={() => handleTabChange('circuits')}
            />
          </View>

          {/* FAB — settings / quick options */}
          <TouchableOpacity
            onPress={() => setQuickSettingsVisible(true)}
            activeOpacity={0.8}
            style={{
              width: 52,
              height: 52,
              borderRadius: 26,
              alignItems: 'center',
              justifyContent: 'center',
              marginLeft: 10,
              backgroundColor: accentColor,
              shadowColor: accentColor,
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.5,
              shadowRadius: 8,
              elevation: 10,
            }}
          >
            <Ionicons name="ellipsis-horizontal" size={22} color="#FFF" />
          </TouchableOpacity>
        </View>
      )}

      {/* ── Quick Settings Bottom Sheet ──────────────────────────────────── */}
      <Modal
        visible={quickSettingsVisible}
        transparent
        animationType="slide"
        statusBarTranslucent
        onRequestClose={() => setQuickSettingsVisible(false)}
      >
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => setQuickSettingsVisible(false)}
          style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' }}
        >
          <TouchableOpacity
            activeOpacity={1}
            style={{
              backgroundColor: '#141414',
              borderTopLeftRadius: 28,
              borderTopRightRadius: 28,
              paddingHorizontal: 20,
              paddingTop: 12,
              paddingBottom: 36,
              borderTopWidth: 1,
              borderTopColor: '#222',
              shadowColor: '#000',
              shadowOffset: { width: 0, height: -4 },
              shadowOpacity: 0.4,
              shadowRadius: 12,
              elevation: 20,
            }}
          >
            {/* Drag handle */}
            <View
              style={{
                alignSelf: 'center',
                width: 36,
                height: 4,
                borderRadius: 2,
                backgroundColor: '#333',
                marginBottom: 20,
              }}
            />

            {/* Header */}
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 20,
              }}
            >
              <Text
                style={{
                  color: '#E5E2E1',
                  fontSize: 16,
                  fontWeight: '900',
                  letterSpacing: 2,
                  fontFamily: 'ArchivoNarrow',
                }}
              >
                QUICK SETTINGS
              </Text>
              <TouchableOpacity onPress={() => setQuickSettingsVisible(false)}>
                <Ionicons name="close" size={22} color="#555" />
              </TouchableOpacity>
            </View>

            {/* Favourite chip */}
            {(favoriteDriver || favoriteTeam) && (
              <TouchableOpacity
                onPress={() => { setQuickSettingsVisible(false); handleOpenSettings(); }}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                  backgroundColor: accentColor + '18',
                  borderWidth: 1,
                  borderColor: accentColor + '40',
                  paddingHorizontal: 12,
                  paddingVertical: 7,
                  borderRadius: 20,
                  alignSelf: 'flex-start',
                  marginBottom: 16,
                }}
              >
                <Ionicons name="heart" size={12} color={accentColor} />
                <Text style={{ color: accentColor, fontSize: 11, fontWeight: '800', letterSpacing: 0.5 }}>
                  {[favoriteDriver, favoriteTeam].filter(Boolean).join(' · ')}
                </Text>
              </TouchableOpacity>
            )}

            {/* Toggles */}
            <View>
              <ToggleRow
                title="Leader Gap View"
                description="Show gap to P1 instead of car ahead"
                value={gapDisplayMode === 'LEADER'}
                onValueChange={(v) => setGapDisplayMode(v ? 'LEADER' : 'INTERVAL')}
              />
              <ToggleRow
                title="Flag Alerts & Haptics"
                description="Vibrate & notify on yellow / red / SC"
                value={alertOnFlags}
                onValueChange={setAlertOnFlags}
              />
              <ToggleRow
                title="Pit Lane Alerts"
                description="Notify when a driver enters pits"
                value={pitLaneAlerts}
                onValueChange={setPitLaneAlerts}
              />
              <ToggleRow
                title="Fahrenheit Temps"
                description="Show temps in °F on Circuit view"
                value={temperatureUnit === 'F'}
                onValueChange={(v) => setTemperatureUnit(v ? 'F' : 'C')}
              />
            </View>

            {/* Full settings link */}
            <TouchableOpacity
              onPress={() => { setQuickSettingsVisible(false); handleOpenSettings(); }}
              activeOpacity={0.8}
              style={{
                marginTop: 16,
                backgroundColor: '#1A1A1A',
                borderRadius: 14,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingHorizontal: 16,
                paddingVertical: 14,
                borderWidth: 1,
                borderColor: '#252525',
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <Ionicons name="settings-outline" size={18} color={accentColor} />
                <Text
                  style={{
                    color: '#E5E2E1',
                    fontSize: 13,
                    fontWeight: '700',
                    letterSpacing: 0.5,
                  }}
                >
                  Full Settings
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color="#333" />
            </TouchableOpacity>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

// ── Nav Item ─────────────────────────────────────────────────────────────────
const NavItem = ({
  label,
  iconName,
  isActive,
  accentColor,
  onPress,
}: {
  label: string;
  iconName: string;
  isActive: boolean;
  accentColor: string;
  onPress: () => void;
}) => (
  <TouchableOpacity
    onPress={onPress}
    activeOpacity={0.8}
    style={{
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      height: 44,
      borderRadius: 22,
      paddingHorizontal: isActive ? 14 : 10,
      backgroundColor: isActive ? accentColor + '22' : 'transparent',
    }}
  >
    <Ionicons
      name={isActive ? (iconName as any) : (`${iconName}-outline` as any)}
      size={20}
      color={isActive ? accentColor : '#555'}
    />
    {isActive && (
      <Text
        style={{
          color: accentColor,
          fontSize: 10,
          fontWeight: '800',
          marginLeft: 6,
          letterSpacing: 1,
          fontFamily: 'ArchivoNarrow',
        }}
      >
        {label.toUpperCase()}
      </Text>
    )}
  </TouchableOpacity>
);
