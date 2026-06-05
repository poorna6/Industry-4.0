// OEE derivation + aggregation helpers.

// Coerce a value to a 0..1 ratio (accept 0-1 or 0-100 inputs).
export function toRatio(v) {
  if (!Number.isFinite(v)) return null;
  return v > 1.5 ? v / 100 : v;
}
export const pct = (x) => (Number.isFinite(x) ? (x * 100).toFixed(1) + '%' : '—');
export const pct0 = (x) => (Number.isFinite(x) ? Math.round(x * 100) + '%' : '—');

export function gradeColor(o) {
  if (!Number.isFinite(o)) return 'var(--muted)';
  if (o >= 0.85) return 'var(--green)';
  if (o >= 0.7) return 'var(--blue)';
  if (o >= 0.6) return 'var(--amber)';
  return 'var(--red)';
}
export function grade(o) {
  if (!Number.isFinite(o)) return '—';
  if (o >= 0.85) return 'World-class';
  if (o >= 0.7) return 'Acceptable';
  if (o >= 0.6) return 'Low';
  return 'Critical';
}

// Build per-row derived A/P/Q/OEE from the column mapping.
export function deriveRows(rows, map) {
  return rows.map((r) => {
    const A = toRatio(r[map.availability]);
    const P = toRatio(r[map.performance]);
    const Q = toRatio(r[map.quality]);
    const oee = [A, P, Q].every(Number.isFinite) ? A * P * Q : null;
    return { ...r, _A: A, _P: P, _Q: Q, _OEE: oee };
  });
}

export function aggregateBy(rows, key) {
  const groups = {};
  rows.forEach((r) => {
    const g = r[key] ?? '—';
    (groups[g] = groups[g] || []).push(r);
  });
  return Object.entries(groups).map(([name, rs]) => {
    const avg = (f) => {
      const v = rs.map(f).filter(Number.isFinite);
      return v.length ? v.reduce((s, x) => s + x, 0) / v.length : null;
    };
    const A = avg((r) => r._A), P = avg((r) => r._P), Q = avg((r) => r._Q);
    return {
      name, count: rs.length,
      A, P, Q,
      OEE: [A, P, Q].every(Number.isFinite) ? A * P * Q : avg((r) => r._OEE),
    };
  });
}

export function overall(rows) {
  const avg = (f) => {
    const v = rows.map(f).filter(Number.isFinite);
    return v.length ? v.reduce((s, x) => s + x, 0) / v.length : null;
  };
  const A = avg((r) => r._A), P = avg((r) => r._P), Q = avg((r) => r._Q);
  return { A, P, Q, OEE: [A, P, Q].every(Number.isFinite) ? A * P * Q : null };
}

// Windowed cumulative state up to index i (for time scrubbing)
export function stateAt(rows, i, window = 8) {
  const slice = rows.slice(Math.max(0, i - window + 1), i + 1);
  return overall(slice);
}
