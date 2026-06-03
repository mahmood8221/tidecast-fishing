import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { fetchTideData } from '../services/tidesAPI.js';
import { useAppStore } from '../store/appStore.js';

const TidesContext = createContext(null);

const CACHE_PREFIX = 'tidecast_tides_';

function getTodayKey() {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Bahrain' });
}

function readCache(dateKey) {
  try {
    const raw = localStorage.getItem(CACHE_PREFIX + dateKey);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function writeCache(dateKey, data) {
  try {
    localStorage.setItem(CACHE_PREFIX + dateKey, JSON.stringify(data));
  } catch {}
}

export function TidesProvider({ children }) {
  const { settings } = useAppStore();
  const apiKey = settings.tidesApiKey ?? '';

  const [weeklyTides, setWeeklyTides] = useState(null);
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState(null);
  const [source, setSource]           = useState('math');

  const load = useCallback(async (forceRefresh = false) => {
    setLoading(true);
    setError(null);

    const todayKey = getTodayKey();

    if (!forceRefresh && apiKey?.trim()) {
      const cached = readCache(todayKey);
      if (cached) {
        setWeeklyTides(cached.tides);
        setSource('cache');
        setLoading(false);
        return;
      }
    }

    try {
      const result = await fetchTideData(apiKey);
      setWeeklyTides(result.tides);
      setSource(result.source);
      if (result.source === 'live') {
        writeCache(todayKey, result);
      }
    } catch (err) {
      setError(err.message);
      const cached = readCache(todayKey);
      if (cached) {
        setWeeklyTides(cached.tides);
        setSource('cache');
      } else {
        const fallback = await fetchTideData('');
        setWeeklyTides(fallback.tides);
        setSource('math');
      }
    } finally {
      setLoading(false);
    }
  }, [apiKey]);

  useEffect(() => { load(); }, [load]);

  const todayTide = weeklyTides?.[0] ?? null;

  return (
    <TidesContext.Provider value={{ weeklyTides, todayTide, loading, error, source, refresh: () => load(true) }}>
      {children}
    </TidesContext.Provider>
  );
}

export function useTides() {
  const ctx = useContext(TidesContext);
  if (!ctx) throw new Error('useTides must be used inside TidesProvider');
  return ctx;
}
