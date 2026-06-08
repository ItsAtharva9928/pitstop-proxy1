import React from 'react';
import { View, ScrollView, TouchableOpacity, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSettingsStore } from '../../store/settingsStore';

interface FavouriteViewProps {
  onBack: () => void;
}

const DRIVERS = [
  { code: 'VER', fullName: 'Max Verstappen',     team: 'Red Bull',     teamColor: '#3671C6', number: 1  },
  { code: 'NOR', fullName: 'Lando Norris',        team: 'McLaren',      teamColor: '#FF8000', number: 4  },
  { code: 'LEC', fullName: 'Charles Leclerc',     team: 'Ferrari',      teamColor: '#E80020', number: 16 },
  { code: 'PIA', fullName: 'Oscar Piastri',       team: 'McLaren',      teamColor: '#FF8000', number: 81 },
  { code: 'SAI', fullName: 'Carlos Sainz',        team: 'Williams',     teamColor: '#005AFF', number: 55 },
  { code: 'HAM', fullName: 'Lewis Hamilton',      team: 'Ferrari',      teamColor: '#E80020', number: 44 },
  { code: 'RUS', fullName: 'George Russell',      team: 'Mercedes',     teamColor: '#27F4D2', number: 63 },
  { code: 'ANT', fullName: 'Kimi Antonelli',      team: 'Mercedes',     teamColor: '#27F4D2', number: 12 },
  { code: 'PER', fullName: 'Sergio Perez',        team: 'Red Bull',     teamColor: '#3671C6', number: 11 },
  { code: 'ALO', fullName: 'Fernando Alonso',     team: 'Aston Martin', teamColor: '#229971', number: 14 },
  { code: 'STR', fullName: 'Lance Stroll',        team: 'Aston Martin', teamColor: '#229971', number: 18 },
  { code: 'TSU', fullName: 'Yuki Tsunoda',        team: 'Red Bull',     teamColor: '#3671C6', number: 22 },
  { code: 'GAS', fullName: 'Pierre Gasly',        team: 'Alpine',       teamColor: '#FF87BC', number: 10 },
  { code: 'OCO', fullName: 'Esteban Ocon',        team: 'Haas',         teamColor: '#B6BABD', number: 31 },
  { code: 'HUL', fullName: 'Nico Hulkenberg',     team: 'Sauber',       teamColor: '#52E252', number: 27 },
  { code: 'ALB', fullName: 'Alexander Albon',     team: 'Williams',     teamColor: '#64C4FF', number: 23 },
  { code: 'LIN', fullName: 'Jack Doohan',         team: 'Alpine',       teamColor: '#FF87BC', number: 41 },
  { code: 'LAW', fullName: 'Liam Lawson',         team: 'Racing Bulls', teamColor: '#6692FF', number: 30 },
  { code: 'HAD', fullName: 'Isack Hadjar',        team: 'Racing Bulls', teamColor: '#6692FF', number: 6  },
  { code: 'BEA', fullName: 'Oliver Bearman',      team: 'Haas',         teamColor: '#B6BABD', number: 87 },
];

const TEAMS = [
  { name: 'Red Bull',      color: '#3671C6' },
  { name: 'Ferrari',       color: '#E80020' },
  { name: 'McLaren',       color: '#FF8000' },
  { name: 'Mercedes',      color: '#27F4D2' },
  { name: 'Aston Martin',  color: '#229971' },
  { name: 'Alpine',        color: '#FF87BC' },
  { name: 'Williams',      color: '#64C4FF' },
  { name: 'Haas',          color: '#B6BABD' },
  { name: 'Sauber',        color: '#52E252' },
  { name: 'Racing Bulls',  color: '#6692FF' },
];

