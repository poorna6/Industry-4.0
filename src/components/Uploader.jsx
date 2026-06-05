import { useState } from 'react';
import { Upload, FileSpreadsheet, Cpu, Check } from 'lucide-react';
import { useData } from '../context/DataContext.jsx';
import { parseCsvFile } from '../utils/csv.js';

const ROLES = [
  ['time', 'Time / timestamp'],
  ['shift', 'Shift'],
  ['availability', 'Availability'],
  ['performance', 'Efficiency / Performance'],
  ['quality', 'Quality'],
  ['units', 'Units produced'],
  ['passed', 'Passed'],
  ['failed', 'Failed / reject'],
];

export default function Uploader() {
  const { ingest, loadSample, columns, profile, mapping, setMapping, sourceName, hasData } = useData();
  const [drag, setDrag] = useState(false);
  const [err, setErr] = useState('');

  const handle = async (file) => {
    setErr('');
    if (!file || !/\.csv$/i.test(file.name)) { setErr('Please choose a .csv file.'); return; }
    try { ingest(await parseCsvFile(file), file.name); }
    catch (e) { setErr('Could not parse: ' + e.message); }
  };

  const opts = ['', ...columns];

  return (
    <div className="card pad">
      <div className="between" style={{ marginBottom: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span className="icon-sq blue"><Upload size={18} /></span>
          <div>
            <strong>Data source</strong>
            <div className="muted" style={{ fontSize: 12 }}>
              {sourceName ? `Loaded: ${sourceName} · ${profile.length} columns` : 'Upload a CSV or load the sample'}
            </div>
          </div>
        </div>
        <button className="btn" onClick={loadSample}><Cpu size={15} /> Load sample</button>
      </div>

      {!hasData && (
        <label
          className={`drop ${drag ? 'drag' : ''}`}
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => { e.preventDefault(); setDrag(false); handle(e.dataTransfer.files[0]); }}
          style={{ display: 'block', cursor: 'pointer' }}
        >
          <FileSpreadsheet size={28} color="var(--blue)" />
          <div style={{ fontWeight: 600, marginTop: 8 }}>Drop your production CSV here</div>
          <div className="muted" style={{ fontSize: 12.5 }}>
            or click to browse · columns are auto-detected and mapped
          </div>
          <input type="file" accept=".csv" hidden onChange={(e) => handle(e.target.files[0])} />
        </label>
      )}
      {err && <div className="badge red" style={{ marginTop: 10 }}>{err}</div>}

      {hasData && (
        <>
          <div className="between" style={{ margin: '6px 0 10px' }}>
            <span className="hint"><Check size={13} color="var(--green)" style={{ verticalAlign: -2 }} /> Auto-mapped — adjust any column below.</span>
            <label className="btn" style={{ cursor: 'pointer' }}>
              <Upload size={14} /> Replace CSV
              <input type="file" accept=".csv" hidden onChange={(e) => handle(e.target.files[0])} />
            </label>
          </div>
          <div className="mapgrid">
            {ROLES.map(([key, label]) => (
              <div key={key}>
                <label>{label}</label>
                <select value={mapping[key] || ''} onChange={(e) => setMapping({ ...mapping, [key]: e.target.value })}>
                  {opts.map((c) => <option key={c} value={c}>{c || '— none —'}</option>)}
                </select>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
