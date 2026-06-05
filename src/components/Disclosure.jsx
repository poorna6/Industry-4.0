import { useState } from 'react';
import { ChevronRight } from 'lucide-react';

export default function Disclosure({ title, subtitle, icon, defaultOpen = false, badge, children }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="disc">
      <div className={`disc-h ${open ? 'open' : ''}`} onClick={() => setOpen((o) => !o)}>
        {icon}
        <div>
          <strong style={{ fontSize: 14 }}>{title}</strong>
          {subtitle && <div className="muted" style={{ fontSize: 12 }}>{subtitle}</div>}
        </div>
        {badge}
        <ChevronRight className="chev" size={18} />
      </div>
      {open && <div className="disc-b">{children}</div>}
    </div>
  );
}
