import { useState } from 'react';
import { Plus, Trash2, X, Fish, Calendar, Clock, MapPin, Wind, ChevronDown, ChevronUp, ClipboardList } from 'lucide-react';
import { Badge } from '../components/ui/Badge.jsx';
import { useAppStore } from '../store/appStore.js';
import { useLang } from '../i18n/useLang.js';

const METHODS = ['Shore Fishing', 'Boat Fishing', 'Pier Fishing', 'Surf Casting', 'Jigging', 'Trolling', 'Bottom Fishing', 'Fly Fishing', 'Spearfishing', 'Kayak Fishing'];
const TIDE_CONDITIONS = ['High Tide', 'Low Tide', 'Incoming Tide', 'Outgoing Tide', 'Slack Water'];
const FISH_NAMES = ['Hamour', 'Zubaidi', 'Kanaad', 'Safi', 'Shaari', 'Hamra', 'Jash', 'Nagroor', 'Kingfish', 'Snapper', 'Other'];

const EMPTY_FORM = {
  date: new Date().toISOString().split('T')[0],
  time: '06:00',
  location: '',
  fishCaught: '',
  count: '',
  weight: '',
  bait: '',
  method: '',
  tideCondition: '',
  weather: '',
  windSpeed: '',
  notes: '',
};

function LogCard({ log, onDelete, t }) {
  const [expanded, setExpanded] = useState(false);
  const dateStr = new Date(log.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <div className="glass rounded-2xl overflow-hidden">
      <button
        onClick={() => setExpanded(v => !v)}
        className="w-full px-4 py-3.5 flex items-center gap-3 text-left hover:bg-white/5 transition-colors"
      >
        <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-500/25 flex items-center justify-center flex-shrink-0">
          <Fish size={18} className="text-cyan-400" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-white font-semibold text-sm">{log.fishCaught || t.log.title}</p>
          <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-500 flex-wrap">
            <span className="flex items-center gap-1"><Calendar size={10} />{dateStr}</span>
            {log.time && <span className="flex items-center gap-1"><Clock size={10} />{log.time}</span>}
            {log.location && <span className="flex items-center gap-1 truncate max-w-[120px]"><MapPin size={10} />{log.location}</span>}
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {log.count && <Badge color="cyan" size="xs">×{log.count}</Badge>}
          {log.weight && <Badge color="slate" size="xs">{log.weight}</Badge>}
          {expanded ? <ChevronUp size={16} className="text-slate-500" /> : <ChevronDown size={16} className="text-slate-500" />}
        </div>
      </button>

      {expanded && (
        <div className="px-4 pb-4 space-y-3 border-t border-white/8 pt-3">
          <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
            {log.method && (
              <div><p className="text-slate-500 text-xs">{t.fishing.method}</p><p className="text-slate-200">{log.method}</p></div>
            )}
            {log.bait && (
              <div><p className="text-slate-500 text-xs">{t.fishing.bait}</p><p className="text-slate-200">{log.bait}</p></div>
            )}
            {log.tideCondition && (
              <div><p className="text-slate-500 text-xs">{t.log.tide}</p><p className="text-slate-200">{log.tideCondition}</p></div>
            )}
            {log.windSpeed && (
              <div><p className="text-slate-500 text-xs">{t.log.windSpeed}</p><p className="text-slate-200">{log.windSpeed}</p></div>
            )}
            {log.weather && (
              <div><p className="text-slate-500 text-xs">{t.log.weather}</p><p className="text-slate-200">{log.weather}</p></div>
            )}
          </div>
          {log.notes && (
            <div className="bg-white/5 rounded-xl p-3">
              <p className="text-slate-500 text-xs mb-1">{t.common.notes}</p>
              <p className="text-slate-300 text-sm leading-relaxed">{log.notes}</p>
            </div>
          )}
          <button
            onClick={() => onDelete(log.id)}
            className="flex items-center gap-1.5 text-red-400 hover:text-red-300 text-xs transition-colors"
          >
            <Trash2 size={12} />{t.log.deleteLog}
          </button>
        </div>
      )}
    </div>
  );
}

function Field({ label, type = 'text', placeholder, value, onChange }) {
  return (
    <div>
      <label className="text-slate-500 text-xs font-medium block mb-1">{label}</label>
      <input type={type} placeholder={placeholder} value={value} onChange={e => onChange(e.target.value)}
        className="w-full bg-white/8 border border-white/12 rounded-xl px-3 py-2 text-white text-sm placeholder-slate-600 focus:outline-none focus:border-cyan-500/50 focus:bg-white/12 transition-all" />
    </div>
  );
}

