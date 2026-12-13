import { RenderBlocks } from '@draft42/convergence-kit/react';
import { content } from '@/lib/content';
import renderers from '@/blocks/renderers';
import IntroSplash from '@/components/IntroSplash';
import { centre, contact } from '@/content/site';
import { pageMeta, HOME_TITLE, HOME_DESCRIPTION, SITE_URL } from '@/lib/seo';

export const metadata = pageMeta({ title: HOME_TITLE, description: HOME_DESCRIPTION, path: '/' });

/** What search engines read about the centre: a research organisation within PES University. */
function orgJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'ResearchOrganization',
    name: centre.fullName,
    alternateName: centre.short,
    description: HOME_DESCRIPTION,
    url: SITE_URL,
    email: contact.email,
    parentOrganization: { '@type': 'CollegeOrUniversity', name: centre.university, url: 'https://pes.edu' },
    address: { '@type': 'PostalAddress', streetAddress: 'Hosur Road, Electronic City', addressLocality: 'Bengaluru', addressRegion: 'Karnataka', postalCode: '560100', addressCountry: 'IN' },
  };
}

/** The home page: content/pages/home.json. (Its sections animate themselves, so no PageReveal wrapper.) */
export default function Home() {
  const page = content.page('home');
  const globals = Object.fromEntries(page.blocks.flatMap(b => Object.entries(content.globalsFor(b.type))));
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd()) }} />
      <IntroSplash />
      <RenderBlocks blocks={page.blocks} renderers={renderers} globals={globals} />
    </>
  );
}
