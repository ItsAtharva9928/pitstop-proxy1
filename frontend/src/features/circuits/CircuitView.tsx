import React, { useEffect } from 'react';
import { View, ScrollView, ActivityIndicator, Image, Text } from 'react-native';
import { useCircuitStore } from '../../store/circuitStore';
import { useRaceStore } from '../../store/raceStore';
import { useSettingsStore } from '../../store/settingsStore';
import { getCircuitDetails } from './circuitDetails';
import { getCircuitImage } from './circuitImages';

export const CircuitView: React.FC = () => {
  const { currentRace, isLoading, fetchCurrentRace } = useCircuitStore();
  const weatherData = useRaceStore(state => state.weatherData);
  const temperatureUnit = useSettingsStore((state) => state.temperatureUnit);
  const accentColor = useSettingsStore((state) => state.accentColor);

  useEffect(() => {
    fetchCurrentRace();
  }, [fetchCurrentRace]);

  if (isLoading || !currentRace) {
    return (
      <View style={{ flex: 1, backgroundColor: '#0A0A0A', alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color={accentColor} />
      </View>
    );
  }

  const circuitFacts = getCircuitDetails(currentRace.Circuit.circuitId);
  const imageUrl = getCircuitImage(currentRace.Circuit.circuitId);

  const formatTemp = (tempC: string | undefined) => {
    if (!tempC) return '--';
    if (temperatureUnit === 'F') {
      const c = parseFloat(tempC);
      if (isNaN(c)) return `${tempC}°C`;
      const f = Math.round((c * 9) / 5 + 32);
      return `${f}°F`;
    }
    return `${tempC}°C`;
  };

  const trackTemp = formatTemp(weatherData?.TrackTemp);
  const airTemp = formatTemp(weatherData?.AirTemp);
  const rainProb = weatherData?.Rainfall ? `${weatherData.Rainfall}%` : '--';
  const rainProbNum = parseInt(weatherData?.Rainfall || '0', 10);
  const humidity = weatherData?.Humidity ? `${weatherData.Humidity}%` : '--';

  const DataRow = ({ label, value }: { label: string; value: string }) => (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
      <Text style={{ color: '#8A968A', fontSize: 13, fontWeight: '700', letterSpacing: 1 }}>{label.toUpperCase()}</Text>
      <Text style={{ color: '#E5E2E1', fontSize: 16, fontWeight: '800' }}>{value}</Text>
    </View>
  );

  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#0A0A0A' }} contentContainerStyle={{ paddingBottom: 110 }}>
      {/* Hero Section */}
      <View style={{ backgroundColor: '#111', paddingBottom: 24, borderBottomWidth: 1, borderBottomColor: '#1A1A1A' }}>
        <Image 
          source={{ uri: imageUrl }} 
          style={{ width: '100%', height: 220, opacity: 0.9, marginTop: 40 }} 
          resizeMode="contain" 
        />
        
        <View style={{ paddingHorizontal: 16, marginTop: 16 }}>
          <Text style={{ color: accentColor, fontSize: 12, fontWeight: '800', letterSpacing: 2, marginBottom: 4 }}>
            ROUND {currentRace.round}
          </Text>
          <Text style={{ color: '#E5E2E1', fontSize: 28, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1 }}>
            {currentRace.Circuit.circuitName}
          </Text>
          <Text style={{ color: '#8A968A', fontSize: 14, fontWeight: '600', marginTop: 2 }}>
            {currentRace.Circuit.Location.locality}, {currentRace.Circuit.Location.country}
          </Text>
          
          <View style={{ 
            backgroundColor: '#1A1A1A', 
            borderWidth: 1, 
            borderColor: '#2D332D', 
            borderRadius: 8, 
            paddingHorizontal: 10, 
            paddingVertical: 6, 
            marginTop: 16, 
            alignSelf: 'flex-start', 
            flexDirection: 'row', 
            alignItems: 'center', 
            gap: 8 
          }}>
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: accentColor }} />
            <Text style={{ color: '#E5E2E1', fontSize: 12, fontWeight: '700', letterSpacing: 0.5 }}>
              {circuitFacts.drsZones} DRS Zone{circuitFacts.drsZones !== 1 ? 's' : ''} Active
            </Text>
          </View>
        </View>
      </View>

      {/* Grid Layout */}
      <View style={{ padding: 16, gap: 16 }}>
        {/* Top Row Data */}
        <View style={{ flexDirection: 'row', gap: 16 }}>
          <View style={{ flex: 1, backgroundColor: '#111', borderWidth: 1, borderColor: '#1A1A1A', padding: 16, borderRadius: 12, justifyContent: 'space-between', height: 100 }}>
            <Text style={{ color: '#8A968A', fontSize: 10, fontWeight: '800', letterSpacing: 1 }}>CIRCUIT LENGTH</Text>
            <Text style={{ color: '#E5E2E1', fontSize: 22, fontWeight: '900' }}>{circuitFacts.length}</Text>
          </View>
          <View style={{ flex: 1, backgroundColor: '#111', borderWidth: 1, borderColor: '#1A1A1A', padding: 16, borderRadius: 12, justifyContent: 'space-between', height: 100 }}>
            <Text style={{ color: '#8A968A', fontSize: 10, fontWeight: '800', letterSpacing: 1 }}>NUMBER OF LAPS</Text>
            <Text style={{ color: '#E5E2E1', fontSize: 22, fontWeight: '900' }}>{circuitFacts.laps}</Text>
          </View>
        </View>

        {/* Lap Record */}
        <View style={{ backgroundColor: '#111', borderWidth: 1, borderColor: '#1A1A1A', padding: 16, borderRadius: 12, borderLeftWidth: 3, borderLeftColor: accentColor }}>
          <Text style={{ color: '#8A968A', fontSize: 10, fontWeight: '800', letterSpacing: 1, marginBottom: 8 }}>LAP RECORD</Text>
          <Text style={{ color: '#E5E2E1', fontSize: 26, fontWeight: '900' }}>{circuitFacts.lapRecord.time}</Text>
          <Text style={{ color: '#8A968A', fontSize: 13, fontWeight: '600', marginTop: 4 }}>
            {circuitFacts.lapRecord.driver} ({circuitFacts.lapRecord.year})
          </Text>
        </View>

        {/* Live Conditions */}
        <View style={{ backgroundColor: '#111', borderWidth: 1, borderColor: '#1A1A1A', borderRadius: 12, padding: 16, marginTop: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 20, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: '#1A1A1A' }}>
            <View style={{ width: 4, height: 16, borderRadius: 2, backgroundColor: accentColor }} />
            <Text style={{ color: '#E5E2E1', fontSize: 16, fontWeight: '800', letterSpacing: 1 }}>LIVE CONDITIONS</Text>
          </View>
          
          <DataRow label="Track Temp" value={trackTemp} />
          <DataRow label="Air Temp" value={airTemp} />
          <DataRow label="Humidity" value={humidity} />
          <DataRow label="Rain Prob." value={rainProb} />
          
          <View style={{ width: '100%', backgroundColor: '#1A1A1A', borderRadius: 4, height: 6, marginTop: 8, overflow: 'hidden' }}>
             <View style={{ backgroundColor: '#4285F4', height: '100%', borderRadius: 4, width: `${Math.min(rainProbNum, 100)}%` }} />
          </View>
        </View>
      </View>
    </ScrollView>
  );
};
