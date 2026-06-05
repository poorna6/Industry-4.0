import { Link, useLocation } from 'react-router-dom';
import { Activity, BarChart3 } from 'lucide-react';

export default function Header() {
  const { pathname } = useLocation();
  return (
    <header className="hdr">
      <div className="wrap">
        <Link to="/" className="brand" style={{ textDecoration: 'none' }}>
          <span className="logo"><BarChart3 size={20} color="#fff" /></span>
          <span>
            <span className="k">Industry 4.0 · OEE Console</span>
            <br />
            <span className="n">NovaFab — Headphone Line</span>
          </span>
        </Link>
        <nav>
          <span className="status"><span className="dot" /> All systems operational</span>
          <Link to="/" className={pathname === '/' ? 'active' : ''}>Home</Link>
          <Link to="/oee" className={pathname === '/oee' ? 'active' : ''}>OEE Dashboard</Link>
          <Link to="/oee" className="cta" style={{ color: '#fff' }}>
            <Activity size={14} style={{ verticalAlign: '-2px', marginRight: 5 }} />
            Launch
          </Link>
        </nav>
      </div>
    </header>
  );
}
