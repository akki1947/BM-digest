'use client';

import { useEffect } from 'react';

const STORAGE_KEY = 'biomedical_intel_swr_feed_v1';

export default function PwaSwrBridge({ initialItems = [], onFeedUpdate }) {
  useEffect(() => {
    if (typeof window === 'undefined') return;

    // 1. Register Offline PWA Service Worker
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }

    // 2. Hydrate from localStorage SWR cache if SSR returned empty
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.items) && parsed.items.length > 0 && initialItems.length === 0) {
          onFeedUpdate(parsed.items);
        }
      } else if (initialItems.length > 0) {
        window.localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ items: initialItems, savedAt: Date.now() })
        );
      }
    } catch {}

    // 3. Post-mount background SWR revalidation from CDN-cached /api/feed
    let active = true;
    fetch('/api/feed')
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (!active || !payload || !Array.isArray(payload.items) || payload.items.length === 0) {
          return;
        }
        onFeedUpdate(payload.items);
        try {
          window.localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({ items: payload.items, savedAt: Date.now() })
          );
        } catch {}
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  return null;
}