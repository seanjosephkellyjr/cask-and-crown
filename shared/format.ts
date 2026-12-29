// Shared number and duration formatting for the service and panel.

// Familiar short codes stay compact below quadrillion; larger crowns use the
// full short-scale denomination name so no mixed-case code needs decoding.
const MAX_NAMED_VALUE = 1e66;

const DENOMINATIONS: Array<[string, number]> = [
  [' vigintillion', 1e63],
  [' novemdecillion', 1e60],
  [' octodecillion', 1e57],
  [' septendecillion', 1e54],
  [' sexdecillion', 1e51],
  [' quindecillion', 1e48],
  [' quattuordecillion', 1e45],
  [' tredecillion', 1e42],
  [' duodecillion', 1e39],
  [' undecillion', 1e36],
  [' decillion', 1e33],
  [' nonillion', 1e30],
  [' octillion', 1e27],
  [' septillion', 1e24],
  [' sextillion', 1e21],
  [' quintillion', 1e18],
  [' quadrillion', 1e15],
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
  if (abs > MAX_NAMED_VALUE) return `${sign}${abs.toExponential(2)}`;
  for (const [suffix, unit] of DENOMINATIONS) {
    if (abs >= unit) {
      const scaled = abs / unit;
      const digits = scaled < 10 ? 2 : scaled < 100 ? 1 : 0;
      return `${sign}${scaled.toFixed(digits)}${suffix}`;
    }
  }
  return `${sign}${abs}`;
}

/** Whole crowns for display: exact below 1,000, short codes below quadrillion, full denomination names above. */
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
