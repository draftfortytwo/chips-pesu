import Link from 'next/link';
import { Arrow } from '@/components/Icons';
import SiteLayout from './(site)/layout';

export default function NotFound() {
  // not-found lives at the app root, outside (site), so it adds the header and footer itself
  return (
    <SiteLayout>
    <section className="page-hero" style={{ minHeight: '60vh' }}>
      <div className="wrap">
        <p className="eyebrow">Page not found</p>
        <h1 className="statement">This page <strong>doesn&apos;t exist.</strong></h1>
        <p className="sec-intro">It may have moved, or the link may be mistyped.</p>
        <div style={{ marginTop: 32 }}><Link className="btn btn--solid" href="/">Back to home <Arrow /></Link></div>
      </div>
    </section>
    </SiteLayout>
  );
}
