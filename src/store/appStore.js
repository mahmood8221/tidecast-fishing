import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const DEFAULT_SETTINGS = {
  windUnit: 'kmh',
  tempUnit: 'celsius',
  tideUnit: 'meters',
  beginnerMode: false,
  notificationsEnabled: false,
  language: 'en',
  tidesApiKey: '',
};

const DEFAULT_LOCATION = {
  name: 'Manama, Bahrain',
  lat: 26.2235,
  lon: 50.5876,
  notes: 'Capital of Bahrain. Good shore fishing along the corniche and near the causeway.',
};

const DEFAULT_SPOTS = [
  {
    id: 'spot-1',
    name: 'King Fahd Causeway Shore',
    location: 'King Fahd Causeway, Bahrain',
    lat: 26.1697,
    lon: 50.4558,
    notes: 'Excellent shore fishing along the causeway rocks. Hamour, shaari, and safi common here. Park at the Saudi checkpoint side and walk the rocks.',
    method: 'Shore Fishing',
    bestTide: 'High tide, incoming — 2 hrs before high',
    bait: 'Shrimp, squid, crab',
    safety: 'Rocks are sharp and slippery when wet. Wear grip shoes. No fishing in restricted causeway zones — check signs.',
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'spot-2',
    name: 'Al Dur Beach',
    location: 'Al Dur, Southern Bahrain',
    lat: 25.9074,
    lon: 50.5691,
    notes: 'Open sandy beach with access to shallow flats. Great for surf casting. Zubaidi and safi active during incoming tide. Very popular with local anglers.',
    method: 'Surf Casting',
    bestTide: 'Incoming tide — prime window',
    bait: 'Whole squid, sardines, shrimp',
    safety: 'Shallow gradual slope — safe wading. Watch for jellyfish in summer. Very exposed to Shamal wind.',
    createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'spot-3',
    name: 'Al Muharraq Corniche Pier',
    location: 'Al Muharraq, Bahrain',
    lat: 26.2673,
    lon: 50.6252,
    notes: 'Public pier on the Al Muharraq waterfront. Ideal for beginners and evening fishing. Snapper and safi common. Night fishing under the lights is productive.',
    method: 'Pier Fishing',
    bestTide: 'Any — night fishing best',
    bait: 'Shrimp, bread, squid strips',
    safety: 'Family-friendly area. Watch fishing lines around pedestrians in busy evening hours.',
    createdAt: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

const DEFAULT_LOGS = [
  {
    id: 'log-1',
    date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    time: '05:30',
    location: 'King Fahd Causeway Shore',
    fishCaught: 'Safi (Rabbitfish)',
    count: 5,
    weight: '2.1 kg total',
    bait: 'Fresh shrimp',
    method: 'Shore Fishing',
    tideCondition: 'Incoming tide',
    weather: 'Clear, light Shamal',
    windSpeed: '14 km/h',
    notes: 'Good session right at sunrise. Safi were stacked near the rocks on the incoming tide. Used size 6 hooks with whole fresh shrimp. Released 2 small ones.',
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'log-2',
    date: new Date(Date.now() - 11 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    time: '05:15',
    location: 'Al Dur Beach',
    fishCaught: 'Hamour',
    count: 1,
    weight: '4.2 kg',
    bait: 'Whole squid',
    method: 'Bottom Fishing',
    tideCondition: 'High tide',
    weather: 'Partly cloudy, calm',
    windSpeed: '7 km/h',
    notes: 'One solid hamour on whole squid fished on the bottom in about 8m of water off the beach. Took nearly an hour. Perfect conditions — full moon, calm seas.',
    createdAt: new Date(Date.now() - 11 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

export const useAppStore = create(
  persist(
    (set, get) => ({
      settings: DEFAULT_SETTINGS,
      location: DEFAULT_LOCATION,
      savedSpots: DEFAULT_SPOTS,
      fishingLogs: DEFAULT_LOGS,
      selectedDate: null,

      updateSettings: (updates) =>
        set(state => ({ settings: { ...state.settings, ...updates } })),

      updateLocation: (location) => set({ location }),

      addSpot: (spot) =>
        set(state => ({
          savedSpots: [
            { ...spot, id: `spot-${Date.now()}`, createdAt: new Date().toISOString() },
            ...state.savedSpots,
          ],
        })),

      updateSpot: (id, updates) =>
        set(state => ({
          savedSpots: state.savedSpots.map(s => s.id === id ? { ...s, ...updates } : s),
        })),

      deleteSpot: (id) =>
        set(state => ({ savedSpots: state.savedSpots.filter(s => s.id !== id) })),

      addLog: (log) =>
        set(state => ({
          fishingLogs: [
            { ...log, id: `log-${Date.now()}`, createdAt: new Date().toISOString() },
            ...state.fishingLogs,
          ],
        })),

      updateLog: (id, updates) =>
        set(state => ({
          fishingLogs: state.fishingLogs.map(l => l.id === id ? { ...l, ...updates } : l),
        })),

      deleteLog: (id) =>
        set(state => ({ fishingLogs: state.fishingLogs.filter(l => l.id !== id) })),

      setSelectedDate: (date) => set({ selectedDate: date }),
    }),
    {
      name: 'tidecast-storage',
      partialize: (state) => ({
        settings: state.settings,
        location: state.location,
        savedSpots: state.savedSpots,
        fishingLogs: state.fishingLogs,
      }),
    }
  )
);
