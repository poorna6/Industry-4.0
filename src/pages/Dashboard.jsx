import { useState, useEffect, useMemo } from 'react';
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, Legend, Line, ComposedChart,
} from 'recharts';
import { Gauge, Cpu, Activity, Radio, Layers } from 'lucide-react';
import { useData } from '../context/DataContext.jsx';
import Uploader from '../components/Uploader.jsx';
import KpiCard from '../components/KpiCard.jsx';
import TimeControls from '../components/TimeControls.jsx';
import ProductionLine from '../components/ProductionLine.jsx';
import Disclosure from '../components/Disclosure.jsx';
import { MesPanel, BomPanel, MesIcon, BomIcon } from '../components/MesBom.jsx';
import { ForecastPanel, RegressionPanel, RootCausePanel } from '../components/MlPanels.jsx';
import { stateAt, overall, pct } from '../utils/oee.js';

export default function Dashboard() {
  const { hasData, derived, mapping, numericCols, defectCols } = useData();
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);

  const count = derived.length;
  useEffect(() => { if (index > count - 1) setIndex(Math.max(0, count - 1)); }, [count, index]);

  // auto-advance
  useEffect(() => {
    if (!playing || count === 0) return;
    const id = setInterval(() => {
      setIndex((i) => {
        if (i >= count - 1) { setPlaying(false); return i; }
        return i + 1;
      });
    }, 700 / speed);
    return () => clearInterval(id);
  }, [playing, speed, count]);

  const row = derived[index];
  const now = useMemo(() => stateAt(derived, index, 8), [derived, index]);
  const all = useMemo(() => overall(derived), [derived]);

  const timeLabel = row
    ? (mapping.time && row[mapping.time]) || (mapping.shift && row[mapping.shift]) || `Interval ${index + 1}`
    : '—';

  const sparkA = derived.slice(0, index + 1).map((r) => r._A);
  const sparkP = derived.slice(0, index + 1).map((r) => r._P);
  const sparkQ = derived.slice(0, index + 1).map((r) => r._Q);
  const sparkO = derived.slice(0, index + 1).map((r) => r._OEE);

  // live OEE-over-time chart up to index
  const liveSeries = derived.slice(0, index + 1).map((r, i) => ({
    x: i,
    OEE: r._OEE != null ? r._OEE * 100 : null,
    A: r._A != null ? r._A * 100 : null,
    P: r._P != null ? r._P * 100 : null,
    Q: r._Q != null ? r._Q * 100 : null,
  }));

  return (
    <main className="wrap">
      <div className="section between" style={{ alignItems: 'flex-end' }}>
        <div>
          <div className="eyebrow">OEE Analysis Dashboard</div>
          <h1 style={{ fontSize: 24, marginTop: 4 }}>Headphone line — Availability × Efficiency × Quality</h1>
        </div>
        <span className="chip">{hasData ? `${count} intervals loaded` : 'no data'}</span>
      </div>

      <div className="section"><Uploader /></div>

      {!hasData ? (
        <div className="section card pad" style={{ textAlign: 'center', padding: 40 }}>
          <Gauge size={32} color="var(--blue)" />
          <h3 style={{ marginTop: 10 }}>Load data to begin</h3>
          <p className="muted">Upload a CSV or click “Load sample” above. The dashboard, time controls and ML models populate automatically.</p>
        </div>
      ) : (
        <>
          {/* KPIs */}
          <div className="section grid" style={{ gridTemplateColumns: 'repeat(4,1fr)' }}>
            <KpiCard label="Availability" value={now.A} spark={sparkA} accent="var(--green)" suffixLabel="operating ÷ planned" />
            <KpiCard label="Efficiency" value={now.P} spark={sparkP} accent="var(--purple)" suffixLabel="actual ÷ ideal rate" />
            <KpiCard label="Quality" value={now.Q} spark={sparkQ} accent="var(--amber)" suffixLabel="passed ÷ tested" />
            <KpiCard label="OEE" value={now.OEE} spark={sparkO} accent="var(--blue)" suffixLabel="A × P × Q" />
          </div>

          {/* time controls */}
          <div className="section">
            <TimeControls
              count={count} index={index} setIndex={setIndex}
              playing={playing} setPlaying={setPlaying} speed={speed} setSpeed={setSpeed}
              label={String(timeLabel)}
            />
          </div>

          {/* production line */}
          <div className="section"><ProductionLine row={row} index={index} /></div>

          {/* live trend */}
          <div className="section card pad">
            <div className="between" style={{ marginBottom: 6 }}>
              <strong style={{ fontSize: 14 }}>OEE trend · up to current interval</strong>
              <span className="chip">window state shown in KPIs</span>
            </div>
            <div style={{ height: 240 }}>
              <ResponsiveContainer>
                <ComposedChart data={liveSeries} margin={{ top: 8, right: 12, bottom: 4, left: -10 }}>
                  <CartesianGrid stroke="#eef2f7" vertical={false} />
                  <XAxis dataKey="x" tick={{ fontSize: 11, fill: '#64748b' }} />
                  <YAxis domain={[40, 100]} tick={{ fontSize: 11, fill: '#64748b' }} tickFormatter={(v) => v + '%'} />
                  <Tooltip formatter={(v) => `${(+v).toFixed(1)}%`} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <defs>
                    <linearGradient id="oeefill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#1d4ed8" stopOpacity={0.25} />
                      <stop offset="100%" stopColor="#1d4ed8" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <Area dataKey="OEE" stroke="#1d4ed8" strokeWidth={2.2} fill="url(#oeefill)" isAnimationActive={false} dot={false} connectNulls />
                  <Line dataKey="A" stroke="#15803d" strokeWidth={1} dot={false} isAnimationActive={false} connectNulls />
                  <Line dataKey="P" stroke="#6d28d9" strokeWidth={1} dot={false} isAnimationActive={false} connectNulls />
                  <Line dataKey="Q" stroke="#b45309" strokeWidth={1} dot={false} isAnimationActive={false} connectNulls />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* progressive disclosure: sensor data */}
          <div className="section">
            <Disclosure
              title="Sensor data (progressive disclosure)"
              subtitle="Raw per-interval readings behind the KPIs"
              icon={<span className="icon-sq teal"><Radio size={18} /></span>}
              badge={<span className="badge blue">{numericCols.length} signals</span>}
            >
              <SensorTable row={row} mapping={mapping} index={index} derived={derived} numericCols={numericCols} />
            </Disclosure>
          </div>

          {/* MES + BOM parameters */}
          <div className="section grid" style={{ gridTemplateColumns: '1.4fr 1fr' }}>
            <Disclosure title="MES parameters" subtitle="Manufacturing execution context" icon={MesIcon}
              defaultOpen badge={<span className="badge online">live</span>}>
              <MesPanel rows={derived} mapping={mapping} upToIndex={index} />
            </Disclosure>
            <Disclosure title="BOM parameters" subtitle="Headphone bill of materials" icon={BomIcon}
              defaultOpen badge={<span className="badge purple">10 parts</span>}>
              <BomPanel />
            </Disclosure>
          </div>

          {/* ML */}
          <div className="section between">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className="icon-sq blue"><Cpu size={18} /></span>
              <h3 style={{ fontSize: 16 }}>Machine-learning analysis</h3>
            </div>
            <span className="chip">trained in-browser on this CSV</span>
          </div>
          <div className="section card pad"><ForecastPanel derived={derived} /></div>
          <div className="section card pad"><RegressionPanel derived={derived} numericCols={numericCols} mapping={mapping} /></div>
          <div className="section card pad" style={{ marginBottom: 30 }}>
            <RootCausePanel derived={derived} numericCols={numericCols} defectCols={defectCols} mapping={mapping} />
          </div>
        </>
      )}
    </main>
  );
}

function SensorTable({ row, mapping, derived, numericCols }) {
  const cols = numericCols.slice(0, 10);
  return (
    <div className="scroll-x">
      <div className="hint" style={{ margin: '4px 0 10px' }}>
        <Layers size={13} style={{ verticalAlign: -2 }} /> Current interval reading — the KPIs above summarize a rolling window of these signals.
      </div>
      <table className="tbl">
        <thead><tr><th>Signal</th><th>Current value</th><th>Role</th></tr></thead>
        <tbody>
          {cols.map((c) => {
            const role = Object.entries(mapping).find(([, v]) => v === c)?.[0];
            return (
              <tr key={c}>
                <td className="mono">{c}</td>
                <td className="stat">{row && Number.isFinite(row[c]) ? row[c] : '—'}</td>
                <td>{role ? <span className="chip">{role}</span> : <span className="faint">sensor</span>}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
