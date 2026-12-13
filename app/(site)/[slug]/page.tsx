import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { comingSoon } from '@/content/site';
import { Arrow } from '@/components/Icons';
import PageReveal from '@/components/PageReveal';
import { RenderBlocks } from '@draft42/convergence-kit/react';
import { content } from '@/lib/content';
import { pageMeta } from '@/lib/seo';
import renderers from '@/blocks/renderers';

type Params = { slug: string };

export const dynamicParams = false;

/** The home page is served at / (app/(site)/page.tsx), not at /home. */
const HOME = 'home';
const pageSlugs = () => content.pageSlugs().filter(s => s !== HOME);

/** Pages made of blocks (content/pages/*.json), then the planned pages that aren't built yet. */
export function generateStaticParams(): Params[] {
  const built = pageSlugs();
  return [...built, ...Object.keys(comingSoon).filter(s => !built.includes(s))].map(slug => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  if (pageSlugs().includes(slug)) {
    const page = content.page(slug);
    return pageMeta({ title: page.title, description: page.description, path: `/${slug}` });
  }
  // pages not built yet stay out of search until they have real content
  const page = comingSoon[slug];
  return page ? pageMeta({ title: page.title, description: page.intro, path: `/${slug}`, noindex: true }) : {};
}

export default async function SlugPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  if (pageSlugs().includes(slug)) {
    const page = content.page(slug);
    const globals = Object.fromEntries(page.blocks.flatMap(b => Object.entries(content.globalsFor(b.type))));
    return (
      <PageReveal>
        <RenderBlocks blocks={page.blocks} renderers={renderers} globals={globals} />
      </PageReveal>
    );
  }
  return <ComingSoon slug={slug} />;
}

/** Placeholder for pages that are planned but not built yet. */
function ComingSoon({ slug }: { slug: string }) {
  const page = comingSoon[slug];
  if (!page) notFound();

  return (
    <PageReveal>
      <section className="page-hero">
        <div className="wrap">
          <p className="eyebrow" data-reveal>Coming soon</p>
          <h1 className="statement" data-reveal>{page.title}</h1>
          <p className="sec-intro" data-reveal>{page.intro}</p>
        </div>
      </section>
      <section className="band" style={{ background: 'var(--ivory)' }}>
        <div className="wrap">
          <div className="soon-panel" data-reveal>
            <div>
              <h2>This page is being prepared</h2>
              <p>In the meantime, the home page has an overview of the centre.</p>
            </div>
            <Link className="btn btn--solid" href="/">Back to home <Arrow /></Link>
          </div>
        </div>
      </section>
    </PageReveal>
  );
}
