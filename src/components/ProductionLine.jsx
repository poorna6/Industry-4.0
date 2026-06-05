import {
  Box, Disc3, CircuitBoard, Zap, Radio, Headphones, Volume2, PackageCheck, ChevronRight,
} from 'lucide-react';

const STATIONS = [
  { nm: 'Injection Molding', mt: 'shells', icon: Box },
  { nm: 'Driver Fab', mt: 'glue·coil', icon: Disc3, glue: true },
  { nm: 'Sub-Assembly', mt: 'PCB·batt', icon: CircuitBoard },
  { nm: 'Micro-Solder', mt: 'leads', icon: Zap },
  { nm: 'Ultrasonic Weld', mt: 'avail', icon: Radio, avail: true },
  { nm: 'Headband', mt: 'avail', icon: Headphones, avail: true },
  { nm: 'Acoustic Test', mt: 'quality', icon: Volume2, qual: true },
  { nm: 'Packaging', mt: 'count', icon: PackageCheck, perf: true },
];

export default function ProductionLine({ row, index }) {
  const A = row?._A, Q = row?._Q;
  const lowAvail = Number.isFinite(A) && A < 0.88;
  const lowQual = Number.isFinite(Q) && Q < 0.85;
  const active = index % STATIONS.length;

  return (
    <div className="card pad">
      <div className="between" style={{ marginBottom: 6 }}>
        <strong style={{ fontSize: 14 }}>Production line · live simulation</strong>
        <span className="hint">moving unit follows the timeline · stations flag faults from current data</span>
      </div>
      <div className="line">
        {STATIONS.map((s, i) => {
          const Icon = s.icon;
          const fault = (s.qual && lowQual) || (s.avail && lowAvail) || (s.glue && lowQual);
          const isActive = i === active && !fault;
          return (
            <div key={s.nm} className={`station ${isActive ? 'active' : ''} ${fault ? 'fault' : ''}`}>
              <div className="box">
                <div className="ic"><Icon size={18} /></div>
                <div className="nm">{s.nm}</div>
                <div className="mt">{s.mt}</div>
              </div>
              {i < STATIONS.length - 1 && <ChevronRight className="arrow" size={16} />}
            </div>
          );
        })}
      </div>
      {(lowQual || lowAvail) && (
        <div className="badge red" style={{ marginTop: 10 }}>
          {lowQual ? 'Acoustic Test flagging quality loss (left-ear seal). ' : ''}
          {lowAvail ? 'Weld / headband press availability degraded.' : ''}
        </div>
      )}
    </div>
  );
}
