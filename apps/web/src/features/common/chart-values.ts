// SVG gradients need concrete colors. These values mirror the shared Advo tokens.
export const CHART_COLORS = {
  blue: "#1B5EA4",
  blueSoft: "#2176C2",
  gold: "#FBA102",
  orange: "#F16304",
  success: "#10B981",
  warning: "#F59E0B",
  danger: "#F43F5E",
  neutral: "#94A3B8",
  track: "#EBEFF5",
  border: "#DFE5EC",
  muted: "#526174",
  text: "#18212F",
} as const;

/** `1 250 000` → `1.3M`. Keeps axis labels short on narrow cards. */
export function formatCompactTzs(value: number): string {
  if (!Number.isFinite(value) || value === 0) return "0";
  const abs = Math.abs(value);
  if (abs >= 1_000_000) return `${(value / 1_000_000).toFixed(abs >= 10_000_000 ? 0 : 1)}M`;
  if (abs >= 1_000) return `${Math.round(value / 1_000)}K`;
  return String(Math.round(value));
}

export type TrendPoint = { day: string; amount: number; count: number };
export type DualTrendPoint = { day: string; primary: number; secondary: number };
export type MixSlice = { label: string; value: number; color: string };
