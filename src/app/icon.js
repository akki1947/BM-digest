import React from 'react';
import { ImageResponse } from 'next/og';

export const size = { width: 64, height: 64 };
export const contentType = 'image/png';

const h = React.createElement;

export default function Icon() {
  return new ImageResponse(
    h(
      'div',
      {
        style: {
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #0B1E45 0%, #0E3A47 100%)',
          borderRadius: '16px',
          border: '2px solid #1E98B0'
        }
      },
      h(
        'svg',
        {
          width: '44',
          height: '44',
          viewBox: '0 0 44 44',
          fill: 'none'
        },
        h('rect', { x: '18', y: '5', width: '8', height: '34', rx: '3', fill: '#4FD1E8' }),
        h('rect', { x: '5', y: '18', width: '34', height: '8', rx: '3', fill: '#1E98B0' }),
        h('circle', { cx: '34', cy: '34', r: '6', fill: '#4B56D2' })
      )
    ),
    { ...size }
  );
}