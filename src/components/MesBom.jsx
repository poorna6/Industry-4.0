import { Factory, Boxes } from 'lucide-react';

const Stat = ({ label, value, tone }) => (
  <div className="card" style={{ padding: '12px 14px' }}>
    <div className="muted" style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: 1 }}>{label}</div>
    <div className="stat" style={{ fontSize: 24, fontWeight: 700, color: tone || 'var(--ink)' }}>{value}</div>
  </div>
);

export function MesPanel({ rows, mapping, upToIndex }) {
  const slice = rows.slice(0, upToIndex + 1);
  const unitsCol = mapping.units;
  const totalUnits = unitsCol ? slice.reduce((s, r) => s + (Number.isFinite(r[unitsCol]) ? r[unitsCol] : 0), 0) : slice.length;
  const downtime = slice.filter((r) => Number.isFinite(r._A) && r._A < 0.88).length;
  const holds = slice.filter((r) => Number.isFinite(r._Q) && r._Q < 0.85).length;
  const wo = Math.max(1, Math.round(slice.length / 8)); // ~1 work order per shift bucket

  return (
    <div>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(4,1fr)', marginBottom: 12 }}>
        <Stat label="Work orders" value={wo} tone="var(--green)" />
        <Stat label="Units (cum.)" value={Math.round(totalUnits).toLocaleString()} />
        <Stat label="Downtime events" value={downtime} tone={downtime ? 'var(--amber)' : 'var(--green)'} />
        <Stat label="Quality holds" value={holds} tone={holds ? 'var(--red)' : 'var(--green)'} />
      </div>
      <table className="tbl">
        <thead><tr><th>MES parameter</th><th>Source</th><th>Status</th></tr></thead>
        <tbody>
          <tr><td>Work order routing</td><td><span className="chip">WO-1042</span></td><td><span className="badge online">tracked</span></td></tr>
          <tr><td>Machine OEE feed</td><td><span className="chip">PLC tags</span></td><td><span className="badge blue">streaming</span></td></tr>
          <tr><td>Quality holds</td><td><span className="chip">HATS test</span></td><td>{holds ? <span className="badge red">{holds} open</span> : <span className="badge online">clear</span>}</td></tr>
          <tr><td>Traceability / serial</td><td><span className="chip">SN bind</span></td><td><span className="badge online">enabled</span></td></tr>
        </tbody>
      </table>
    </div>
  );
}

const BOM = [
  ['001', 'Headband padding', '512787', 1],
  ['002', 'Headband', '083321', 1],
  ['003', 'Ear pad', '085733', 2],
  ['004', 'Coiled cable', '082328', 1],
  ['005', 'Driver capsule', '515291', 2],
  ['006', 'Screws', '082068', 6],
  ['007', 'Left cover', '082068', 1],
  ['008', 'Right cap', '082070', 1],
  ['009', 'Left housing', '089084', 1],
  ['010', 'Right housing', '089083', 1],
];

export function BomPanel() {
  return (
    <table className="tbl">
      <thead><tr><th>#</th><th>Component</th><th>Part no.</th><th>Qty</th></tr></thead>
      <tbody>
        {BOM.map(([n, name, code, qty]) => (
          <tr key={n + name}>
            <td><span className="chip">{n}</span></td>
            <td>{name}</td>
            <td className="mono" style={{ color: 'var(--muted)' }}>{code}</td>
            <td>{qty}×</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export const MesIcon = <span className="icon-sq green"><Factory size={18} /></span>;
export const BomIcon = <span className="icon-sq purple"><Boxes size={18} /></span>;
