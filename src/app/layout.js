import React from 'react';
import './globals.css';

const h = React.createElement;

export const metadata = {
  metadataBase: new URL('https://biomedicalintel.vercel.app'),
  manifest: '/manifest.json',
  title: {
    default: 'Biomedical Intel | Global Biomedical Engineering Intelligence & Directory',
    template: '%s | Biomedical Intel'
  },
  description:
    'One Platform. Global Knowledge. Exclusive Focus on Biomedical Engineering — live MedTech news, clinical engineering manuals, open-source software, datasets, and global societies.',
  keywords: [
    'Biomedical Engineering',
    'Clinical Engineering',
    'Healthcare Technology Management',
    'MedTech News',
    'Medical Device Standards',
    'Open Source Biomedical Software',
    'Biomedical Datasets'
  ],
  openGraph: {
    title: 'Biomedical Intel | Global Biomedical Engineering Intelligence',
    description:
      'One Platform. Global Knowledge. Live MedTech news, clinical engineering manuals, open-source software, datasets, and global societies.',
    url: 'https://biomedicalintel.vercel.app',
    siteName: 'Biomedical Intel',
    locale: 'en_US',
    type: 'website'
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Biomedical Intel | Global Biomedical Engineering Intelligence',
    description:
      'One Platform. Global Knowledge. Exclusive Focus on Biomedical Engineering.'
  }
};

export default function RootLayout({ children }) {
  return h(
    'html',
    { lang: 'en' },
    h(
      'body',
      {
        className:
          'bg-[#F4F8FA] text-[#0B1E45] antialiased selection:bg-[#1E98B0] selection:text-white'
      },
      children
    )
  );
}