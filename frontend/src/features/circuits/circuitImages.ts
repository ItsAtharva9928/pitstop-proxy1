export const getCircuitImage = (circuitId: string): string => {
  const base = "https://media.formula1.com/image/upload/f_auto/q_auto/v1677244985/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/";
  
  const map: Record<string, string> = {
    'bahrain': 'Bahrain_Circuit.png',
    'jeddah': 'Saudi_Arabia_Circuit.png',
    'albert_park': 'Australia_Circuit.png',
    'suzuka': 'Japan_Circuit.png',
    'shanghai': 'China_Circuit.png',
    'miami': 'Miami_Circuit.png',
    'imola': 'Emilia_Romagna_Circuit.png',
    'monaco': 'Monaco_Circuit.png',
    'villeneuve': 'Canada_Circuit.png',
    'catalunya': 'Spain_Circuit.png',
    'red_bull_ring': 'Austria_Circuit.png',
    'silverstone': 'Great_Britain_Circuit.png',
    'hungaroring': 'Hungary_Circuit.png',
    'spa': 'Belgium_Circuit.png',
    'zandvoort': 'Netherlands_Circuit.png',
    'monza': 'Italy_Circuit.png',
    'baku': 'Azerbaijan_Circuit.png',
    'marina_bay': 'Singapore_Circuit.png',
    'americas': 'USA_Circuit.png',
    'rodriguez': 'Mexico_Circuit.png',
    'interlagos': 'Brazil_Circuit.png',
    'las_vegas': 'Las_Vegas_Circuit.png',
    'losail': 'Qatar_Circuit.png',
    'yas_marina': 'Abu_Dhabi_Circuit.png',
  };

  const filename = map[circuitId] || 'Bahrain_Circuit.png'; // fallback
  return base + filename;
};
