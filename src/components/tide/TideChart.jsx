import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine,
} from 'recharts';
import { getChartDomain } from '../../services/tideUtils.js';

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass px-3 py-2 text-sm">
      <p className="text-slate-400 text-xs">{label}</p>
      <p className="text-cyan-400 font-semibold">{payload[0]?.value?.toFixed(2)}m</p>
    </div>
  );
}

export default function TideChart({
  data,
  highs = [],
  lows = [],
  currentHour,
  height = 200,
  compact = false,
}) {
  const domain = getChartDomain(data);
  const now = currentHour ?? new Date().getHours();
  const gradId = `tideGrad-${height}`;

  const tickFilter = compact
    ? (h) => h % 6 === 0
    : (h) => h % 3 === 0;

  const filtered = data?.filter((d) => tickFilter(d.hour)) ?? [];

  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor="#22d3ee" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#22d3ee" stopOpacity={0.02} />
            </linearGradient>
          </defs>

          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />

          <XAxis
            dataKey="time"
            tick={{ fill: '#64748b', fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            interval={compact ? 5 : 2}
          />

          <YAxis
            domain={domain}
            tick={{ fill: '#64748b', fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => `${v}m`}
            width={38}
          />

          <Tooltip content={<CustomTooltip />} />

          {/* Current time reference */}
          {currentHour !== undefined && (
            <ReferenceLine
              x={`${String(now).padStart(2, '0')}:00`}
              stroke="#22d3ee"
              strokeDasharray="4 4"
              strokeOpacity={0.6}
              label={{ value: 'Now', fill: '#22d3ee', fontSize: 10, position: 'top' }}
            />
          )}

          {/* High tide markers */}
          {highs.map((h) => (
            <ReferenceLine
              key={`hi-${h.time}`}
              x={h.time}
              stroke="#10b981"
              strokeOpacity={0.4}
              strokeDasharray="3 3"
            />
          ))}

          {/* Low tide markers */}
          {lows.map((l) => (
            <ReferenceLine
              key={`lo-${l.time}`}
              x={l.time}
              stroke="#f59e0b"
              strokeOpacity={0.4}
              strokeDasharray="3 3"
            />
          ))}

          <Area
            type="monotone"
            dataKey="height"
            stroke="#22d3ee"
            strokeWidth={2}
            fill={`url(#${gradId})`}
            dot={false}
            activeDot={{ r: 4, fill: '#22d3ee', stroke: '#0e7490', strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
