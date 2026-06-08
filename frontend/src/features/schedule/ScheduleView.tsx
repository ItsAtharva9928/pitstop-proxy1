import React, { useEffect, useState } from 'react';
import { View, ScrollView, ActivityIndicator, Text } from 'react-native';
import { useSettingsStore } from '../../store/settingsStore';
import { JOLPICA_BASE, getCurrentSeason } from '../../config/api';

interface SessionItem {
  name: string;
  date: string;
  time?: string;
}

interface RaceWeekend {
  season: string;
  round: string;
  raceName: string;
  date: string;
  time?: string;
  Circuit: {
    circuitName: string;
    Location: { locality: string; country: string };
  };
  FirstPractice?: { date: string; time: string };
  SecondPractice?: { date: string; time: string };
  ThirdPractice?: { date: string; time: string };
  Qualifying?: { date: string; time: string };
  Sprint?: { date: string; time: string };
  SprintQualifying?: { date: string; time: string };
}

const formatDateTime = (date: string, time?: string): string => {
  if (!date) return 'TBD';
  try {
    const dt = new Date(time ? `${date}T${time}` : date);
    return dt.toLocaleString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZoneName: 'short',
    });
  } catch {
    return date;
  }
};

const isCompleted = (date: string, time?: string): boolean => {
  try {
    const dt = new Date(time ? `${date}T${time}` : `${date}T23:59:59Z`);
    return dt < new Date();
  } catch {
    return false;
  }
};

const isLiveNow = (date: string, time?: string): boolean => {
  try {
    const start = new Date(time ? `${date}T${time}` : `${date}T00:00:00Z`);
    const end = new Date(start.getTime() + 2 * 60 * 60 * 1000); // +2 hours window
    const now = new Date();
    return now >= start && now <= end;
  } catch {
    return false;
  }
};

