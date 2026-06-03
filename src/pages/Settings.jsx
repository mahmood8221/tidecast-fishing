import { useState } from 'react';
import { Settings2, Wind, Thermometer, Waves, BookOpen, Bell, Key, Check, AlertCircle, Anchor, Globe, Eye, EyeOff } from 'lucide-react';
import { useAppStore } from '../store/appStore.js';
import { getGearChecklist } from '../services/recommendationEngine.js';
import { useLang } from '../i18n/useLang.js';

function Toggle({ checked, onChange }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={`relative w-11 h-6 rounded-full transition-all duration-200 flex-shrink-0 ${
        checked ? 'bg-cyan-500' : 'bg-slate-700'
      }`}
    >
      <div className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform duration-200 ${
        checked ? 'translate-x-5' : 'translate-x-0'
      }`} />
    </button>
  );
}

function SettingRow({ label, sub, children }) {
  return (
    <div className="flex items-center justify-between px-4 py-3.5">
      <div className="flex-1 min-w-0 me-4">
        <p className="text-white text-sm font-medium">{label}</p>
        {sub && <p className="text-slate-500 text-xs mt-0.5">{sub}</p>}
      </div>
      <div className="flex-shrink-0">{children}</div>
    </div>
  );
}

function SegmentedControl({ options, value, onChange }) {
  return (
    <div className="flex bg-white/8 rounded-lg p-0.5">
      {options.map(opt => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-all ${
            value === opt.value
              ? 'bg-cyan-500 text-white shadow-sm'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

function SectionHeader({ title, icon: Icon }) {
  return (
    <div className="flex items-center gap-2 px-4 pt-4 pb-2">
      <Icon size={14} className="text-cyan-400" />
      <p className="text-cyan-400 text-xs font-semibold uppercase tracking-wider">{title}</p>
    </div>
  );
}

function ApiKeyInput({ value, onChange, placeholder }) {
  const [show, setShow] = useState(false);
  const [draft, setDraft] = useState(value);
  const [saved, setSaved] = useState(false);

  function handleSave() {
    onChange(draft.trim());
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  function handleClear() {
    setDraft('');
    onChange('');
  }

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <input
            type={show ? 'text' : 'password'}
            value={draft}
            onChange={e => setDraft(e.target.value)}
            placeholder={placeholder}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-white text-sm placeholder-slate-600 focus:outline-none focus:border-cyan-500/50 pr-10"
          />
          <button
            onClick={() => setShow(v => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
          >
            {show ? <EyeOff size={14} /> : <Eye size={14} />}
          </button>
        </div>
        <button
          onClick={handleSave}
          disabled={draft === value}
          className={`px-3 py-2 rounded-xl text-xs font-medium transition-all ${
            saved
              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
              : draft === value
              ? 'bg-white/5 text-slate-600 border border-white/8 cursor-not-allowed'
              : 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 hover:bg-cyan-500/30'
          }`}
        >
          {saved ? '✓' : 'Save'}
        </button>
        {value && (
          <button
            onClick={handleClear}
            className="px-3 py-2 rounded-xl text-xs font-medium bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 transition-all"
          >
            Clear
          </button>
        )}
      </div>
      {value && (
        <p className="text-emerald-500 text-xs flex items-center gap-1">
          <Check size={11} /> API key saved — live tide data active
        </p>
      )}
    </div>
  );
}

function GearChecklistSection({ t }) {
  const [checked, setChecked] = useState({});
  const items = getGearChecklist();
  const categories = [...new Set(items.map(i => i.category))];
  const total = items.length;
  const done = Object.values(checked).filter(Boolean).length;

  return (
    <div>
      <div className="flex items-center justify-between mb-2.5">
        <p className="label">{t.settings?.gearChecklist ?? 'Full Gear Checklist'}</p>
        <span className="text-cyan-400 text-xs">{done}/{total}</span>
      </div>
      <div className="glass rounded-2xl overflow-hidden divide-y divide-white/5">
        {categories.map(cat => (
          <div key={cat}>
            <p className="text-slate-600 text-[10px] font-semibold uppercase tracking-widest px-4 py-2 bg-white/3">{cat}</p>
            {items.filter(i => i.category === cat).map(item => (
              <button
                key={item.id}
                onClick={() => setChecked(p => ({ ...p, [item.id]: !p[item.id] }))}
                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/5 transition-colors text-left"
              >
                <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                  checked[item.id] ? 'bg-cyan-500 border-cyan-500' : 'border-slate-600'
                }`}>
                  {checked[item.id] && <Check size={11} className="text-white" />}
                </div>
                <span className={`text-sm transition-colors ${checked[item.id] ? 'text-slate-500 line-through' : 'text-slate-300'}`}>
                  {item.label}
                </span>
              </button>
            ))}
          </div>
        ))}
        {done === total && total > 0 && (
          <div className="px-4 py-3 bg-emerald-500/10 text-center">
            <p className="text-emerald-400 text-sm font-medium">All gear packed — you're ready to fish!</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function Settings() {
  const { settings, updateSettings } = useAppStore();
  const { t } = useLang();

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <h1 className="text-2xl font-bold text-white">{t.settings?.title ?? 'Settings'}</h1>
        <p className="text-slate-400 text-sm mt-1">{t.settings?.subtitle ?? 'Customize units, modes, and app behaviour'}</p>
      </div>

      <div className="page-content space-y-5">
        {/* Language */}
        <div className="glass rounded-2xl overflow-hidden">
          <SectionHeader title={t.settings?.language ?? 'Language'} icon={Globe} />
          <div className="px-4 py-3.5">
            <SegmentedControl
              options={[
                { value: 'en', label: 'English' },
                { value: 'ar', label: 'العربية' },
              ]}
              value={settings.language ?? 'en'}
              onChange={v => updateSettings({ language: v })}
            />
          </div>
        </div>

        {/* Units */}
        <div className="glass rounded-2xl overflow-hidden">
          <SectionHeader title={t.settings?.units ?? 'Units'} icon={Settings2} />
          <div className="divide-y divide-white/5">
            <SettingRow label={t.settings?.windSpeed ?? 'Wind Speed'} sub="km/h is default; knots for marine charts">
              <SegmentedControl
                options={[{ value: 'kmh', label: 'km/h' }, { value: 'knots', label: 'kn' }]}
                value={settings.windUnit}
                onChange={v => updateSettings({ windUnit: v })}
              />
            </SettingRow>
            <SettingRow label={t.settings?.temperature ?? 'Temperature'} sub="Celsius or Fahrenheit">
              <SegmentedControl
                options={[{ value: 'celsius', label: '°C' }, { value: 'fahrenheit', label: '°F' }]}
                value={settings.tempUnit}
                onChange={v => updateSettings({ tempUnit: v })}
              />
            </SettingRow>
            <SettingRow label={t.settings?.tideHeight ?? 'Tide Height'} sub="Metres or feet">
              <SegmentedControl
                options={[{ value: 'meters', label: 'm' }, { value: 'feet', label: 'ft' }]}
                value={settings.tideUnit}
                onChange={v => updateSettings({ tideUnit: v })}
              />
            </SettingRow>
          </div>
        </div>

        {/* Preferences */}
        <div className="glass rounded-2xl overflow-hidden">
          <SectionHeader title={t.settings?.preferences ?? 'Preferences'} icon={BookOpen} />
          <div className="divide-y divide-white/5">
            <SettingRow
              label={t.settings?.beginnerMode ?? 'Beginner Mode'}
              sub={t.settings?.beginnerModeSub ?? 'Show extra explanations and simplified advice'}
            >
              <Toggle
                checked={settings.beginnerMode}
                onChange={v => updateSettings({ beginnerMode: v })}
              />
            </SettingRow>
          </div>
        </div>

        {/* WorldTides API */}
        <div className="glass rounded-2xl overflow-hidden">
          <SectionHeader title={t.settings?.apiConnection ?? 'Tide API'} icon={Key} />
          <div className="px-4 pb-4 space-y-3">
            <div className="bg-white/5 border border-white/10 rounded-xl px-3.5 py-3">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-7 h-7 rounded-lg bg-cyan-500/15 flex items-center justify-center">
                  <Key size={12} className="text-cyan-400" />
                </div>
                <div>
                  <p className="text-white text-sm font-medium">WorldTides API</p>
                  <p className="text-slate-500 text-xs">worldtides.info — 1,000 free calls/month</p>
                </div>
              </div>
              <ApiKeyInput
                value={settings.tidesApiKey ?? ''}
                onChange={v => updateSettings({ tidesApiKey: v })}
                placeholder="Paste your WorldTides API key..."
              />
            </div>
            <div className="bg-white/5 border border-white/10 rounded-xl px-3.5 py-3 flex items-center gap-3 opacity-60">
              <div className="w-7 h-7 rounded-lg bg-emerald-500/15 flex items-center justify-center">
                <Key size={12} className="text-emerald-400" />
              </div>
              <div>
                <p className="text-white text-sm font-medium">Open-Meteo</p>
                <p className="text-emerald-500 text-xs">Free · No key required · Active</p>
              </div>
            </div>
            <div className="tip-card">
              <span className="text-cyan-400 flex-shrink-0">💡</span>
              <p className="text-slate-400 text-xs">
                Without a WorldTides key, tides are calculated mathematically — accurate enough for planning but not exact times.
              </p>
            </div>
          </div>
        </div>

        {/* Notifications (placeholder) */}
        <div className="glass rounded-2xl overflow-hidden opacity-60">
          <SectionHeader title={t.settings?.notifications ?? 'Notifications'} icon={Bell} />
          <div className="divide-y divide-white/5">
            <SettingRow label={t.settings?.fishingAlerts ?? 'Fishing Window Alerts'} sub="Coming soon">
              <Toggle checked={false} onChange={() => {}} />
            </SettingRow>
          </div>
          <div className="px-4 pb-3">
            <div className="flex items-center gap-1.5 text-slate-600 text-xs">
              <AlertCircle size={11} />{t.settings?.notificationsNote ?? 'Notifications require a real-time API connection'}
            </div>
          </div>
        </div>

        <GearChecklistSection t={t} />

        {/* About */}
        <div className="glass rounded-2xl p-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center">
              <Anchor size={18} className="text-white" />
            </div>
            <div>
              <p className="text-white font-bold">TideCast Fishing</p>
              <p className="text-slate-500 text-xs">Version 1.0.0</p>
            </div>
          </div>
          <p className="text-slate-500 text-sm">
            Built with React, Tailwind CSS, Recharts, Open-Meteo. Add a WorldTides key above for live tide data.
          </p>
        </div>
      </div>
    </div>
  );
}
