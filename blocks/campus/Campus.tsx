'use client';

import { useRef } from 'react';
import type block from './schema';
import { SmartLink, type BlockProps } from '../_shared/ui';
import { gsap, useGSAP, MOTION_OK } from '@/lib/gsap';

/** Points in the illustration, as fractions of its width and height. */
const WINDOW = { x: .343, y: .296 };     // the top floor's leftmost window: the building scales around it
const BUILDING = { x: .66, y: .52 };     // roughly the middle of the building

/** The campus: write-up and facts on the left, the illustration filling the right and fading into the band. */
export default function Campus({ id, props }: BlockProps<typeof block>) {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    const el = root.current!;
    gsap.matchMedia().add(MOTION_OK, () => {
      const art = el.querySelector<HTMLElement>('.campus-art')!;
      const building = art.querySelector<HTMLElement>('.campus-building')!;
      const st = { trigger: el, start: 'top 75%', once: true };
      gsap.from(el.querySelectorAll('.campus-copy > *'), { y: 24, autoAlpha: 0, duration: .9, ease: 'power3.out', stagger: .1, clearProps: 'transform,opacity,visibility', scrollTrigger: st });
      gsap.from(art, { y: 40, autoAlpha: 0, duration: 1.4, ease: 'power3.out', scrollTrigger: st });

      /*
       * Leaving the section, it holds in place and plays a scene as you scroll:
       *   1. the words step aside and the warm band fades to the page colour
       *   2. the building swings round in perspective and back, growing to fill most of the frame
       *   3. it pauses: a few windows on the top floor light up and the centre's address rises in beside it
       *   4. the building fades away, and the address scrolls up with the page as the next section arrives
       */
      gsap.set(building, { transformOrigin: `${WINDOW.x * 100}% ${WINDOW.y * 100}%`, transformPerspective: 1400 });
      const phone = () => window.innerWidth < 960;
      const holdScale = () => (phone() ? 1.15 : 1.6);
      // How far the building must drift so that `point` lands on `target` once scaled by `scale`
      // around the window. Measured from the layout, so it ignores any drift or scale already applied.
      const drift = (axis: 'x' | 'y', point: { x: number; y: number }, target: () => { x: number; y: number }, scale: () => number) => () => {
        const box = el.getBoundingClientRect(), a = art.getBoundingClientRect();
        const gx = gsap.getProperty(art, 'x') as number, gy = gsap.getProperty(art, 'y') as number;
        const ix = a.left - box.left - gx + building.offsetLeft, iy = a.top - box.top - gy + building.offsetTop;
        const w = building.offsetWidth, h = building.offsetHeight;
        const o = axis === 'x' ? ix + w * WINDOW.x : iy + h * WINDOW.y;
        const p = axis === 'x' ? ix + w * point.x : iy + h * point.y;
        return target()[axis] - (o + scale() * (p - o));
      };
      const holdAt = () => phone()
        ? { x: el.clientWidth * .5, y: window.innerHeight * .32 }
        : { x: el.clientWidth * .68, y: window.innerHeight * .5 };

      const lines = Array.from(el.querySelectorAll('.campus-address > *'));
      gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: el, start: 'top top', end: '+=200%', pin: true, scrub: .8, invalidateOnRefresh: true },
      })
        // 1
        .to(el.querySelector('.campus-copy'), { autoAlpha: 0, x: -40, duration: .1, ease: 'power1.in' }, 0)
        .to(el, { backgroundColor: '#FAF9F6', borderColor: 'rgba(47,36,130,0)', duration: .35 }, 0)
        .to(art, { '--fade': '0%', duration: .08 }, 0)
        .set(art, { maskImage: 'none', webkitMaskImage: 'none' }, .09)
        // 2
        .to(building, { rotationY: -38, rotationX: 6, duration: .22, ease: 'sine.inOut' }, .05)
        .to(building, { rotationY: 0, rotationX: 0, duration: .22, ease: 'sine.inOut' }, .27)
        .to(building, { scale: holdScale, duration: .4, ease: 'power2.inOut' }, .1)
        .to(art, { x: drift('x', BUILDING, holdAt, holdScale), y: drift('y', BUILDING, holdAt, holdScale), duration: .4, ease: 'power2.inOut' }, .1)
        // 3: the lights come on with a flicker, then the address rises in
        .to(el.querySelector('.campus-glow'), { keyframes: [{ opacity: .6, duration: .02 }, { opacity: .2, duration: .02 }, { opacity: 1, duration: .08 }] }, .52)
        .to(lines, { autoAlpha: 1, y: 0, duration: .08, stagger: .02, ease: 'power2.out' }, .6)
        // 4: the building fades away; once the scene lets go, the address scrolls up with the page
        .to(art, { autoAlpha: 0, duration: .14, ease: 'power1.in' }, .86);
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
