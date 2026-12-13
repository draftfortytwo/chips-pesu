import Link from 'next/link';
import { centre, contact, nav, logo } from '@/content/site';
import { Arrow } from './Icons';

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="foot-grid">
          <div className="foot-brand">
            <Link className="foot-logo" href="/" aria-label={`${logo.alt}. Home`}>
              <img src={logo.src} alt="" width={logo.w} height={logo.h} />
              <b>{centre.short}</b>
            </Link>
            <p>{centre.fullName}, {centre.university}.</p>
          </div>
          <nav className="foot-col" aria-label="Footer">
            <h4>Explore</h4>
            <ul>
              {nav.filter(n => n.href !== '/').map(n => <li key={n.href}><Link href={n.href}>{n.label}</Link></li>)}
            </ul>
          </nav>
          <div className="foot-col">
            <h4>Find us</h4>
            <address>{contact.address}</address>
            <a className="foot-mail" href={`mailto:${contact.email}`}>{contact.email}</a>
          </div>
        </div>
        <div className="foot-base">
          <span>© {year} {centre.short}, {centre.university}</span>
          <a href="#main" className="to-top">Back to top <Arrow /></a>
        </div>
      </div>
    </footer>
  );
}