export const ScheduleView: React.FC = () => {
  const accentColor = useSettingsStore((s) => s.accentColor);
  const [races, setRaces] = useState<RaceWeekend[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const season = getCurrentSeason();

  useEffect(() => {
    const loadSchedule = async () => {
      setLoading(true);
      setError(false);
      try {
        const res = await fetch(`${JOLPICA_BASE}/${season}.json`);
        if (!res.ok) throw new Error('Failed to fetch schedule');
        const data = await res.json();
        const raceList: RaceWeekend[] = data.MRData?.RaceTable?.Races ?? [];
        setRaces(raceList);
      } catch (e) {
        console.error('[ScheduleView]', e);
        setError(true);
      } finally {
        setLoading(false);
      }
    };
    loadSchedule();
  }, [season]);

  const now = new Date();
  const upcomingIdx = races.findIndex((r) => new Date(`${r.date}T23:59:59Z`) >= now);
  const nextRace = upcomingIdx >= 0 ? races[upcomingIdx] : null;

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: '#0A0A0A', justifyContent: 'center', alignItems: 'center' }}>
        <View style={{ height: 48 }} />
        <ActivityIndicator size="large" color={accentColor} />
        <Text style={{ color: '#444', fontSize: 12, marginTop: 12 }}>
          Loading {season} race calendar...
        </Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={{ flex: 1, backgroundColor: '#0A0A0A', justifyContent: 'center', alignItems: 'center', padding: 32 }}>
        <Text style={{ fontSize: 36, marginBottom: 16 }}>📅</Text>
        <Text style={{ color: '#555', fontSize: 13, textAlign: 'center' }}>
          Couldn't load the {season} race calendar.{'\n'}Check your connection.
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: '#0A0A0A' }}
      contentContainerStyle={{ paddingBottom: 120 }}
    >
      <View style={{ height: 48 }} />

      {/* Header */}
      <View
        style={{
          paddingHorizontal: 16,
          paddingVertical: 12,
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
          RACE CALENDAR
        </Text>
        <Text style={{ color: '#444', fontSize: 11, marginTop: 2, letterSpacing: 1 }}>
          {season} FORMULA ONE WORLD CHAMPIONSHIP
        </Text>
      </View>

      {/* Next Race Hero */}
      {nextRace && (
        <View
          style={{
            margin: 16,
            backgroundColor: '#141414',
            borderRadius: 20,
            borderWidth: 1,
            borderColor: '#222',
            overflow: 'hidden',
          }}
        >
          <View style={{ height: 3, backgroundColor: accentColor }} />
          <View style={{ padding: 16 }}>
            <Text style={{ color: accentColor, fontSize: 10, fontWeight: '800', letterSpacing: 2, marginBottom: 4 }}>
              NEXT RACE · ROUND {nextRace.round}
            </Text>
            <Text
              style={{
                color: '#E5E2E1',
                fontSize: 22,
                fontWeight: '900',
                fontFamily: 'ArchivoNarrow',
                letterSpacing: 1,
              }}
            >
              {nextRace.raceName.replace(' Grand Prix', '').toUpperCase()} GP
            </Text>
            <Text style={{ color: '#666', fontSize: 12, marginTop: 2 }}>
              {nextRace.Circuit.Location.locality}, {nextRace.Circuit.Location.country}
            </Text>
            <Text
              style={{
                color: '#999',
                fontSize: 12,
                marginTop: 8,
                fontFamily: 'JetBrainsMono',
              }}
            >
              {formatDateTime(nextRace.date, nextRace.time)}
            </Text>
          </View>
        </View>
      )}

      {/* Full race list */}
      <View style={{ paddingHorizontal: 16 }}>
        {races.map((race, idx) => {
          const done = isCompleted(race.date, race.time);
          const live = isLiveNow(race.date, race.time);
          const isNext = idx === upcomingIdx;

          return (
            <View
              key={race.round}
              style={{
                flexDirection: 'row',
                alignItems: 'flex-start',
                marginBottom: 0,
              }}
            >
              {/* Timeline column */}
              <View style={{ width: 40, alignItems: 'center' }}>
                {/* Circle */}
                <View
                  style={{
                    width: live ? 16 : isNext ? 14 : 10,
                    height: live ? 16 : isNext ? 14 : 10,
                    borderRadius: 8,
                    backgroundColor: live
                      ? accentColor
                      : isNext
                      ? accentColor + '80'
                      : done
                      ? '#2A2A2A'
                      : '#1E1E1E',
                    borderWidth: isNext && !live ? 2 : 0,
                    borderColor: accentColor,
                    marginTop: 16,
                    zIndex: 2,
                  }}
                />
                {/* Vertical line */}
                {idx < races.length - 1 && (
                  <View
                    style={{
                      width: 2,
                      flex: 1,
                      backgroundColor: done ? '#1E1E1E' : '#1A1A1A',
                      minHeight: 40,
                    }}
                  />
                )}
              </View>

              {/* Race card */}
              <View
                style={{
                  flex: 1,
                  marginLeft: 12,
                  marginBottom: 8,
                  backgroundColor: isNext || live ? '#141414' : 'transparent',
                  borderRadius: 14,
                  borderWidth: isNext || live ? 1 : 0,
                  borderColor: live ? accentColor + '60' : isNext ? '#222' : 'transparent',
                  padding: isNext || live ? 12 : 8,
                  paddingLeft: isNext || live ? 12 : 0,
                  opacity: done ? 0.5 : 1,
                }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 2 }}>
                  <Text
                    style={{
                      color: live ? accentColor : isNext ? '#E5E2E1' : done ? '#444' : '#888',
                      fontSize: 14,
                      fontWeight: '800',
                      fontFamily: 'ArchivoNarrow',
                      letterSpacing: 0.5,
                    }}
                  >
                    {race.raceName.replace(' Grand Prix', '')} GP
                  </Text>
                  {live && (
                    <View
                      style={{
                        backgroundColor: accentColor + '22',
                        borderRadius: 8,
                        paddingHorizontal: 6,
                        paddingVertical: 2,
                        borderWidth: 1,
                        borderColor: accentColor + '60',
                      }}
                    >
                      <Text style={{ color: accentColor, fontSize: 8, fontWeight: '900', letterSpacing: 1 }}>
                        LIVE
                      </Text>
                    </View>
                  )}
                  {done && !live && (
                    <Text style={{ color: '#333', fontSize: 9, letterSpacing: 1 }}>COMPLETED</Text>
                  )}
                </View>
                <Text style={{ color: '#444', fontSize: 10, letterSpacing: 0.5 }}>
                  R{race.round} · {race.Circuit.Location.country}
                </Text>
                <Text
                  style={{
                    color: '#333',
                    fontSize: 11,
                    marginTop: 4,
                    fontFamily: 'JetBrainsMono',
                  }}
                >
                  {formatDateTime(race.date, race.time)}
                </Text>
              </View>
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
};
