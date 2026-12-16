import React from 'react';
import { getAggregatedFeed } from '@/lib/aggregator';
import softwareItems from '@/data/software.json';
import projectsItems from '@/data/projects.json';
import societies from '@/data/societies.json';
import learningItems from '@/data/learning.json';
import PortalWorkspace from '@/components/PortalWorkspace';
import VisitorCounter from '@/components/VisitorCounter';
import { Plus, Leaf, ShieldCheck } from 'lucide-react';

const h = React.createElement;

export const revalidate = 180;

export default async function HomePage() {
  const initialNews = await getAggregatedFeed();

  return h(
    'div',
    { className: 'min-h-screen flex flex-col bg-[#F4F8FA]' },
    h(
      'main',
      { className: 'flex-1 flex flex-col' },
      h(PortalWorkspace, {
        initialNews: initialNews,
        directoryItems: [],
        softwareItems: softwareItems,
        projectsItems: projectsItems,
        societies: societies,
        learningItems: learningItems
      })
    ),
    h(
      'footer',
      { id: 'methodology', className: 'kliniko-gradient text-white mt-16 border-t border-white/15' },
      h(
        'div',
        {
          className:
            'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 text-xs'
        },
        h(
          'div',
          { className: 'space-y-2 shrink-0' },
          h(
            'div',
            { className: 'flex items-center gap-2.5' },
            h(
              'div',
              { className: 'relative h-8 w-8 flex items-center justify-center shrink-0' },
              h(Plus, { className: 'h-7 w-7 text-[#1E98B0]', strokeWidth: 3 }),
              h(Leaf, {
                className:
                  'h-3.5 w-3.5 text-[#4B56D2] fill-[#4B56D2] absolute bottom-0 right-0'
              })
            ),
            h(
              'span',
              { className: 'text-lg font-extrabold tracking-tight' },
              h('span', { className: 'text-white' }, 'Biomedical '),
              h('span', { className: 'text-[#4FD1E8]' }, 'Intel')
            )
          ),
          h(
            'p',
            { className: 'text-slate-300' },
            '© 2026 Biomedical Intel. All rights reserved.'
          ),
          h(VisitorCounter)
        ),
        h(
          'div',
          { className: 'space-y-1.5 max-w-2xl' },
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
        )
      )
    )
  );
}