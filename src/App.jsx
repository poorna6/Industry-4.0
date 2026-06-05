import { Routes, Route } from 'react-router-dom';
import Header from './components/Header.jsx';
import LiveTicker from './components/LiveTicker.jsx';
import Home from './pages/Home.jsx';
import Dashboard from './pages/Dashboard.jsx';

export default function App() {
  return (
    <div className="shell">
      <Header />
      <LiveTicker />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/oee" element={<Dashboard />} />
        <Route path="*" element={<Home />} />
      </Routes>
      <footer className="ftr">
        <div className="wrap">
          <span>NovaFab OEE · Headphone Line · in-browser ML demo</span>
          <span className="mono">D-CoE Workshop · v1.0</span>
        </div>
      </footer>
    </div>
  );
}
