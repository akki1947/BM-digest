'use client';

import React, { useState, useEffect } from 'react';
import { Users } from 'lucide-react';

const h = React.createElement;

export default function VisitorCounter() {
  const [visits, setVisits] = useState(null);

  useEffect(() => {
    let active = true;

    async function trackVisit() {
      const sessionKey = 'biomedical_intel_session_counted';
      const localBackupKey = 'biomedical_intel_local_visits';
      const alreadyCounted = sessionStorage.getItem(sessionKey) === '1';

      const endpoint = alreadyCounted
        ? 'https://counterapi.dev'
        : 'https://counterapi.dev';

      try {
        const res = await fetch(endpoint, { cache: 'no-store' });
        if (!res.ok) throw new Error('Counter service unavailable');
        const data = await res.json();
        const countValue = typeof data.count === 'number' ? data.count : 1;

        sessionStorage.setItem(sessionKey, '1');
        localStorage.setItem(localBackupKey, String(countValue));
        if (active) setVisits(countValue);
      } catch {
        const stored = parseInt(localStorage.getItem(localBackupKey) || '100', 10);
        const nextVal = alreadyCounted ? stored : stored + 1;
        sessionStorage.setItem(sessionKey, '1');
        localStorage.setItem(localBackupKey, String(nextVal));
        if (active) setVisits(nextVal);
      }
    }

    trackVisit();
    return () => {
      active = false;
    };
  }, []);

  return h(
    'div',
    {
      className:
        'inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0B1E45]/80 border border-[#1E98B0]/40 text-xs text-slate-200 mt-2'
    },
    h('span', { className: 'h-2 w-2 rounded-full bg-[#4FD1E8] animate-pulse' }),
    h(Users, { className: 'h-3.5 w-3.5 text-[#4FD1E8]' }),
    h('span', { className: 'text-slate-300' }, 'Total Visitors:'),
    h(
      'span',
      { className: 'font-mono font-bold text-white tabular-nums' },
      visits !== null ? visits.toLocaleString() : '...'
    )
  );
}