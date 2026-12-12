import React from 'react';
import { getAggregatedFeed } from '@/lib/aggregator';
import directoryItems from '@/data/directory.json';
import PortalWorkspace from '@/components/PortalWorkspace';
import { Plus, Leaf, ShieldCheck, Globe2, Search } from 'lucide-react';

const h = React.createElement;

export const revalidate = 21600;

export default async function HomePage() {
  const initialNews = await getAggregatedFeed();

  return h(
    'div',
    { className: 'min-h-screen flex flex-col bg-[#F4F8FA]' },

    // Kliniko Exact Teal-to-Blue Gradient Header
    h(
      'header',
      {
        className: 'sticky top-0 z-30 kliniko-gradient text-white shadow-md border-b border-white/10'
      },
      h(
        'div',
        {
          className:
            'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-4'
        },

        // Kliniko Medical Cross + Leaf Emblem & Brand Name
        h(
          'a',
          { href: '#', className: 'flex items-center gap-3 min-w-0' },
          h(
            'div',
            { className: 'relative h-10 w-10 flex items-center justify-center shrink-0' },
            h(Plus, { className: 'h-9 w-9 text-[#1E98B0] stroke-[3]' }),
            h(Leaf, {
              className:
                'h-4 w-4 text-[#4B56D2] fill-[#4B56D2] absolute bottom-0.5 right-0.5'
            })
          ),
          h(
            'div',
            { className: 'truncate' },
            h(
              'div',
              { className: 'text-xl sm:text-2xl font-extrabold tracking-tight leading-none' },
              h('span', { className: 'text-white' }, 'Biomedical '),
              h('span', { className: 'text-[#1E98B0]' }, 'In'),
              h('span', { className: 'text-white' }, 'tel')
            ),
            h(
              'p',
              { className: 'hidden sm:block text-[11px] text-slate-200 mt-1 truncate' },
              'One Platform. Global Knowledge.'
            )
          )
        ),

        // Kliniko Navigation Links with Active Deep Navy Block (#0B1E45)
        h(
          'nav',
          { className: 'hidden md:flex items-stretch h-full text-sm font-semibold' },
          h(
            'a',
            {
              href: '#',
              className: 'bg-[#0B1E45] text-white px-5 flex items-center transition'
            },
            'Home'
          ),
          h(
            'a',
            {
              href: '#workspace',
              className: 'text-white/90 hover:text-white px-5 flex items-center transition'
            },
            'Intelligence'
          ),
          h(
            'a',
            {
              href: '#workspace',
              className: 'text-white/90 hover:text-white px-5 flex items-center transition'
            },
            'Directory'
          ),
          h(
            'a',
            {
              href: '#methodology',
              className: 'text-white/90 hover:text-white px-5 flex items-center transition'
            },
            'Policy'
          )
        ),

        // Kliniko Right Action Cluster
        h(
          'div',
          { className: 'flex items-center gap-3 shrink-0' },
          h(
            'a',
            {
              href: '#workspace',
              'aria-label': 'Jump to search',
              className:
                'h-10 w-10 rounded-full bg-[#0C234B] hover:bg-[#0B1E45] flex items-center justify-center text-[#1E98B0] transition'
            },
            h(Search, { className: 'h-4 w-4' })
          ),
          h(
            'a',
            {
href: 'github.com',
target: '_blank',
rel: 'noopener noreferrer',
className:
'inline-flex items-center justify-center px-5 sm:px-6 py-2.5 rounded-full bg-[#1E98B0] hover:bg-[#167E93] text-white text-xs sm:text-sm font-semibold shadow-sm transition'
},
'Submit Source'
)
)
)
),
// Main Workspace
h(
'main',
{ className: 'flex-1' },
h(PortalWorkspace, {
initialNews: initialNews,
directoryItems: directoryItems
})
),
// Kliniko Matching Teal-to-Blue Gradient Footer
h(
'footer',
{ id: 'methodology', className: 'kliniko-gradient text-white mt-16 border-t border-white/15' },
h(
'div',
{
className:
'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-3 gap-8 text-xs'
},
// Column 1: Brand & Mission
h(
'div',
{ className: 'space-y-3' },
h(
'div',
{ className: 'flex items-center gap-2.5' },
h(
'div',
{ className: 'relative h-8 w-8 flex items-center justify-center shrink-0' },
h(Plus, { className: 'h-7 w-7 text-[#1E98B0] stroke-[3]' }),
h(Leaf, {
className:
'h-3.5 w-3.5 text-[#4B56D2] fill-[#4B56D2] absolute bottom-0 right-0'
})
),
h(
'span',
{ className: 'text-lg font-extrabold tracking-tight' },
h('span', { className: 'text-white' }, 'Biomedical '),
h('span', { className: 'text-[#1E98B0]' }, 'In'),
h('span', { className: 'text-white' }, 'tel')
)
),
h(
'p',
{ className: 'text-slate-200 leading-relaxed' },
'Independent international biomedical engineering aggregator, clinical engineering knowledge index, and healthcare technology management resource ecosystem.'
)
),
// Column 2: Attribution & Copyright Policy
h(
'div',
{ className: 'space-y-2' },
h(
'div',
{ className: 'flex items-center gap-1.5 font-bold text-sm text-white' },
h(ShieldCheck, { className: 'h-4 w-4 text-[#4FD1E8]' }),
h('span', null, 'Editorial & Copyright Policy')
),
h(
'p',
{ className: 'text-slate-200 leading-relaxed' },
'All aggregated headlines, summaries, and directory links route directly to their original publishers. Copyrighted articles, standards, and technical manuals remain the sole property of their respective authors and organizations.'
)
),
// Column 3: Global Status
h(
'div',
{ className: 'space-y-2 md:text-right' },
h(
'div',
{ className: 'inline-flex items-center gap-1.5 font-bold text-sm text-white' },
h(Globe2, { className: 'h-4 w-4 text-[#4FD1E8]' }),
h('span', null, 'Global Open Architecture')
),
h(
'p',
{ className: 'text-slate-200' },
'Zero-Cost Open Knowledge Platform • v0.3.0'
),
h(
'p',
{ className: 'text-slate-300' },
'© 2026 Biomedical Intel. All rights reserved.'
)
)
)
)
);
}