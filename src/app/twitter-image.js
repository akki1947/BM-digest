import React from 'react';
import { ImageResponse } from 'next/og';

export const alt = 'Biomedical Intel - Global Biomedical Engineering Intelligence & Directory';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const h = React.createElement;

const PILLS = [
  'Spotlight & MedTech News',
  'Equipment & Standards',
  'Open-Source Software',
  'Datasets & Hiring'
];

export default function OpenGraphImage() {
  return new ImageResponse(
    h(
      'div',
      {
        style: {
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '56px 64px',
          background: 'linear-gradient(135deg, #07132B 0%, #0B1E45 48%, #0E3A47 100%)',
          color: '#FFFFFF',
          fontFamily: 'sans-serif'
        }
      },

      // Top Header Row: Logo Emblem + URL Badge
      h(
        'div',
        {
          style: {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%'
          }
        },
        h(
          'div',
          { style: { display: 'flex', alignItems: 'center', gap: '18px' } },
          h(
            'div',
            {
              style: {
                width: '64px',
                height: '64px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: '#0B1E45',
                borderRadius: '16px',
                border: '2px solid #4FD1E8'
              }
            },
            h(
              'svg',
              { width: '42', height: '42', viewBox: '0 0 44 44', fill: 'none' },
              h('rect', { x: '18', y: '5', width: '8', height: '34', rx: '3', fill: '#4FD1E8' }),
              h('rect', { x: '5', y: '18', width: '34', height: '8', rx: '3', fill: '#1E98B0' }),
              h('circle', { cx: '34', cy: '34', r: '6', fill: '#4B56D2' })
            )
          ),
          h(
            'div',
            { style: { display: 'flex', fontSize: '36px', fontWeight: 800, letterSpacing: '-0.5px' } },
            h('span', { style: { color: '#FFFFFF' } }, 'Biomedical '),
            h('span', { style: { color: '#4FD1E8' } }, 'In'),
            h('span', { style: { color: '#FFFFFF' } }, 'tel')
          )
        ),
        h(
          'div',
          {
            style: {
              display: 'flex',
              alignItems: 'center',
              padding: '10px 22px',
              borderRadius: '999px',
              background: 'rgba(30, 152, 176, 0.2)',
              border: '1px solid rgba(79, 209, 232, 0.5)',
              color: '#5CE1E6',
              fontSize: '20px',
              fontWeight: 700
            }
          },
          'biomedicalintel.vercel.app'
        )
      ),

      // Center Title + Tagline + ECG Waveform Accent
      h(
        'div',
        {
          style: {
            display: 'flex',
            flexDirection: 'column',
            gap: '18px',
            marginTop: '12px'
          }
        },
        h(
          'div',
          {
            style: {
              display: 'flex',
              flexDirection: 'column',
              fontSize: '58px',
              fontWeight: 800,
              lineHeight: 1.12,
              letterSpacing: '-1px'
            }
          },
          h('span', null, 'One Platform. Global Knowledge.'),
          h(
            'span',
            { style: { color: '#4FD1E8', fontSize: '44px', marginTop: '6px' } },
            'Exclusive Focus on Biomedical Engineering'
          )
        ),
        h(
          'div',
          {
            style: {
              display: 'flex',
              fontSize: '24px',
              color: '#CBD5E1',
              maxWidth: '940px',
              lineHeight: 1.4
            }
          },
          'Real-time MedTech intelligence, safety alerts, clinical engineering manuals, open-source software, datasets, and global societies.'
        ),
        // Crisp SVG ECG Trace Divider
        h(
          'svg',
          { width: '1072', height: '54', viewBox: '0 0 1072 54', fill: 'none' },
          h('path', {
            d: 'M0 32 H260 L278 24 L292 32 H320 L334 6 L348 48 L362 20 L374 32 H680 L698 24 L712 32 H740 L754 6 L768 48 L782 20 L794 32 H1072',
            stroke: '#4FD1E8',
            strokeWidth: '3',
            strokeLinecap: 'round',
            strokeLinejoin: 'round'
          })
        )
      ),

      // Bottom Domain Pills
      h(
        'div',
        { style: { display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' } },
        ...PILLS.map((label) =>
          h(
            'div',
            {
              key: label,
              style: {
                display: 'flex',
                alignItems: 'center',
                padding: '10px 20px',
                borderRadius: '12px',
                background: 'rgba(11, 30, 69, 0.9)',
                border: '1px solid rgba(79, 209, 232, 0.35)',
                color: '#E2E8F0',
                fontSize: '19px',
                fontWeight: 700
              }
            },
            label
          )
        )
      )
    ),
    { ...size }
  );
}