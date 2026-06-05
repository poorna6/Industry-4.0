import { ResponsiveContainer, AreaChart, Area } from 'recharts';
import { pct, gradeColor, grade } from '../utils/oee.js';

export default function KpiCard({ label, value, spark, accent, suffixLabel }) {
  const color = accent || gradeColor(value);
  const data = (spark || []).map((v, i) => ({ i, v: Number.isFinite(v) ? v * 100 : null }));
  return (
    <div className="card pad kpi">
      <div className="k-top">
        <span className="k-lab">{label}</span>
        <span className="badge" style={{ background: 'transparent', color, border: `1px solid ${color}33` }}>
          {grade(value)}
        </span>
      </div>
      <div className="k-val" style={{ color }}>{pct(value)}</div>
      <div className="k-sub">{suffixLabel}</div>
      {data.length > 1 && (
        <div style={{ height: 38, marginTop: 8 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 2, right: 0, bottom: 0, left: 0 }}>
              <defs>
                <linearGradient id={`g-${label}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={color} stopOpacity={0.35} />
                  <stop offset="100%" stopColor={color} stopOpacity={0} />
                </linearGradient>
              </defs>
              <Area type="monotone" dataKey="v" stroke={color} strokeWidth={1.8}
                fill={`url(#g-${label})`} isAnimationActive={false} dot={false} connectNulls />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
      <div className="k-bar"><i style={{ width: `${Math.min(100, (value || 0) * 100)}%`, background: color }} /></div>
    </div>
  );
}
