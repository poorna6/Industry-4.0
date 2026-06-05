import { useMemo } from 'react';
import {
  ResponsiveContainer, ComposedChart, Line, Area, XAxis, YAxis, Tooltip, CartesianGrid,
  ScatterChart, Scatter, ReferenceLine, BarChart, Bar, Cell,
} from 'recharts';
import { TrendingUp, Crosshair, Search } from 'lucide-react';
import { holtForecast, linearRegression, rootCause, defectContribution } from '../utils/ml.js';

const card = { background: '#fff', border: '1px solid var(--line)', borderRadius: 10 };
const axis = { fontSize: 11, fill: '#64748b' };

/* ---------- 1. Forecast ---------- */
export function ForecastPanel({ derived, horizon = 12 }) {
  const model = useMemo(() => {
    const series = derived.map((r) => r._OEE).filter(Number.isFinite);
    return holtForecast(series, horizon);
  }, [derived, horizon]);

  if (!model) return <Empty msg="Need a few valid OEE rows to forecast." />;

  const hist = derived.map((r, i) => ({ x: i, actual: r._OEE != null ? r._OEE * 100 : null }));
  const base = hist.length;
  const fc = model.forecast.map((f) => ({
    x: base + f.h - 1,
    band: [f.lo * 100, f.hi * 100],
    point: f.point * 100,
  }));
  const data = [...hist, ...fc];

  return (
    <div>
      <Head icon={<TrendingUp size={16} />} title="OEE forecast — Holt linear smoothing"
        note={`next ${horizon} intervals · ~80% band`} />
      <div style={{ height: 230 }}>
        <ResponsiveContainer>
          <ComposedChart data={data} margin={{ top: 8, right: 12, bottom: 4, left: -10 }}>
            <CartesianGrid stroke="#eef2f7" vertical={false} />
            <XAxis dataKey="x" tick={axis} />
            <YAxis domain={[30, 100]} tick={axis} tickFormatter={(v) => v + '%'} />
            <Tooltip formatter={(v) => (Array.isArray(v) ? `${v[0].toFixed(0)}–${v[1].toFixed(0)}%` : `${(+v).toFixed(1)}%`)} />
            <Area dataKey="band" stroke="none" fill="#1d4ed8" fillOpacity={0.12} isAnimationActive={false} />
            <Line dataKey="actual" stroke="#1d4ed8" strokeWidth={2} dot={false} isAnimationActive={false} name="Actual OEE" />
            <Line dataKey="point" stroke="#15803d" strokeWidth={2} strokeDasharray="5 4" dot={false} isAnimationActive={false} name="Forecast" />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      <div className="hint">Forecast trend {model.trend >= 0 ? 'rising' : 'declining'} · residual σ {(model.residStd * 100).toFixed(1)} pts.</div>
    </div>
  );
}

