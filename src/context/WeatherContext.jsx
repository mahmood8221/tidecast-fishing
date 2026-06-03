import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { fetchAllConditions } from '../services/weatherAPI.js';
import { CURRENT_WEATHER, WEEKLY_WEATHER } from '../data/mockWeather.js';

const WeatherContext = createContext(null);

const CACHE_KEY = 'tidecast_wx_v2';
const CACHE_TTL = 20 * 60 * 1000; // 20 minutes

function getCached() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const { data, ts } = JSON.parse(raw);
    // Invalidate if stale or if the cached "today" date doesn't match actual today
    const today = new Date().toISOString().split('T')[0];
    if (Date.now() - ts > CACHE_TTL) return null;
    if (data.current?.date !== today) return null;
    return data;
  } catch {
    return null;
  }
}

function setCached(data) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ data, ts: Date.now() }));
  } catch {}
}

export function WeatherProvider({ children }) {
  const [currentWeather, setCurrentWeather] = useState(CURRENT_WEATHER);
  const [weeklyWeather,  setWeeklyWeather]  = useState(WEEKLY_WEATHER);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState(null);
  // 'loading' | 'live' | 'cache' | 'mock'
  const [source,   setSource]   = useState('loading');
  const [lastFetch, setLastFetch] = useState(null);

  const applyData = useCallback((data, src) => {
    setCurrentWeather(data.current);
    setWeeklyWeather(data.weekly);
    setSource(src);
    setLastFetch(new Date());
    setError(null);
  }, []);

  const load = useCallback(async (force = false) => {
    setLoading(true);

    if (!force) {
      const cached = getCached();
      if (cached) {
        applyData(cached, 'cache');
        setLoading(false);
        return;
      }
    }

    try {
      const data = await fetchAllConditions();
      setCached(data);
      applyData(data, 'live');
    } catch (err) {
      console.warn('[TideCast] Weather API failed, using mock data:', err.message);
      setError(err.message);
      setSource('mock');
      // Keep whatever data is currently shown (mock defaults on first load)
    } finally {
      setLoading(false);
    }
  }, [applyData]);

  useEffect(() => { load(); }, [load]);

  return (
    <WeatherContext.Provider value={{
      currentWeather,
      weeklyWeather,
      loading,
      error,
      source,
      lastFetch,
      refresh: () => load(true),
    }}>
      {children}
    </WeatherContext.Provider>
  );
}

export function useWeather() {
  const ctx = useContext(WeatherContext);
  if (!ctx) throw new Error('useWeather must be used inside <WeatherProvider>');
  return ctx;
}
