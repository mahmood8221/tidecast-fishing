import { useState, useEffect, useRef } from 'react';

export function useGeolocation() {
  const [state, setState] = useState({
    lat: null, lon: null,
    accuracy: null, speed: null, heading: null, altitude: null,
    loading: true, error: null,
  });
  const watchId = useRef(null);

  useEffect(() => {
    if (!navigator.geolocation) {
      setState(s => ({ ...s, loading: false, error: 'Geolocation not supported by this browser.' }));
      return;
    }

    const opts = { enableHighAccuracy: true, timeout: 15000, maximumAge: 5000 };

    watchId.current = navigator.geolocation.watchPosition(
      (pos) => {
        setState({
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
          speed: pos.coords.speed,
          heading: pos.coords.heading,
          altitude: pos.coords.altitude,
          loading: false,
          error: null,
        });
      },
      (err) => {
        const messages = {
          1: 'Location access denied. Please enable it in your browser settings.',
          2: 'GPS position unavailable. Try moving to an open area.',
          3: 'GPS request timed out. Retrying...',
        };
        setState(s => ({ ...s, loading: false, error: messages[err.code] ?? err.message }));
      },
      opts,
    );

    return () => {
      if (watchId.current !== null) {
        navigator.geolocation.clearWatch(watchId.current);
      }
    };
  }, []);

  return state;
}