/* ---------- 2. Predicted vs actual ---------- */
export function RegressionPanel({ derived, numericCols, mapping }) {
  const result = useMemo(() => {
    const exclude = new Set(['__i', 'hour', 'index', mapping.oee, 'oee', '_OEE'].filter(Boolean));
    const feats = numericCols.filter((c) => !exclude.has(c) && c.toLowerCase() !== 'oee');
    const rowsOk = derived.filter((r) => Number.isFinite(r._OEE) && feats.every((c) => Number.isFinite(r[c])));
    if (rowsOk.length < 6 || feats.length === 0) return null;
    const X = rowsOk.map((r) => feats.map((c) => r[c]));
    const y = rowsOk.map((r) => r._OEE);
    const m = linearRegression(X, y, feats);
    return { m, feats };
  }, [derived, numericCols, mapping]);

  if (!result) return <Empty msg="Need numeric feature columns to fit the regression." />;
  const { m } = result;
  const scatter = m.predicted.map((p, i) => ({ x: m.actual[i] * 100, y: p * 100 }));
  const imp = m.importance.slice(0, 7).map((d) => ({ name: d.name, v: d.beta * 100, abs: d.abs }));

  return (
    <div>
      <Head icon={<Crosshair size={16} />} title="Predicted vs actual OEE — linear regression"
        note={`R² ${m.r2.toFixed(3)} · RMSE ${(m.rmse * 100).toFixed(1)} pts`} />
      <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        <div style={{ height: 210 }}>
          <ResponsiveContainer>
            <ScatterChart margin={{ top: 8, right: 10, bottom: 4, left: -8 }}>
              <CartesianGrid stroke="#eef2f7" />
              <XAxis type="number" dataKey="x" name="actual" domain={[40, 95]} tick={axis} tickFormatter={(v) => v + '%'} />
              <YAxis type="number" dataKey="y" name="pred" domain={[40, 95]} tick={axis} tickFormatter={(v) => v + '%'} />
              <Tooltip formatter={(v) => `${(+v).toFixed(1)}%`} cursor={{ strokeDasharray: '3 3' }} />
              <ReferenceLine segment={[{ x: 40, y: 40 }, { x: 95, y: 95 }]} stroke="#94a3b8" strokeDasharray="4 4" />
              <Scatter data={scatter} fill="#1d4ed8" fillOpacity={0.55} isAnimationActive={false} />
            </ScatterChart>
          </ResponsiveContainer>
        </div>
        <div style={{ height: 210 }}>
          <div className="hint" style={{ marginBottom: 4 }}>Feature importance (standardized β)</div>
          <ResponsiveContainer>
            <BarChart layout="vertical" data={imp} margin={{ top: 4, right: 16, bottom: 4, left: 10 }}>
              <XAxis type="number" tick={axis} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: '#475569' }} width={90} />
              <Tooltip formatter={(v) => (+v).toFixed(2)} />
              <Bar dataKey="v" isAnimationActive={false} radius={[0, 3, 3, 0]}>
                {imp.map((d, i) => <Cell key={i} fill={d.v >= 0 ? '#15803d' : '#b91c1c'} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

/* ---------- 3. Root cause ---------- */
export function RootCausePanel({ derived, numericCols, defectCols, mapping }) {
  const res = useMemo(() => {
    const oee = derived.map((r) => r._OEE).filter(Number.isFinite).sort((a, b) => a - b);
    const thresh = oee.length ? Math.min(0.7, oee[Math.floor(oee.length * 0.4)]) : 0.7;
    const exclude = new Set(['__i', 'hour', '_OEE', 'oee', mapping.oee].filter(Boolean));
    const feats = numericCols.filter((c) => !exclude.has(c) && c.toLowerCase() !== 'oee');
    const rc = rootCause(derived, feats, (r) => Number.isFinite(r._OEE) && r._OEE < thresh);
    const contrib = defectCols.length ? defectContribution(derived, defectCols) : [];
    return { rc, contrib, thresh };
  }, [derived, numericCols, defectCols, mapping]);

  if (!res.rc || res.rc.degenerate) return <Empty msg="Not enough variation to classify root cause." />;
  const drivers = res.rc.drivers.slice(0, 6).map((d) => ({ name: d.name, score: +(d.score * 100).toFixed(0), w: d.weight }));

  return (
    <div>
      <Head icon={<Search size={16} />} title="Root-cause classifier — logistic regression"
        note={`predicts OEE < ${(res.thresh * 100).toFixed(0)}% · acc ${(res.rc.accuracy * 100).toFixed(0)}%`} />
      <div className="grid" style={{ gridTemplateColumns: defectCols.length ? '1fr 1fr' : '1fr', gap: 14 }}>
        <div>
          <div className="hint" style={{ marginBottom: 6 }}>Top drivers of low OEE (model influence)</div>
          {drivers.map((d) => (
            <div key={d.name} style={{ marginBottom: 8 }}>
              <div className="between" style={{ fontSize: 12 }}>
                <span>{d.name}</span>
                <span className="mono" style={{ color: d.w > 0 ? 'var(--red)' : 'var(--green)' }}>
                  {d.w > 0 ? '↑ risk' : '↓ risk'}
                </span>
              </div>
              <div className="k-bar" style={{ marginTop: 3 }}>
                <i style={{ width: `${d.score}%`, background: d.w > 0 ? 'var(--red)' : 'var(--green)' }} />
              </div>
            </div>
          ))}
        </div>
        {defectCols.length > 0 && (
          <div style={{ height: 200 }}>
            <div className="hint" style={{ marginBottom: 4 }}>Defect-reason contribution</div>
            <ResponsiveContainer>
              <BarChart data={res.contrib.map((c) => ({ name: c.name.replace(/_/g, ' '), v: +(c.share * 100).toFixed(1) }))}
                margin={{ top: 4, right: 8, bottom: 30, left: -12 }}>
                <CartesianGrid stroke="#eef2f7" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 9, fill: '#475569' }} angle={-20} textAnchor="end" interval={0} />
                <YAxis tick={axis} tickFormatter={(v) => v + '%'} />
                <Tooltip formatter={(v) => v + '%'} />
                <Bar dataKey="v" fill="#b91c1c" radius={[3, 3, 0, 0]} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------- shared ---------- */
function Head({ icon, title, note }) {
  return (
    <div className="between" style={{ marginBottom: 10 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ color: 'var(--blue)' }}>{icon}</span>
        <strong style={{ fontSize: 13.5 }}>{title}</strong>
      </div>
      <span className="chip">{note}</span>
    </div>
  );
}
function Empty({ msg }) {
  return <div className="hint" style={{ padding: '18px 0' }}>{msg}</div>;
}