function SelectField({ label, options, value, onChange, placeholder }) {
  return (
    <div>
      <label className="text-slate-500 text-xs font-medium block mb-1">{label}</label>
      <select value={value} onChange={e => onChange(e.target.value)}
        className="w-full bg-white/8 border border-white/12 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-cyan-500/50 focus:bg-white/12 transition-all appearance-none"
        style={{ colorScheme: 'dark' }}>
        <option value="" style={{ background: '#0a1628' }}>{placeholder}</option>
        {options.map(o => <option key={o} value={o} style={{ background: '#0a1628' }}>{o}</option>)}
      </select>
    </div>
  );
}

function TextareaField({ label, placeholder, value, onChange }) {
  return (
    <div>
      <label className="text-slate-500 text-xs font-medium block mb-1">{label}</label>
      <textarea rows={3} placeholder={placeholder} value={value} onChange={e => onChange(e.target.value)}
        className="w-full bg-white/8 border border-white/12 rounded-xl px-3 py-2 text-white text-sm placeholder-slate-600 focus:outline-none focus:border-cyan-500/50 transition-all resize-none" />
    </div>
  );
}

function AddLogModal({ onClose, onSave, t }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const set = (field, value) => setForm(p => ({ ...p, [field]: value }));

  function handleSave() {
    if (!form.fishCaught && !form.location) return;
    onSave(form);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto animate-slide-up">
        <div className="glass rounded-2xl">
          <div className="sticky top-0 px-5 py-4 flex items-center justify-between border-b border-white/8 bg-slate-900/80 backdrop-blur-md rounded-t-2xl z-10">
            <h2 className="text-white font-bold">{t.log.logCatch}</h2>
            <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10">
              <X size={18} />
            </button>
          </div>
          <div className="p-5 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <Field label={t.common.date} type="date" value={form.date} onChange={v => set('date', v)} />
              <Field label={t.common.time} type="time" value={form.time} onChange={v => set('time', v)} />
            </div>
            <Field label={t.common.location} placeholder="e.g. King Fahd Causeway" value={form.location} onChange={v => set('location', v)} />
            <div className="grid grid-cols-2 gap-3">
              <SelectField label={t.log.fishCaught} options={FISH_NAMES} value={form.fishCaught} onChange={v => set('fishCaught', v)} placeholder={t.fishing.species} />
              <Field label={t.log.count} type="number" placeholder="0" value={form.count} onChange={v => set('count', v)} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label={t.log.weight} placeholder="e.g. 2.3 kg" value={form.weight} onChange={v => set('weight', v)} />
              <Field label={t.log.bait} placeholder="e.g. Fresh squid" value={form.bait} onChange={v => set('bait', v)} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <SelectField label={t.log.method} options={METHODS} value={form.method} onChange={v => set('method', v)} placeholder={t.fishing.method} />
              <SelectField label={t.log.tide} options={TIDE_CONDITIONS} value={form.tideCondition} onChange={v => set('tideCondition', v)} placeholder={t.tide.label} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label={t.log.weather} placeholder="e.g. Clear, light wind" value={form.weather} onChange={v => set('weather', v)} />
              <Field label={t.log.windSpeed} placeholder="e.g. 12 km/h" value={form.windSpeed} onChange={v => set('windSpeed', v)} />
            </div>
            <TextareaField label={t.common.notes} placeholder="What worked? Tips for next time..." value={form.notes} onChange={v => set('notes', v)} />
            <div className="flex gap-3 pt-2">
              <button onClick={onClose} className="btn-secondary flex-1 justify-center">{t.common.cancel}</button>
              <button onClick={handleSave} className="btn-primary flex-1 justify-center">{t.common.save}</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function FishingLog() {
  const { fishingLogs, addLog, deleteLog } = useAppStore();
  const [showAdd, setShowAdd] = useState(false);
  const { t } = useLang();

  const totalCatch = fishingLogs.reduce((sum, l) => sum + (parseInt(l.count) || 0), 0);

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">{t.log.title}</h1>
            <p className="text-slate-400 text-sm mt-1">{fishingLogs.length} {t.log.sessions} · {totalCatch} {t.log.fishLogged}</p>
          </div>
          <button onClick={() => setShowAdd(true)} className="btn-primary flex items-center gap-2 text-sm">
            <Plus size={16} />{t.log.addCatch}
          </button>
        </div>
      </div>

      <div className="page-content">
        {fishingLogs.length === 0 ? (
          <div className="glass p-12 rounded-2xl text-center">
            <ClipboardList size={44} className="text-slate-700 mx-auto mb-4" />
            <p className="text-white font-semibold text-lg mb-2">{t.log.noLogs}</p>
            <p className="text-slate-500 text-sm mb-5">{t.log.noLogsDesc}</p>
            <button onClick={() => setShowAdd(true)} className="btn-primary inline-flex items-center gap-2">
              <Plus size={16} />{t.log.logFirst}
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {fishingLogs.map(log => (
              <LogCard key={log.id} log={log} onDelete={deleteLog} t={t} />
            ))}
          </div>
        )}
      </div>

      {showAdd && (
        <AddLogModal onClose={() => setShowAdd(false)} onSave={addLog} t={t} />
      )}
    </div>
  );
}
