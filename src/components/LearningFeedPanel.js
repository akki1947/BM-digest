'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { BookOpen, ArrowUpRight, Search, RefreshCw } from 'lucide-react';
import { LEARNING_TRACKS } from '@/lib/feeds/learningFeeds';

const h = React.createElement;

export default function LearningFeedPanel() {
  const [activeTrack, setActiveTrack] = useState(LEARNING_TRACKS[0].id);
  const [query, setQuery] = useState('');
  const [buckets, setBuckets] = useState({});
  const [loading, setLoading] = useState(true);

  async function loadFeeds() {
    setLoading(true);
    try {
      const res = await fetch('/api/learning-feed');
      if (res.ok) {
        const data = await res.json();
        setBuckets(data && data.buckets ? data.buckets : {});
      }
    } catch {
      setBuckets({});
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadFeeds();
  }, []);

  const trackItems = useMemo(() => {
    const list = Array.isArray(buckets[activeTrack]) ? buckets[activeTrack] : [];
    const q = query.trim().toLowerCase();
    if (!q) {
      return list;
    }
    return list.filter((item) => {
      const hay = (item.title + ' ' + item.summary + ' ' + item.source).toLowerCase();
      return hay.includes(q);
    });
  }, [buckets, activeTrack, query]);

  return h(
    'section',
    { className: 'bg-white border border-slate-200/85 rounded-2xl p-6 space-y-5 shadow-2xs' },
    h(
      'div',
      { className: 'flex flex-col sm:flex-row sm:items-center justify-between gap-3' },
      h(
        'div',
        { className: 'flex items-center gap-2.5' },
        h(BookOpen, { className: 'h-5 w-5 text-[#1E98B0] shrink-0' }),
        h(
          'h2',
          { className: 'text-lg font-extrabold text-[#0B1E45] tracking-tight whitespace-nowrap' },
          'Live Biomedical Learning Stream'
        )
      ),
      h(
        'button',
        {
          type: 'button',
          onClick: loadFeeds,
          className:
            'inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-slate-200 text-xs font-bold text-[#0B1E45] hover:border-[#1E98B0] cursor-pointer self-start sm:self-auto'
        },
        h(RefreshCw, { className: 'h-3.5 w-3.5' }),
        h('span', null, 'Refresh')
      )
    ),
    h(
      'div',
      { className: 'flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap' },
      ...LEARNING_TRACKS.map((track) => {
        const count = Array.isArray(buckets[track.id]) ? buckets[track.id].length : 0;
        const selected = activeTrack === track.id;
        return h(
          'button',
          {
            key: track.id,
            type: 'button',
            onClick: () => setActiveTrack(track.id),
            className:
              'inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-semibold border whitespace-nowrap shrink-0 cursor-pointer transition-colors ' +
              (selected
                ? 'bg-[#0B1E45] text-white border-[#0B1E45]'
                : 'bg-white text-slate-600 border-slate-200 hover:border-[#1E98B0] hover:text-[#0B1E45]')
          },
          h('span', null, track.label),
          h(
            'span',
            {
              className:
                'text-[11px] font-bold px-1.5 rounded-full ' +
                (selected ? 'bg-white/15 text-[#4FD1E8]' : 'bg-slate-100 text-slate-500')
            },
            count
          )
        );
      })
    ),
    h(
      'div',
      { className: 'relative' },
      h(Search, { className: 'h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2' }),
      h('input', {
        type: 'search',
        value: query,
        onChange: (e) => setQuery(e.target.value),
        placeholder: 'Search within selected track...',
        className:
          'w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs text-[#0B1E45] focus:outline-none focus:border-[#1E98B0]'
      })
    ),
    loading
      ? h('p', { className: 'text-xs text-slate-500 py-4' }, 'Loading feed items...')
      : trackItems.length === 0
      ? h('p', { className: 'text-xs text-slate-500 py-4' }, 'No matching items in this track.')
      : h(
          'div',
          { className: 'grid grid-cols-1 md:grid-cols-2 gap-4' },
          ...trackItems.map((item, idx) =>
            h(
              'a',
              {
                key: item.url + '-' + idx,
                href: item.url,
                target: '_blank',
                rel: 'noopener noreferrer',
                className:
                  'group flex flex-col justify-between p-5 rounded-xl border border-slate-200/85 hover:border-[#1E98B0] bg-[#F4F8FA]/40 hover:bg-white transition-all'
              },
              h(
                'div',
                { className: 'space-y-2' },
                h('div', { className: 'text-[11px] font-bold text-[#1E98B0]' }, item.source),
                h(
                  'h3',
                  { className: 'text-sm font-bold text-[#0B1E45] group-hover:text-[#1E98B0] leading-snug' },
                  item.title
                ),
                item.summary
                  ? h('p', { className: 'text-xs text-slate-600 leading-relaxed' }, item.summary)
                  : null
              ),
              h(
                'div',
                { className: 'flex items-center justify-between pt-3 mt-4 border-t border-slate-200/60' },
                h(
                  'span',
                  { className: 'text-[11px] text-slate-400' },
                  item.pubDate ? item.pubDate.slice(0, 16) : 'Recent'
                ),
                h(
                  'span',
                  { className: 'inline-flex items-center gap-1 text-xs font-bold text-[#0B1E45] group-hover:text-[#1E98B0]' },
                  'Open',
                  h(ArrowUpRight, { className: 'h-3.5 w-3.5' })
                )
              )
            )
          )
        )
  );
}