'use client';

import { useRef } from 'react';
import type block from './schema';
import { SmartLink, type BlockProps } from '../_shared/ui';
import { gsap, useGSAP, MOTION_OK } from '@/lib/gsap';

/** Points in the illustration, as fractions of its width and height. */
const WINDOW = { x: .343, y: .296 };     // the top floor's leftmost window: the building scales around it
const BUILDING = { x: .66, y: .52 };     // roughly the middle of the building (desktop: centred on the hold point)

/** The campus: write-up and facts on the left, the illustration filling the right and fading into the band. */
export default function Campus({ id, props }: BlockProps<typeof block>) {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    const el = root.current!;
    const mm = gsap.matchMedia();
    const art = el.querySelector<HTMLElement>('.campus-art')!;
    const building = art.querySelector<HTMLElement>('.campus-building')!;
    const copy = el.querySelector<HTMLElement>('.campus-copy')!;
    const glow = el.querySelector('.campus-glow')!;
    const lines = Array.from(el.querySelectorAll('.campus-address > *'));
    const lightsOn = { keyframes: [{ opacity: .6, duration: .02 }, { opacity: .2, duration: .02 }, { opacity: 1, duration: .08 }] };

    // arriving: the words and the building rise in
    mm.add(MOTION_OK, () => {
      const st = { trigger: el, start: 'top 75%', once: true };
      gsap.from(copy.children, { y: 24, autoAlpha: 0, duration: .9, ease: 'power3.out', stagger: .1, clearProps: 'transform,opacity,visibility', scrollTrigger: st });
      gsap.from(art, { y: 40, autoAlpha: 0, duration: 1.4, ease: 'power3.out', scrollTrigger: st });
    });

    /*
     * Desktop: leaving the section, it holds in place and plays a scene as you scroll:
     *   1. the words step aside and the warm band fades to the page colour
     *   2. the building swings round in perspective and back, growing to fill most of the frame
     *   3. it pauses: a few windows on the top floor light up and the centre's address rises in beside it
     *   4. the building fades away, and the address scrolls up with the page as the next section arrives
     */
    mm.add(`${MOTION_OK} and (min-width: 960px)`, () => {
      gsap.set(building, { transformOrigin: `${WINDOW.x * 100}% ${WINDOW.y * 100}%`, transformPerspective: 1400 });
      const holdScale = 1.6;
      // how far the building must drift so its middle lands at the hold point once scaled around the window;
      // measured from the layout, so it ignores any drift or scale already applied
      const drift = (axis: 'x' | 'y') => () => {
        const box = el.getBoundingClientRect(), a = art.getBoundingClientRect();
        const g = gsap.getProperty(art, axis) as number;
        const start = axis === 'x' ? a.left - box.left - g + building.offsetLeft : a.top - box.top - g + building.offsetTop;
        const size = axis === 'x' ? building.offsetWidth : building.offsetHeight;
        const o = start + size * WINDOW[axis], p = start + size * BUILDING[axis];
        const target = axis === 'x' ? el.clientWidth * .68 : window.innerHeight * .5;
        return target - (o + holdScale * (p - o));
      };
      gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: el, start: 'top top', end: '+=200%', pin: true, scrub: .8, invalidateOnRefresh: true },
      })
        .to(copy, { autoAlpha: 0, x: -40, duration: .1, ease: 'power1.in' }, 0)
        .to(el, { backgroundColor: '#FAF9F6', borderColor: 'rgba(47,36,130,0)', duration: .35 }, 0)
        .to(art, { '--fade': '0%', duration: .08 }, 0)
        .set(art, { maskImage: 'none', webkitMaskImage: 'none' }, .09)
        .to(building, { rotationY: -38, rotationX: 6, duration: .22, ease: 'sine.inOut' }, .05)
        .to(building, { rotationY: 0, rotationX: 0, duration: .22, ease: 'sine.inOut' }, .27)
        .to(building, { scale: holdScale, duration: .4, ease: 'power2.inOut' }, .1)
        .to(art, { x: drift('x'), y: drift('y'), duration: .4, ease: 'power2.inOut' }, .1)
        .to(glow, lightsOn, .52)
        .to(lines, { autoAlpha: 1, y: 0, duration: .08, stagger: .02, ease: 'power2.out' }, .6)
        .to(art, { autoAlpha: 0, duration: .14, ease: 'power1.in' }, .86);
    });

    /*
     * Phones: no zoom. The photo freezes at the top of the screen, the write-up fades away,
     * the windows light up, and the address takes the write-up's place; then the photo fades
     * and the address scrolls on with the page.
     */
    mm.add(`${MOTION_OK} and (max-width: 959px)`, () => {
      // the address sits exactly where "Our home" begins
      const place = () => el.style.setProperty('--addr-top', `${copy.getBoundingClientRect().top - el.getBoundingClientRect().top}px`);
      gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: el, start: 'top top', end: '+=160%', pin: true, scrub: .8, invalidateOnRefresh: true, onRefresh: place },
      })
        .to(Array.from(copy.children), { autoAlpha: 0, y: -16, duration: .2, stagger: .025, ease: 'power1.in' }, 0)
        .to(el, { backgroundColor: '#FAF9F6', borderColor: 'rgba(47,36,130,0)', duration: .35 }, 0)
        .to(glow, lightsOn, .4)
        .to(lines, { autoAlpha: 1, y: 0, duration: .1, stagger: .025, ease: 'power2.out' }, .52)
        .to(art, { autoAlpha: 0, duration: .14, ease: 'power1.in' }, .86);
      place();
      return () => el.style.removeProperty('--addr-top');
    });
  }, { scope: root });

  return (
    <section ref={root} className="campus" id={id} aria-labelledby={`${id}-title`}>
      <figure className="campus-art">
        <div className="campus-building">
          <img src={props.image.src} alt={props.image.alt} width={props.image.width ?? 1672} height={props.image.height ?? 941} loading="lazy" decoding="async" />
          {/* the lit windows: rays and a soft bloom (both gently breathing) under the glowing panes,
              all cut from the same drawing so they sit exactly on it */}
          <div className="campus-glow" aria-hidden="true">
            {['rays', 'bloom', 'core'].map(l => (
              <img key={l} className={`glow-${l}`} src={`/img/ec-glow-${l}.webp`} alt="" width={props.image.width ?? 1672} height={props.image.height ?? 941} loading="lazy" decoding="async" />
            ))}
          </div>
        </div>
      </figure>
      <div className="campus-address-layer" aria-hidden="true">
        <div className="wrap">
          <address className="campus-address">
            {props.address.map((line, i) => <span key={i}>{line}</span>)}
          </address>
        </div>
      </div>
      <div className="wrap campus-inner">
        <div className="campus-copy">
          <p className="campus-eyebrow">{props.eyebrow}</p>
          <h2 id={`${id}-title`} className="campus-title">{props.title}</h2>
          {props.paragraphs.map((p, i) => <p key={i} className="campus-text">{p}</p>)}
          {props.facts.length > 0 && (
            <dl className="campus-facts">
              {props.facts.map(f => (
                <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>
              ))}
            </dl>
          )}
          <SmartLink className="campus-link" href={props.link.href}>{props.link.label}</SmartLink>
        </div>
      </div>
    </section>
  );
}
