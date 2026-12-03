const nf = new Intl.NumberFormat("ru-RU", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const nfCompact = new Intl.NumberFormat("ru-RU", {
  notation: "compact",
  maximumFractionDigits: 1,
});

export function fmtTon(value, digits) {
  const n = Number(value);
  if (!Number.isFinite(n)) return "0";
  const resolved =
    digits ?? (n >= 1000 ? 0 : n >= 100 ? 1 : 2);
  if (resolved === 2) return nf.format(n);
  return new Intl.NumberFormat("ru-RU", {
    minimumFractionDigits: resolved,
    maximumFractionDigits: resolved,
  }).format(n);
}

export function fmtCompact(value) {
  return nfCompact.format(Number(value) || 0);
}

export function round2(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function pct(value) {
  return `${Math.round(value * 100)}%`;
}
