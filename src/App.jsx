import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { WeatherProvider } from './context/WeatherContext.jsx';
import { TidesProvider } from './context/TidesContext.jsx';
import { useApplyRTL } from './i18n/useLang.js';
import Layout from './components/layout/Layout.jsx';
import Dashboard from './pages/Dashboard.jsx';
import TideForecast from './pages/TideForecast.jsx';
import BestFishingTimes from './pages/BestFishingTimes.jsx';
import FishingMethods from './pages/FishingMethods.jsx';
import FishSpeciesGuide from './pages/FishSpeciesGuide.jsx';
import FishingLog from './pages/FishingLog.jsx';
import SavedSpots from './pages/SavedSpots.jsx';
import Settings from './pages/Settings.jsx';
import MarineGPS from './pages/MarineGPS.jsx';
import WeatherForecast from './pages/WeatherForecast.jsx';
import SolunarCalendar from './pages/SolunarCalendar.jsx';

function RTLSync() {
  useApplyRTL();
  return null;
}

export default function App() {
  return (
    <WeatherProvider>
      <TidesProvider>
        <BrowserRouter>
          <RTLSync />
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<Dashboard />} />
              <Route path="tide" element={<TideForecast />} />
              <Route path="fishing-times" element={<BestFishingTimes />} />
              <Route path="methods" element={<FishingMethods />} />
              <Route path="species" element={<FishSpeciesGuide />} />
              <Route path="log" element={<FishingLog />} />
              <Route path="spots" element={<SavedSpots />} />
              <Route path="marine-gps" element={<MarineGPS />} />
              <Route path="weather" element={<WeatherForecast />} />
              <Route path="solunar" element={<SolunarCalendar />} />
              <Route path="settings" element={<Settings />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </TidesProvider>
    </WeatherProvider>
  );
}
