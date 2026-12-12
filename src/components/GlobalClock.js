'use client';

import React, { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';

const h = React.createElement;

export default function GlobalClock() {
  const [now, setNow] = useState(null);
  const [zoneLabel, setZoneLabel] = useState('Local');

  useEffect(() => {
    setNow(new Date());
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
      const city = tz.includes('/') ? tz.split('/').pop().replace(/_/g, ' ') : tz;
      if (city) setZoneLabel(city);
    } catch {
      setZoneLabel('Local');
    }

    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  if (!now) {
    return h(
      'div',
      {
        className:
          'hidden lg:inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0B1E45]/75 border border-[#1E98B0]/40 text-xs text-slate-200'
      },
      h(Clock, { className: 'h-3.5 w-3.5 text-[#4FD1E8]' }),
      h('span', null, 'Syncing local clock...')
    );
  }

  const formattedDate = now.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });

  const formattedTime = now.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  });

  return h(
    'div',
    {
      title: 'Live local time (' + zoneLabel + ')',
      className:
        'hidden lg:inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#0B1E45]/80 border border-[#1E98B0]/40 text-xs shadow-2xs'
    },
    h(Clock, { className: 'h-3.5 w-3.5 text-[#4FD1E8] shrink-0' }),
    h(
      'div',
      { className: 'flex items-center gap-2 font-medium' },
      h('span', { className: 'text-slate-200' }, formattedDate),
      h('span', { className: 'text-[#1E98B0]' }, '•'),
      h('span', { className: 'font-mono font-bold text-white tabular-nums' }, formattedTime),
      h(
        'span',
        {
          className:
            'text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#1E98B0]/25 text-[#5CE1E6]'
        },
        zoneLabel
      )
    )
  );
}