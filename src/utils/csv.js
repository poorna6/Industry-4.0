import Papa from 'papaparse';

// Parse a CSV File -> { rows, columns, profile }
export function parseCsvFile(file) {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      dynamicTyping: false,
      skipEmptyLines: true,
      complete: (res) => {
        try {
          const rows = res.data.filter((r) => Object.keys(r).length);
          resolve(profileRows(rows));
        } catch (e) {
          reject(e);
        }
      },
      error: reject,
    });
  });
}

export function parseCsvText(text) {
  const res = Papa.parse(text, { header: true, skipEmptyLines: true });
  return profileRows(res.data.filter((r) => Object.keys(r).length));
}

const isNumeric = (v) =>
  v !== '' && v !== null && v !== undefined && !isNaN(Number(String(v).replace(/,/g, '')));
const num = (v) => Number(String(v).replace(/,/g, ''));

function looksLikeDate(v) {
  if (typeof v !== 'string') return false;
  if (/^\d{4}-\d{2}-\d{2}/.test(v)) return true;
  if (/^\d{1,2}[/-]\d{1,2}[/-]\d{2,4}/.test(v)) return true;
  return false;
}

// Build column profile + coerced rows
function profileRows(raw) {
  const columns = raw.length ? Object.keys(raw[0]) : [];
  const profile = columns.map((c) => {
    const sample = raw.slice(0, 50).map((r) => r[c]);
    const numericCount = sample.filter(isNumeric).length;
    const dateCount = sample.filter(looksLikeDate).length;
    let type = 'categorical';
    if (dateCount > sample.length * 0.6) type = 'datetime';
    else if (numericCount > sample.length * 0.7) type = 'numeric';
    const uniques = new Set(sample.map((v) => String(v))).size;
    return { name: c, type, uniques };
  });

  // coerce numeric columns
  const numericCols = profile.filter((p) => p.type === 'numeric').map((p) => p.name);
  const rows = raw.map((r, i) => {
    const o = { __i: i };
    columns.forEach((c) => {
      o[c] = numericCols.includes(c) ? (isNumeric(r[c]) ? num(r[c]) : null) : r[c];
    });
    return o;
  });

  return { rows, columns, profile, numericCols };
}

// Heuristic auto-mapping of column roles
export function autoMap(profile) {
  const find = (...kw) =>
    profile.find((p) => kw.some((k) => p.name.toLowerCase().includes(k)))?.name || '';
  return {
    time: profile.find((p) => p.type === 'datetime')?.name || find('time', 'date', 'timestamp'),
    shift: find('shift'),
    availability: find('availab', 'avail', 'uptime'),
    performance: find('perform', 'efficien', 'speed', 'rate'),
    quality: find('quality', 'qual', 'yield'),
    units: find('unit', 'produced', 'count', 'output', 'throughput'),
    passed: find('pass', 'good', 'ok'),
    failed: find('fail', 'reject', 'defect', 'scrap'),
  };
}

// Columns that look like specific defect-reason tallies (numeric, name hints).
// Excludes generic aggregate totals (e.g. a plain "failed" column = sum of reasons).
const GENERIC_TOTAL = /^(failed|fail|rejects?|defects?|scrap|reject_count|total_fail\w*)$/i;
export function defectColumns(profile) {
  return profile
    .filter(
      (p) =>
        p.type === 'numeric' &&
        /(fail|defect|reject|distort|error|fault|scrap|crack|leak|seal)/i.test(p.name) &&
        !GENERIC_TOTAL.test(p.name)
    )
    .map((p) => p.name);
}
