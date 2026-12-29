// Shared number and duration formatting for the service and panel.

const SUFFIXES: Array<[string, number]> = [
  ['Sx', 1e21],
  ['Qi', 1e18],
  ['Qa', 1e15],
  ['T', 1e12],
  ['B', 1e9],
  ['M', 1e6],
  ['K', 1e3],
];

function compactParts(value: number, decimalsSmall: boolean): string {
  if (!Number.isFinite(value)) return '—';
  const sign = value < 0 ? '-' : '';
  const abs = Math.abs(value);
  if (abs < 1000) {
    const rounded = decimalsSmall ? Math.round(abs * 10) / 10 : Math.floor(abs);
    return `${sign}${rounded}`;
  }
  for (const [suffix, unit] of SUFFIXES) {
    if (abs >= unit) {
      const scaled = abs / unit;
      const digits = scaled < 10 ? 2 : scaled < 100 ? 1 : 0;
      return `${sign}${scaled.toFixed(digits)}${suffix}`;
    }
  }
  return `${sign}${abs}`;
}

/** Whole crowns for display: exact below 1,000, compact with suffixes above. */
export function formatGold(value: number): string {
  if (!Number.isFinite(value)) return '—';
  const sign = value < 0 ? '-' : '';
  const abs = Math.abs(value);
  if (abs < 1000) return `${sign}${Math.floor(abs)}`;
  return compactParts(value, false);
}

/** Per-second rates: one decimal below 10, compact above. */
export function formatRate(value: number): string {
  return compactParts(value, true);
}

/** A percentage bonus, e.g. 0.12 -> "12%". */
export function formatPercent(fraction: number): string {
  return `${Math.round(fraction * 100)}%`;
}

/** Seconds as a short human duration. */
export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds)) return '—';
  const s = Math.max(0, Math.floor(seconds));
  if (s < 60) return `${s}s`;
  if (s < 3600) {
    const minutes = Math.floor(s / 60);
    const rest = s % 60;
    return rest > 0 ? `${minutes}m ${rest}s` : `${minutes}m`;
  }
  if (s < 86400) {
    const hours = Math.floor(s / 3600);
    const minutes = Math.floor((s % 3600) / 60);
    return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
  }
  const days = Math.floor(s / 86400);
  const hours = Math.floor((s % 86400) / 3600);
  return hours > 0 ? `${days}d ${hours}h` : `${days}d`;
}
