'use client';

import React, { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';

const h = React.createElement;

export default function GlobalClock() {
  const [now, setNow] = useState(null);
  const [zoneLabel, setZoneLabel] = useState('LOCAL');

  useEffect(() => {
    setNow(new Date());
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
      const city = tz.includes('/') ? tz.split('/').pop().replace(/_/g, ' ') : tz;
      if (city) setZoneLabel(city.toUpperCase());
    } catch {
      setZoneLabel('LOCAL');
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
          'hidden xl:flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#0B1E45]/80 border border-[#1E98B0]/40 text-[11px] text-slate-300 shrink-0'
      },
      h(Clock, { className: 'h-3.5 w-3.5 text-[#4FD1E8]' }),
      h('span', null, 'Syncing...')
    );
  }

  const shortDate = now.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short'
  });

  const shortTime = now.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  });

  return h(
    'div',
    {
      title: now.toDateString() + ' (' + zoneLabel + ')',
      className:
        'hidden xl:flex items-center gap-2 px-3 py-1 rounded-xl bg-[#0B1E45]/85 border border-[#1E98B0]/40 leading-tight shrink-0'
    },
    h(Clock, { className: 'h-3.5 w-3.5 text-[#4FD1E8] shrink-0' }),
    h(
      'div',
      { className: 'flex flex-col' },
      h(
        'div',
        { className: 'flex items-center gap-1 text-[10px] font-bold tracking-wider text-[#5CE1E6]' },
        h('span', null, shortDate),
        h('span', { className: 'text-white/40' }, '•'),
        h('span', { className: 'truncate max-w-[68px]' }, zoneLabel)
      ),
      h(
        'span',
        { className: 'font-mono text-xs font-bold text-white tabular-nums' },
        shortTime
      )
    )
  );
}