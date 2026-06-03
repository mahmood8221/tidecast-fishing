import { useState } from 'react';
import { Plus, Trash2, X, MapPin, Fish, Waves, Shield, ChevronDown, ChevronUp } from 'lucide-react';
import { useAppStore } from '../store/appStore.js';
import { useLang } from '../i18n/useLang.js';

const METHODS = ['Shore Fishing', 'Boat Fishing', 'Pier Fishing', 'Surf Casting', 'Jigging', 'Trolling', 'Bottom Fishing', 'Fly Fishing', 'Spearfishing', 'Kayak Fishing'];
const TIDE_OPTS = ['High Tide', 'Low Tide', 'Incoming Tide', 'Outgoing Tide', 'Any Tide'];

const EMPTY_FORM = { name: '', location: '', notes: '', method: '', bestTide: '', bait: '', safety: '' };

function SpotCard({ spot, onDelete, t }) {
  const [expanded, setExpanded] = useState(false);
  const dateStr = spot.createdAt
    ? new Date(spot.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    : '';

  return (
    <div className="glass rounded-2xl overflow-hidden">
      <button onClick={() => setExpanded(v => !v)}
        className="w-full px-4 py-3.5 flex items-center gap-3 text-left hover:bg-white/5 transition-colors">
        <div className="w-10 h-10 rounded-xl bg-blue-500/15 border border-blue-500/25 flex items-center justify-center flex-shrink-0">
          <MapPin size={18} className="text-blue-400" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-white font-semibold text-sm">{spot.name || spot.location}</p>
          <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-500 flex-wrap">
            <span className="flex items-center gap-1 truncate max-w-[180px]"><MapPin size={10} />{spot.location}</span>
            {dateStr && <span>{t.spots.added} {dateStr}</span>}
          </div>
        </div>
        <div className="flex-shrink-0">
          {expanded ? <ChevronUp size={16} className="text-slate-500" /> : <ChevronDown size={16} className="text-slate-500" />}
        </div>
      </button>

      {expanded && (
        <div className="px-4 pb-4 space-y-3 border-t border-white/8 pt-3">
          <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
            {spot.method && (
              <div><p className="text-slate-500 text-xs flex items-center gap-1"><Fish size={10} />{t.spots.method}</p>
                <p className="text-slate-200">{spot.method}</p></div>
            )}
            {spot.bestTide && (
              <div><p className="text-slate-500 text-xs flex items-center gap-1"><Waves size={10} />{t.spots.bestTide}</p>
                <p className="text-slate-200">{spot.bestTide}</p></div>
            )}
            {spot.bait && (
              <div><p className="text-slate-500 text-xs">{t.spots.favBait}</p>
                <p className="text-slate-200">{spot.bait}</p></div>
            )}
          </div>
          {spot.notes && (
            <div className="bg-white/5 rounded-xl p-3">
              <p className="text-slate-500 text-xs mb-1">{t.common.notes}</p>
              <p className="text-slate-300 text-sm leading-relaxed">{spot.notes}</p>
            </div>
          )}
          {spot.safety && (
            <div className="warning-card">
              <Shield size={13} className="text-amber-400 flex-shrink-0 mt-0.5" />
              <p className="text-amber-300/80 text-sm">{spot.safety}</p>
            </div>
          )}
          <button onClick={() => onDelete(spot.id)}
            className="flex items-center gap-1.5 text-red-400 hover:text-red-300 text-xs transition-colors">
            <Trash2 size={12} />{t.spots.remove}
          </button>
        </div>
      )}
    </div>
  );
}

function Field({ label, placeholder, value, onChange }) {
  return (
    <div>
      <label className="text-slate-500 text-xs font-medium block mb-1">{label}</label>
      <input type="text" placeholder={placeholder} value={value} onChange={e => onChange(e.target.value)}
        className="w-full bg-white/8 border border-white/12 rounded-xl px-3 py-2 text-white text-sm placeholder-slate-600 focus:outline-none focus:border-cyan-500/50 focus:bg-white/12 transition-all" />
    </div>
  );
}

function SelectField({ label, options, value, onChange, placeholder }) {
  return (
    <div>
      <label className="text-slate-500 text-xs font-medium block mb-1">{label}</label>
      <select value={value} onChange={e => onChange(e.target.value)}
        className="w-full bg-white/8 border border-white/12 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-cyan-500/50 transition-all appearance-none"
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

function AddSpotModal({ onClose, onSave, t }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const set = (field, value) => setForm(p => ({ ...p, [field]: value }));

  function handleSave() {
    if (!form.name && !form.location) return;
    onSave(form);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto animate-slide-up">
        <div className="glass rounded-2xl">
          <div className="sticky top-0 px-5 py-4 flex items-center justify-between border-b border-white/8 bg-slate-900/80 backdrop-blur-md rounded-t-2xl z-10">
            <h2 className="text-white font-bold">{t.spots.addSpot}</h2>
            <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10">
              <X size={18} />
            </button>
          </div>
          <div className="p-5 space-y-4">
            <Field label={`${t.spots.spotName} *`} placeholder="e.g. North Reef" value={form.name} onChange={v => set('name', v)} />
            <Field label={`${t.common.location} *`} placeholder="e.g. Al Dur, Bahrain" value={form.location} onChange={v => set('location', v)} />
            <div className="grid grid-cols-2 gap-3">
              <SelectField label={t.spots.method} options={METHODS} value={form.method} onChange={v => set('method', v)} placeholder={t.fishing.method} />
              <SelectField label={t.spots.bestTide} options={TIDE_OPTS} value={form.bestTide} onChange={v => set('bestTide', v)} placeholder={t.tide.label} />
            </div>
            <Field label={t.spots.favBait} placeholder="e.g. Fresh squid, shrimp" value={form.bait} onChange={v => set('bait', v)} />
            <TextareaField label={t.common.notes} placeholder="What works well here?" value={form.notes} onChange={v => set('notes', v)} />
            <TextareaField label={t.spots.safety} placeholder="Hazards, currents, access..." value={form.safety} onChange={v => set('safety', v)} />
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

export default function SavedSpots() {
  const { savedSpots, addSpot, deleteSpot } = useAppStore();
  const [showAdd, setShowAdd] = useState(false);
  const { t } = useLang();

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">{t.spots.title}</h1>
            <p className="text-slate-400 text-sm mt-1">
              {savedSpots.length} {savedSpots.length === 1 ? t.spots.subtitle_one : t.spots.subtitle_many}
            </p>
          </div>
          <button onClick={() => setShowAdd(true)} className="btn-primary flex items-center gap-2 text-sm">
            <Plus size={16} />{t.spots.addSpot}
          </button>
        </div>
      </div>

      <div className="page-content">
        {savedSpots.length === 0 ? (
          <div className="glass p-12 rounded-2xl text-center">
            <MapPin size={44} className="text-slate-700 mx-auto mb-4" />
            <p className="text-white font-semibold text-lg mb-2">{t.spots.noSpots}</p>
            <p className="text-slate-500 text-sm mb-5">{t.spots.noSpotsDesc}</p>
            <button onClick={() => setShowAdd(true)} className="btn-primary inline-flex items-center gap-2">
              <Plus size={16} />{t.spots.addFirst}
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {savedSpots.map(spot => (
              <SpotCard key={spot.id} spot={spot} onDelete={deleteSpot} t={t} />
            ))}
          </div>
        )}

        <div className="tip-card">
          <span className="text-cyan-400 text-base flex-shrink-0">💡</span>
          <p className="text-slate-300 text-sm">
            Add safety notes to each spot — local hazards, currents, and access conditions change seasonally.
          </p>
        </div>
      </div>

      {showAdd && (
        <AddSpotModal onClose={() => setShowAdd(false)} onSave={addSpot} t={t} />
      )}
    </div>
  );
}
