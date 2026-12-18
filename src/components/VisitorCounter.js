'use client';

import React, { useState, useEffect } from 'react';
import { Activity } from 'lucide-react';

const h = React.createElement;
const VISITOR_KEY = 'biomedical_intel_session_visits_v2';

export default function VisitorCounter() {
  const [visits, setVisits] = useState(null);

  useEffect(() => {
    try {
      const stored = parseInt(window.localStorage.getItem(VISITOR_KEY) || '0', 10);
      const nextCount = (Number.isFinite(stored) && stored > 0 ? stored : 0) + 1;
      window.localStorage.setItem(VISITOR_KEY, String(nextCount));
      setVisits(nextCount);
    } catch {
      setVisits(1);
    }
  }, []);

  return h(
    'div',
    {
      className:
        'inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs text-slate-200'
    },
    h(Activity, { className: 'h-3.5 w-3.5 text-[#4FD1E8]' }),
    h('span', null, 'Portal Telemetry:'),
    h(
      'span',
      { className: 'font-mono font-bold text-white' },
      visits !== null ? `${visits.toLocaleString()} Session${visits === 1 ? '' : 's'}` : 'Live Global Feed'
    )
  );
}