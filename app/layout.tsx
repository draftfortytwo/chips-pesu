import type { Metadata, Viewport } from 'next';
import '@fontsource/roboto/300.css';
import '@fontsource/roboto/400.css';
import '@fontsource/roboto/500.css';
import '@fontsource/roboto/600.css';
import '@fontsource/roboto/700.css';
import '@fontsource/roboto/900.css';
import './globals.css';
import { SITE_URL, SITE_NAME, HOME_DESCRIPTION, OG_IMAGE, GOOGLE_VERIFICATION } from '@/lib/seo';
import { intro } from '@/content/site';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_NAME, template: `%s · ${SITE_NAME}` },
  description: HOME_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: ['CHIPS', 'PES University', 'heterogeneous computing', 'FPGA', 'GPU', 'RISC-V', 'computer architecture', 'VLSI', 'design automation', 'Bengaluru'],
  icons: { icon: '/img/chips-logo.png' },
  openGraph: { type: 'website', siteName: SITE_NAME, locale: 'en_IN', images: [OG_IMAGE] },
  ...(GOOGLE_VERIFICATION ? { verification: { google: GOOGLE_VERIFICATION } } : {}),
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#FAF9F6' };

// Before first paint: hides the animated hero parts so they don't flash before
// GSAP reveals them, and on the home page turns on the opening screen once per
// browser session. Both are skipped for reduced motion, and both switch off on
// a timer as a safety net if scripts fail to load.
const introMs = (intro.seconds + 4) * 1000;
const motionFlag = `(function(){try{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;var d=document.documentElement,t=4000;d.classList.add('js-motion');var seen=false;try{seen=sessionStorage.getItem('chips-intro-seen')}catch(e){}if(location.pathname==='/'&&!seen){d.setAttribute('data-intro','on');t=${introMs};setTimeout(function(){d.removeAttribute('data-intro')},${introMs})}setTimeout(function(){d.classList.remove('js-motion')},t)}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: motionFlag }} />
      </head>
      {/* the site chrome (header, footer) is in app/(site)/layout.tsx, so the editor's preview route renders without it */}
      <body>{children}</body>
    </html>
  );
}
