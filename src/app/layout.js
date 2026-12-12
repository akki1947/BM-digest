import React from 'react';
import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const h = React.createElement;

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap'
});

export const metadata = {
  title: 'Biomedical Intel | Global Biomedical Engineering Intelligence & Directory',
  description:
    'Independent international biomedical engineering aggregator, clinical engineering knowledge directory, medical device regulations, and open-access research hub.'
};

export const viewport = {
  width: 'device-width',
  initialScale: 1
};

export default function RootLayout({ children }) {
  return h(
    'html',
    { lang: 'en', className: jakarta.className },
    h('body', { className: 'antialiased bg-[#F4F8FA] text-[#0B1E45]' }, children)
  );
}