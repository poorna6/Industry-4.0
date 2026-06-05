const EVENTS = [
  ['mes', 'WO-1042-01 · unit complete · serial assigned'],
  ['erp', 'MRP run complete · PP-1042 · 2 material alerts'],
  ['mes', 'Assembly Line 2 · OEE 78.4% · nominal'],
  ['plm', 'BOM rev C released · driver capsule 515291'],
  ['mes', 'HATS test · left-ear distortion flag · WO-1042-07'],
  ['erp', 'Sales order SO-1042 · 500× SmartHeadphone'],
  ['mes', 'Glue dispenser · viscosity warning · Shift 3'],
  ['plm', 'ECO-318 · nozzle heater added to line spec'],
];

export default function LiveTicker() {
  const line = EVENTS.map(([k, t], i) => (
    <span key={i} style={{ marginRight: 40 }}>
      <span className={k}>{k.toUpperCase()}</span>{'  '}
      {t}
      <span style={{ color: '#3b5273', margin: '0 18px' }}>|</span>
    </span>
  ));
  return (
    <div className="ticker">
      <span className="tag"><span className="live-dot" /> LIVE FEED</span>
      <div className="stream">{line}{line}</div>
    </div>
  );
}
