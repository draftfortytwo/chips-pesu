'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { nav, logo, centre, site } from '@/content/site';
import { Arrow } from './Icons';
import { gsap } from '@/lib/gsap';

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const menuBtn = useRef<HTMLButtonElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  // the sliding pill: sits on the current page's link and slides to a link as soon as it's clicked
  const [clicked, setClicked] = useState<string | null>(null);
  const [pill, setPill] = useState<{ x: number; w: number; on: boolean; snap: boolean }>({ x: 0, w: 0, on: false, snap: true });

  const isCurrent = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));
  // Home is the logo and Contact is the header button, so the inline links skip them
  const inline = nav.filter(n => n.href !== '/' && n.href !== '/contact');

  const target = clicked ?? inline.find(n => isCurrent(n.href))?.href ?? null;

  const placePill = useCallback(() => {
    const navEl = navRef.current;
    const link = target ? navEl?.querySelector<HTMLAnchorElement>(`a[data-href="${target}"]`) : null;
    setPill(p => link
      ? { x: link.offsetLeft, w: link.offsetWidth, on: true, snap: !p.on }   // appears in place, then slides
      : { ...p, on: false });
  }, [target]);

  useLayoutEffect(() => { placePill(); }, [placePill]);
  useEffect(() => {
    window.addEventListener('resize', placePill);
    document.fonts?.ready.then(placePill);
    return () => window.removeEventListener('resize', placePill);
  }, [placePill]);

  // header hides on scroll down, returns on scroll up
  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (y <= 420) { setHidden(false); lastY = y; return; }
      if (Math.abs(y - lastY) < 12) return;
      setHidden(y > lastY);
      lastY = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setOpen(false); setClicked(null); }, [pathname]);

  // mobile menu: lock scroll, focus, Escape, staggered entrance
  useEffect(() => {
    if (!open) { document.body.style.overflow = ''; return; }
    document.body.style.overflow = 'hidden';
    closeBtn.current?.focus();
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches && overlay.current) {
      gsap.fromTo(overlay.current.querySelectorAll('nav a, .btn'), { y: 16, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: .6, ease: 'power3.out', stagger: .045 });
    }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const close = () => { setOpen(false); menuBtn.current?.focus(); };

  const Brand = ({ onClick }: { onClick?: () => void }) => (
    <Link className="brand" href="/" aria-label={`${logo.alt}. Home`} onClick={onClick}>
      <img className="brand-emblem" src={logo.src} alt="" width={logo.w} height={logo.h} />
      <span className="brand-text"><b>{centre.short}</b></span>
    </Link>
  );

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className={`site-header${hidden && !open ? ' is-hidden' : ''}`}>
        <div className="wrap bar">
          <Brand />
          <nav ref={navRef} className="nav" aria-label="Main">
            <span className={`nav-pill${pill.on ? ' is-on' : ''}${pill.snap ? ' is-snap' : ''}`} aria-hidden="true"
              style={{ transform: `translateX(${pill.x}px)`, width: pill.w }} />
            {inline.map(n => (
              <Link key={n.href} href={n.href} data-href={n.href}
                className={target === n.href ? 'is-pilled' : undefined}
                aria-current={isCurrent(n.href) ? 'page' : undefined}
                onClick={e => {
                  setClicked(n.href);
                  // pages not switched on yet: the pill moves, the page stays
                  if (site.homeOnly || site.disabledPages.includes(n.href.replace(/^\//, ''))) e.preventDefault();
                }}>
                {n.label}
              </Link>
            ))}
          </nav>
          <Link className="btn btn--solid btn--orange" href="/contact">Contact us</Link>
          <button ref={menuBtn} className="menu-btn" type="button" aria-label="Open menu" aria-expanded={open} aria-controls="overlay" onClick={() => setOpen(true)}>
            <span />
          </button>
        </div>
      </header>

      <div ref={overlay} className={`overlay${open ? ' is-open' : ''}`} id="overlay" role="dialog" aria-modal="true" aria-label="Menu">
        <div className="top">
          <Brand onClick={() => setOpen(false)} />
          <button ref={closeBtn} className="close" type="button" aria-label="Close menu" onClick={close}>×</button>
        </div>
        <nav aria-label="Main, mobile">
          {nav.map(n => (
            <Link key={n.href} href={n.href} aria-current={isCurrent(n.href) ? 'page' : undefined} onClick={() => setOpen(false)}>{n.label}</Link>
          ))}
        </nav>
        <Link className="btn btn--solid btn--orange" href="/contact" onClick={() => setOpen(false)}>Contact us <Arrow /></Link>
      </div>
    </>
  );
}
