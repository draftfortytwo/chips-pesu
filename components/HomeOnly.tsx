'use client';

import { useEffect } from 'react';
import { site } from '@/content/site';

/**
 * Quietly switches off links without changing how they look:
 * - site.homeOnly: every link to another page on this site does nothing
 * - site.disabledPages: links to those pages do nothing
 * Links within the current page and links to other sites still work.
 */
export default function HomeOnly() {
  useEffect(() => {
    const off = new Set(site.disabledPages.map(slug => `/${slug}`));
    if (!site.homeOnly && !off.size) return;
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!a || a.closest('.nav')) return;   // the header menu handles its own links (the pill still moves)
      const url = new URL(a.href, location.href);
      const path = url.pathname.replace(/\/$/, '') || '/';
      if (url.origin === location.origin && ((site.homeOnly && path !== '/') || off.has(path))) {
        e.preventDefault();
        e.stopPropagation(); // stops Next's link handler too
      }
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);
  return null;
}
