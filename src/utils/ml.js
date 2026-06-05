// Lightweight, dependency-free ML utilities (run entirely in the browser).
// - Holt's linear exponential smoothing (time-series forecast)
// - Multiple linear regression via normal equations (predicted vs actual + importance)
// - Logistic regression via gradient descent (root-cause classifier)

const mean = (a) => a.reduce((s, x) => s + x, 0) / (a.length || 1);
const std = (a) => {
  const m = mean(a);
  return Math.sqrt(mean(a.map((x) => (x - m) ** 2))) || 1e-9;
};
export const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));

/* ---------------- linear algebra ---------------- */
function matMul(A, B) {
  const n = A.length, m = B[0].length, k = B.length;
  const C = Array.from({ length: n }, () => new Array(m).fill(0));
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      let s = 0;
      for (let t = 0; t < k; t++) s += A[i][t] * B[t][j];
      C[i][j] = s;
    }
  return C;
}
function transpose(A) {
  return A[0].map((_, j) => A.map((r) => r[j]));
}
function solve(A, b) {
  // Gaussian elimination with partial pivoting for A x = b
  const n = A.length;
  const M = A.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < n; c++) {
    let piv = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[piv][c])) piv = r;
    [M[c], M[piv]] = [M[piv], M[c]];
    const d = M[c][c] || 1e-9;
    for (let j = c; j <= n; j++) M[c][j] /= d;
    for (let r = 0; r < n; r++) {
      if (r === c) continue;
      const f = M[r][c];
      for (let j = c; j <= n; j++) M[r][j] -= f * M[c][j];
    }
  }
  return M.map((r) => r[n]);
}

/* ---------------- multiple linear regression ---------------- */
// X: array of feature rows (no intercept). y: target array. Standardizes features.
export function linearRegression(X, y, featureNames) {
  const n = X.length;
  if (!n) return null;
  const p = X[0].length;
  // standardize features
  const cols = Array.from({ length: p }, (_, j) => X.map((r) => r[j]));
  const mu = cols.map(mean), sd = cols.map(std);
  const Z = X.map((r) => [1, ...r.map((v, j) => (v - mu[j]) / sd[j])]); // add intercept col
  const Zt = transpose(Z);
  const ZtZ = matMul(Zt, Z);
  // ridge for stability
  for (let i = 1; i < ZtZ.length; i++) ZtZ[i][i] += 1e-6;
  const Zty = matMul(Zt, y.map((v) => [v])).map((r) => r[0]);
  const coef = solve(ZtZ, Zty); // [intercept_std, b1..bp] on standardized features
  const pred = Z.map((r) => r.reduce((s, v, j) => s + v * coef[j], 0));
  const ybar = mean(y);
  const ssTot = y.reduce((s, v) => s + (v - ybar) ** 2, 0) || 1e-9;
  const ssRes = y.reduce((s, v, i) => s + (v - pred[i]) ** 2, 0);
  const r2 = 1 - ssRes / ssTot;
  const rmse = Math.sqrt(ssRes / n);
  // standardized coefficients => importance
  const importance = (featureNames || cols.map((_, j) => 'x' + j)).map((name, j) => ({
    name,
    beta: coef[j + 1],
    abs: Math.abs(coef[j + 1]),
  })).sort((a, b) => b.abs - a.abs);
  return {
    r2, rmse,
    predicted: pred,
    actual: y,
    importance,
    predict: (rowRaw) =>
      coef[0] + rowRaw.reduce((s, v, j) => s + ((v - mu[j]) / sd[j]) * coef[j + 1], 0),
  };
}

/* ---------------- Holt linear forecast ---------------- */
export function holtForecast(series, horizon = 12, alpha = 0.4, beta = 0.15) {
  const y = series.filter((v) => Number.isFinite(v));
  if (y.length < 3) return null;
  let level = y[0];
  let trend = y[1] - y[0];
  const fitted = [y[0]];
  const resid = [];
  for (let t = 1; t < y.length; t++) {
    const f = level + trend;
    fitted.push(f);
    resid.push(y[t] - f);
    const prevLevel = level;
    level = alpha * y[t] + (1 - alpha) * (level + trend);
    trend = beta * (level - prevLevel) + (1 - beta) * trend;
  }
  const sd = std(resid.length ? resid : [0]);
  const forecast = [];
  for (let h = 1; h <= horizon; h++) {
    const point = level + h * trend;
    const band = 1.28 * sd * Math.sqrt(h); // ~80% interval, widening
    forecast.push({ h, point, lo: point - band, hi: point + band });
  }
  return { fitted, forecast, residStd: sd, level, trend };
}

/* ---------------- logistic regression (root cause) ---------------- */
const sigmoid = (z) => 1 / (1 + Math.exp(-z));
export function logisticRegression(X, y, { iters = 400, lr = 0.1 } = {}) {
  const n = X.length;
  if (!n) return null;
  const p = X[0].length;
  const cols = Array.from({ length: p }, (_, j) => X.map((r) => r[j]));
  const mu = cols.map(mean), sd = cols.map(std);
  const Z = X.map((r) => r.map((v, j) => (v - mu[j]) / sd[j]));
  let w = new Array(p).fill(0), b = 0;
  for (let it = 0; it < iters; it++) {
    const gw = new Array(p).fill(0); let gb = 0;
    for (let i = 0; i < n; i++) {
      const z = b + Z[i].reduce((s, v, j) => s + v * w[j], 0);
      const e = sigmoid(z) - y[i];
      gb += e;
      for (let j = 0; j < p; j++) gw[j] += e * Z[i][j];
    }
    b -= (lr * gb) / n;
    for (let j = 0; j < p; j++) w[j] -= (lr * gw[j]) / n;
  }
  // accuracy
  let correct = 0;
  for (let i = 0; i < n; i++) {
    const z = b + Z[i].reduce((s, v, j) => s + v * w[j], 0);
    if ((sigmoid(z) >= 0.5 ? 1 : 0) === y[i]) correct++;
  }
  return { weights: w, bias: b, accuracy: correct / n, mu, sd };
}

/* ---------------- root-cause ranking ---------------- */
// Rank candidate driver columns by their (standardized) influence on a bad-state target.
export function rootCause(rows, featureCols, targetFn) {
  const valid = rows.filter((r) => featureCols.every((c) => Number.isFinite(r[c])));
  if (valid.length < 5) return null;
  const y = valid.map((r) => (targetFn(r) ? 1 : 0));
  const pos = y.filter((v) => v === 1).length;
  if (pos === 0 || pos === y.length) return { degenerate: true, drivers: [] };
  const X = valid.map((r) => featureCols.map((c) => r[c]));
  const lr = logisticRegression(X, y);
  // also correlation of each feature with target for sign/strength cross-check
  const drivers = featureCols
    .map((c, j) => ({ name: c, weight: lr.weights[j], abs: Math.abs(lr.weights[j]) }))
    .sort((a, b) => b.abs - a.abs);
  const maxAbs = drivers[0]?.abs || 1;
  drivers.forEach((d) => (d.score = d.abs / maxAbs));
  return { accuracy: lr.accuracy, positives: pos, total: y.length, drivers };
}

// Defect-reason contribution (share of total) across columns
export function defectContribution(rows, defectCols) {
  const totals = defectCols.map((c) => ({
    name: c,
    total: rows.reduce((s, r) => s + (Number.isFinite(r[c]) ? r[c] : 0), 0),
  }));
  const grand = totals.reduce((s, t) => s + t.total, 0) || 1;
  return totals
    .map((t) => ({ ...t, share: t.total / grand }))
    .sort((a, b) => b.total - a.total);
}
