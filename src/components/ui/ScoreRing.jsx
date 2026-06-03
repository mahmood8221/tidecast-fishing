import { getScoreColor, getScoreLabel } from '../../services/fishingScore.js';

export default function ScoreRing({ score, size = 140, strokeWidth = 10, showLabel = true }) {
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const color = getScoreColor(score);
  const label = getScoreLabel(score);
  const cx = size / 2;
  const cy = size / 2;

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="rotate-[-90deg]">
          <defs>
            <linearGradient id={`scoreGrad-${score}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={color} stopOpacity="0.6" />
              <stop offset="100%" stopColor={color} />
            </linearGradient>
          </defs>
          {/* Track */}
          <circle
            cx={cx} cy={cy} r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth={strokeWidth}
          />
          {/* Progress */}
          <circle
            cx={cx} cy={cy} r={radius}
            fill="none"
            stroke={`url(#scoreGrad-${score})`}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 0.8s ease-out, stroke 0.5s ease' }}
          />
        </svg>
        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className="font-bold leading-none tabular-nums"
            style={{ fontSize: size * 0.22, color }}
          >
            {score}
          </span>
          <span className="text-slate-500 font-medium" style={{ fontSize: size * 0.08 }}>
            / 100
          </span>
        </div>
      </div>
      {showLabel && (
        <span
          className="text-sm font-semibold px-3 py-0.5 rounded-full border"
          style={{
            color,
            background: `${color}18`,
            borderColor: `${color}40`,
          }}
        >
          {label}
        </span>
      )}
    </div>
  );
}
