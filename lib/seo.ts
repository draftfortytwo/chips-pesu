import type { Metadata } from 'next';
import { centre } from '@/content/site';

/** The site's one official address (to confirm once the domain is set). Every page names its URL here as canonical. */
export const SITE_URL = 'https://chips.pes.edu';

/** Google Search Console "HTML tag" verification code (just the content value). Leave empty until there is one. */
export const GOOGLE_VERIFICATION = '';

export const SITE_NAME = `${centre.short}, ${centre.university}`;

export const HOME_TITLE = `${centre.short} | Heterogeneous Computing, FPGA and RISC-V Research | PES University`;

export const HOME_DESCRIPTION =
  `The ${centre.fullName} at ${centre.university}, Bengaluru: research on CPUs, GPUs and FPGAs working together, ` +
  `and the design-automation tools that map applications onto them.`;

export const OG_IMAGE = { url: '/img/chips-logo.png', width: 256, height: 249, alt: SITE_NAME };

/** Metadata for one page: title, description, canonical address and link preview. */
export function pageMeta({ title, description, path, noindex }: { title: string; description?: string; path: string; noindex?: boolean }): Metadata {
  const fullTitle = path === '/' ? title : `${title} · ${SITE_NAME}`;
  return {
    title: path === '/' ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: { type: 'website', siteName: SITE_NAME, locale: 'en_IN', url: path, title: fullTitle, description, images: [OG_IMAGE] },
    twitter: { card: 'summary', title: fullTitle, description, images: [OG_IMAGE.url] },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  };
}
