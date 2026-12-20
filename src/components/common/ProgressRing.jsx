import { motion } from 'framer-motion';

export function ProgressRing({
  percentage = 0,
  size = 184,
  strokeWidth = 18,
  label = 'Completed',
  accentColor = 'var(--accent-primary)',
  trackColor = 'var(--ring-track)',
  valueClassName = 'text-4xl',
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(percentage)));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;
  const center = size / 2;

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        aria-label={`${clamped}% ${label}`}
      >
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />
        <motion.circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={accentColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: dashOffset }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
        <span
          className={`font-display font-bold leading-none tabular-nums text-[var(--text-primary)] ${valueClassName}`}
        >
          {clamped}%
        </span>
        <span className="mt-1.5 text-xs font-medium text-[var(--text-secondary)]">
          {label}
        </span>
      </div>
    </div>
  );
}
