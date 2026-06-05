import { Link, useNavigate } from 'react-router-dom';
import {
  Gauge, Factory, Boxes, ChevronRight, ArrowRight, Upload, Cpu, Activity,
} from 'lucide-react';
import { useData } from '../context/DataContext.jsx';

const Module = ({ tone, icon, name, sub, title, items, to }) => (
  <div className={`card top-${tone}`} style={{ display: 'flex', flexDirection: 'column' }}>
    <div className="card-b" style={{ flex: 1 }}>
      <div className="between" style={{ marginBottom: 4 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span className={`icon-sq ${tone}`}>{icon}</span>
          <div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <strong style={{ fontSize: 15 }}>{name}</strong>
              <span className="badge online">online</span>
            </div>
            <div className="muted" style={{ fontSize: 12 }}>{sub}</div>
          </div>
        </div>
        <ChevronRight size={18} color="var(--faint)" />
      </div>
      <div style={{ fontWeight: 600, margin: '14px 0 8px' }}>{title}</div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px 14px' }}>
        {items.map((it) => (
          <div key={it} className="muted" style={{ fontSize: 12.5 }}>· {it}</div>
        ))}
      </div>
    </div>
    <Link to={to} style={{ padding: '12px 18px', borderTop: '1px solid var(--line2)', fontWeight: 600, fontSize: 13 }}>
      Open {name} workspace →
    </Link>
  </div>
);

export default function Home() {
  const nav = useNavigate();
  const { loadSample } = useData();

  return (
    <main className="wrap">
      {/* meta bar */}
      <div className="section">
        <div className="metabar">
          <div className="item"><span className="lab">Plant</span><span className="val">Coimbatore, TN · India</span></div>
          <span className="sep" />
          <div className="item"><span className="lab">Line</span><span className="val">Premium Headphone Assembly</span></div>
          <span className="sep" />
          <div className="item"><span className="lab">Demo trace</span><span className="val">WO-1042</span></div>
          <span className="sep" />
          <div className="item"><span className="lab">Model</span><span className="val">in-browser ML</span></div>
        </div>
      </div>

      {/* hero */}
      <div className="section">
        <div className="card" style={{ borderLeft: '4px solid var(--blue)', padding: '26px 28px' }}>
          <div className="eyebrow">Enterprise Systems Integration</div>
          <h1 style={{ fontSize: 28, margin: '10px 0', lineHeight: 1.25 }}>
            Headphone-line <span style={{ color: 'var(--blue)' }}>OEE</span> console —{' '}
            <span style={{ color: 'var(--green)' }}>Availability</span>,{' '}
            <span style={{ color: 'var(--purple)' }}>Efficiency</span> &{' '}
            <span style={{ color: 'var(--amber)' }}>Quality</span> on one digital thread
          </h1>
          <p className="muted" style={{ maxWidth: 720, fontSize: 14.5 }}>
            Upload your line data as CSV, scrub through the shift timeline to simulate the production
            line, and let the built-in ML models forecast OEE, predict it from MES/BOM parameters, and
            rank the root cause of quality loss.
          </p>
          <div className="row" style={{ marginTop: 18 }}>
            <button className="btn primary" onClick={() => nav('/oee')}>
              <Activity size={15} /> Open OEE Dashboard <ArrowRight size={15} />
            </button>
            <button className="btn" onClick={() => { loadSample(); nav('/oee'); }}>
              <Cpu size={15} /> Load sample data & run ML
            </button>
            <button className="btn ghost" onClick={() => nav('/oee')}>
              <Upload size={15} /> Upload my CSV
            </button>
          </div>
        </div>
      </div>

      {/* modules */}
      <div className="section grid" style={{ gridTemplateColumns: 'repeat(3,1fr)' }}>
        <Module
          tone="blue" to="/oee" icon={<Gauge size={18} />} name="OEE" sub="Measure & predict"
          title="Overall Equipment Effectiveness"
          items={['Availability', 'Efficiency', 'Quality', 'Sensor disclosure', 'Time controls', 'ML forecast']}
        />
        <Module
          tone="green" to="/oee" icon={<Factory size={18} />} name="MES" sub="Execute & track"
          title="Manufacturing Execution"
          items={['Work Orders', 'Machine OEE', 'Downtime events', 'Quality holds', 'Traceability', 'Throughput']}
        />
        <Module
          tone="purple" to="/oee" icon={<Boxes size={18} />} name="BOM" sub="What it's made of"
          title="Bill of Materials"
          items={['Driver capsule', 'Ear-cup housing', 'Ear pads', 'Headband', 'PCB / battery', 'Coiled cable']}
        />
      </div>

      {/* process flow */}
      <div className="section">
        <div className="card" style={{ borderLeft: '4px solid var(--blue)' }}>
          <div className="card-h"><h3>Digital thread · CSV → Simulation → ML insight</h3>
            <Link to="/oee">Full dashboard →</Link></div>
          <div className="card-b grid" style={{ gridTemplateColumns: 'repeat(3,1fr)', gap: 14 }}>
            {[
              ['blue', '1 · Ingest', 'Upload CSV', 'Auto-detect columns → map A/P/Q, MES & BOM'],
              ['green', '2 · Simulate', 'Time controls', 'Scrub / play the shift timeline on the line'],
              ['purple', '3 · Predict', 'ML models', 'Forecast · predicted-vs-actual · root cause'],
            ].map(([t, k, h, d]) => (
              <div key={k} className={`card top-${t}`} style={{ padding: 16 }}>
                <div className="eyebrow" style={{ color: `var(--${t})` }}>{k}</div>
                <div style={{ fontWeight: 600, margin: '6px 0 4px' }}>{h}</div>
                <div className="muted" style={{ fontSize: 12.5 }}>{d}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
