import { Play, Pause, SkipBack, SkipForward } from 'lucide-react';

const SPEEDS = [0.5, 1, 2, 4];

export default function TimeControls({ count, index, setIndex, playing, setPlaying, speed, setSpeed, label }) {
  return (
    <div className="card pad">
      <div className="tc">
        <button className="play" onClick={() => setPlaying((p) => !p)} title={playing ? 'Pause' : 'Play'}>
          {playing ? <Pause size={18} /> : <Play size={18} style={{ marginLeft: 2 }} />}
        </button>
        <button className="btn ghost" onClick={() => setIndex(Math.max(0, index - 1))} title="Step back">
          <SkipBack size={16} />
        </button>
        <button className="btn ghost" onClick={() => setIndex(Math.min(count - 1, index + 1))} title="Step forward">
          <SkipForward size={16} />
        </button>
        <input
          className="scrub" type="range" min={0} max={Math.max(0, count - 1)} value={index}
          onChange={(e) => { setPlaying(false); setIndex(Number(e.target.value)); }}
        />
        <span className="clock">{label}</span>
        <div className="seg">
          {SPEEDS.map((s) => (
            <button key={s} className={speed === s ? 'active' : ''} onClick={() => setSpeed(s)}>{s}×</button>
          ))}
        </div>
      </div>
      <div className="hint" style={{ marginTop: 8 }}>
        Interval {index + 1} of {count} · drag to scrub the shift timeline, or press play to simulate the line.
      </div>
    </div>
  );
}