export const FavouriteView: React.FC<FavouriteViewProps> = ({ onBack }) => {
  const favoriteDriver    = useSettingsStore((s) => s.favoriteDriver);
  const favoriteTeam      = useSettingsStore((s) => s.favoriteTeam);
  const accentColor       = useSettingsStore((s) => s.accentColor);
  const setFavoriteDriver = useSettingsStore((s) => s.setFavoriteDriver);
  const setFavoriteTeam   = useSettingsStore((s) => s.setFavoriteTeam);

  const SectionLabel = ({ title }: { title: string }) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 }}>
      <View style={{ width: 3, height: 14, borderRadius: 2, backgroundColor: accentColor }} />
      <Text
        style={{
          color: accentColor,
          fontSize: 10,
          fontWeight: '800',
          letterSpacing: 2,
        }}
      >
        {title}
      </Text>
    </View>
  );

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: '#0A0A0A' }}
      contentContainerStyle={{ paddingBottom: 120 }}
    >
      {/* Status bar spacer */}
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
        <View>
          <Text
            style={{
              color: '#E5E2E1',
              fontSize: 20,
              fontWeight: '900',
              letterSpacing: 3,
            }}
          >
            FAVOURITES
          </Text>
          <Text style={{ color: '#444', fontSize: 11, marginTop: 2 }}>
            Driver & team highlight settings
          </Text>
        </View>
      </View>

      <View style={{ paddingHorizontal: 16, gap: 24 }}>

        {/* ── FAVOURITE DRIVER ───────────────────────────────── */}
        <View>
          <SectionLabel title="FAVOURITE DRIVER" />

          {/* Clear selection */}
          <TouchableOpacity
            onPress={() => setFavoriteDriver('')}
            activeOpacity={0.7}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
              paddingHorizontal: 16,
              paddingVertical: 12,
              borderRadius: 14,
              marginBottom: 8,
              borderWidth: 1,
              borderColor: favoriteDriver === '' ? accentColor : '#222',
              backgroundColor: favoriteDriver === '' ? accentColor + '18' : '#141414',
            }}
          >
            <Ionicons
              name="close-circle-outline"
              size={18}
              color={favoriteDriver === '' ? accentColor : '#555'}
            />
            <Text
              style={{
                color: favoriteDriver === '' ? accentColor : '#666',
                fontSize: 12,
                fontWeight: '800',
                letterSpacing: 1,
              }}
            >
              NO FAVOURITE
            </Text>
          </TouchableOpacity>

          {/* Driver list */}
          <View style={{ gap: 6 }}>
            {DRIVERS.map((d) => {
              const isActive = favoriteDriver === d.code;
              return (
                <TouchableOpacity
                  key={d.code}
                  onPress={() => setFavoriteDriver(isActive ? '' : d.code)}
                  activeOpacity={0.7}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    borderRadius: 14,
                    borderWidth: isActive ? 2 : 1,
                    borderColor: isActive ? d.teamColor : '#1E1E1E',
                    backgroundColor: isActive ? d.teamColor + '12' : '#111',
                    overflow: 'hidden',
                  }}
                >
                  {/* Team colour stripe */}
                  <View style={{ width: 5, backgroundColor: d.teamColor, alignSelf: 'stretch' }} />

                  {/* Number badge */}
                  <View
                    style={{
                      width: 48,
                      height: 48,
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: d.teamColor + '22',
                    }}
                  >
                    <Text style={{ color: d.teamColor, fontWeight: '900', fontSize: 14 }}>
                      {d.number}
                    </Text>
                  </View>

                  {/* Name + Team */}
                  <View style={{ flex: 1, paddingHorizontal: 12, paddingVertical: 10 }}>
                    <Text
                      style={{
                        color: isActive ? '#E5E2E1' : '#C0C0C0',
                        fontSize: 14,
                        fontWeight: '800',
                        letterSpacing: 1,
                      }}
                    >
                      {d.code}
                    </Text>
                    <Text style={{ color: '#666', fontSize: 11, marginTop: 2 }}>{d.fullName}</Text>
                    <Text style={{ color: d.teamColor, fontSize: 10, marginTop: 1 }}>{d.team}</Text>
                  </View>

                  {/* Checkmark */}
                  {isActive && (
                    <View style={{ paddingRight: 14 }}>
                      <Ionicons name="checkmark-circle" size={22} color={d.teamColor} />
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* ── FAVOURITE TEAM ─────────────────────────────────── */}
        <View style={{ marginTop: 8 }}>
          <SectionLabel title="FAVOURITE TEAM" />

          {/* Clear selection */}
          <TouchableOpacity
            onPress={() => setFavoriteTeam('')}
            activeOpacity={0.7}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
              paddingHorizontal: 16,
              paddingVertical: 12,
              borderRadius: 14,
              marginBottom: 8,
              borderWidth: 1,
              borderColor: favoriteTeam === '' ? accentColor : '#222',
              backgroundColor: favoriteTeam === '' ? accentColor + '18' : '#141414',
            }}
          >
            <Ionicons
              name="close-circle-outline"
              size={18}
              color={favoriteTeam === '' ? accentColor : '#555'}
            />
            <Text
              style={{
                color: favoriteTeam === '' ? accentColor : '#666',
                fontSize: 12,
                fontWeight: '800',
                letterSpacing: 1,
              }}
            >
              NO FAVOURITE
            </Text>
          </TouchableOpacity>

          {/* Team grid */}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {TEAMS.map((t) => {
              const isActive = favoriteTeam === t.name;
              return (
                <TouchableOpacity
                  key={t.name}
                  onPress={() => setFavoriteTeam(isActive ? '' : t.name)}
                  activeOpacity={0.75}
                  style={{
                    width: '47%',
                    borderRadius: 14,
                    borderWidth: isActive ? 2 : 1,
                    borderColor: isActive ? t.color : '#1E1E1E',
                    backgroundColor: isActive ? t.color + '1A' : '#111',
                    padding: 12,
                    position: 'relative',
                  }}
                >
                  {/* Color bar */}
                  <View
                    style={{
                      height: 3,
                      backgroundColor: t.color,
                      borderRadius: 2,
                      marginBottom: 8,
                    }}
                  />
                  <Text
                    style={{
                      color: isActive ? t.color : '#666',
                      fontWeight: '800',
                      fontSize: 11,
                      letterSpacing: 0.5,
                    }}
                    numberOfLines={1}
                  >
                    {t.name.toUpperCase()}
                  </Text>
                  {isActive && (
                    <View style={{ position: 'absolute', top: 8, right: 8 }}>
                      <Ionicons name="checkmark-circle" size={16} color={t.color} />
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

      </View>
    </ScrollView>
  );
};
