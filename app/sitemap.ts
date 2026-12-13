export const dynamic = 'force-static';

import type { MetadataRoute } from 'next';
import { content } from '@/lib/content';
import { SITE_URL } from '@/lib/seo';

/** /sitemap.xml: every built page. Pages not built yet join once they have content. */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const pages = content.pageSlugs().filter(s => s !== 'home');
  return [
    { url: SITE_URL, lastModified: now, changeFrequency: 'weekly', priority: 1 },
    ...pages.map(s => ({ url: `${SITE_URL}/${s}`, lastModified: now, changeFrequency: 'weekly' as const, priority: 0.7 })),
  ];
}
