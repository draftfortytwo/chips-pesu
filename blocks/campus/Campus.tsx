'use client';

import { useRef } from 'react';
import type block from './schema';
import { SmartLink, type BlockProps } from '../_shared/ui';
import { gsap, useGSAP, MOTION_OK } from '@/lib/gsap';

/** The campus: write-up and facts on the left, the illustration filling the right and fading into the band. */
export default function Campus({ id, props }: BlockProps<typeof block>) {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    const el = root.current!;
    gsap.matchMedia().add(MOTION_OK, () => {
      const st = { trigger: el, start: 'top 75%', once: true };
      gsap.from(el.querySelectorAll('.campus-copy > *'), { y: 24, autoAlpha: 0, duration: .9, ease: 'power3.out', stagger: .1, clearProps: 'transform,opacity,visibility', scrollTrigger: st });
      gsap.from(el.querySelector('.campus-art img'), { y: 40, autoAlpha: 0, duration: 1.4, ease: 'power3.out', scrollTrigger: st });
      // the building drifts slightly as the band scrolls past
      gsap.to(el.querySelector('.campus-art img'), { yPercent: -4, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  }, { scope: root });

  return (
    <section ref={root} className="campus" id={id} aria-labelledby={`${id}-title`}>
      <figure className="campus-art">
        <img src={props.image.src} alt={props.image.alt} width={props.image.width ?? 1672} height={props.image.height ?? 941} loading="lazy" decoding="async" />
      </figure>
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
