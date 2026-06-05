// Standalone verification of the ML + OEE logic against the sample CSV.
// Imports the real source modules (pure JS, no third-party deps).
import { readFileSync } from 'fs';
import { holtForecast, linearRegression, rootCause, defectContribution } from './src/utils/ml.js';
import { toRatio, deriveRows, aggregateBy, overall } from './src/utils/oee.js';

// minimal CSV parse (no papaparse)
const text = readFileSync('./public/sample_oee.csv', 'utf8').trim().split('\n');
const header = text[0].split(',');
const rows = text.slice(1).map((line) => {
  const c = line.split(',');
  const o = {};
  header.forEach((h, i) => { const n = Number(c[i]); o[h] = isNaN(n) || c[i] === '' ? c[i] : n; });
  return o;
});
console.log('rows parsed:', rows.length, '| columns:', header.length);

const mapping = { availability: 'availability', performance: 'performance', quality: 'quality', units: 'units_produced' };
const derived = deriveRows(rows, mapping);
const ov = overall(derived);
console.log('Overall  A=%s P=%s Q=%s OEE=%s',
  ov.A.toFixed(4), ov.P.toFixed(4), ov.Q.toFixed(4), ov.OEE.toFixed(4));

const byShift = aggregateBy(derived, 'shift');
console.log('\nBy shift:');
byShift.forEach((g) => console.log(`  ${g.name}: OEE=${(g.OEE*100).toFixed(1)}%  (A ${(g.A*100).toFixed(0)} P ${(g.P*100).toFixed(0)} Q ${(g.Q*100).toFixed(0)})`));

// 1) forecast
const fc = holtForecast(derived.map(r => r._OEE).filter(Number.isFinite), 12);
console.log('\nForecast: produced', fc.forecast.length, 'points; next OEE ~',
  (fc.forecast[0].point*100).toFixed(1)+'%', '±', ((fc.forecast[0].hi-fc.forecast[0].point)*100).toFixed(1));
const fOk = fc.forecast.every(p => Number.isFinite(p.point) && p.hi >= p.lo);

// 2) regression: predict OEE from numeric features
const numCols = header.filter(h => typeof rows[0][h] === 'number' && h !== 'oee' && h !== 'hour');
const feats = numCols.filter(c => derived.every(r => Number.isFinite(r[c])));
const X = derived.map(r => feats.map(c => r[c]));
const y = derived.map(r => r._OEE);
const reg = linearRegression(X, y, feats);
console.log('\nRegression: R²=%s RMSE=%s  top feature=%s (β=%s)',
  reg.r2.toFixed(3), (reg.rmse*100).toFixed(2), reg.importance[0].name, reg.importance[0].beta.toFixed(3));
const rOk = reg.r2 > 0.5 && Number.isFinite(reg.rmse);

// 3) root cause: classify low-OEE intervals
const rc = rootCause(derived, feats, r => Number.isFinite(r._OEE) && r._OEE < 0.7);
console.log('\nRoot-cause classifier: acc=%s  positives=%d/%d  top driver=%s',
  (rc.accuracy*100).toFixed(0)+'%', rc.positives, rc.total, rc.drivers[0].name);
const defectCols = header.filter(h => /fail|defect/i.test(h));
const contrib = defectContribution(derived, defectCols);
console.log('Defect contribution:', contrib.map(c => `${c.name} ${(c.share*100).toFixed(0)}%`).join(', '));
const cOk = rc.accuracy > 0.6 && rc.drivers.length > 0;

console.log('\n=== CHECKS ===');
console.log('toRatio(95)=', toRatio(95), '(expect 0.95)');
console.log('forecast OK:', fOk, '| regression OK:', rOk, '| classifier OK:', cOk);
console.log(fOk && rOk && cOk ? '\nALL ML LOGIC PASSED ✓' : '\nSOME CHECKS FAILED');
