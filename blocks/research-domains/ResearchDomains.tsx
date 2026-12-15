'use client';

import { useRef } from 'react';
import type block from './schema';
import type { BlockProps } from '../_shared/ui';
import { gsap, useGSAP, MOTION_OK, NO_HOVER, activateOnScroll } from '@/lib/gsap';

type Icon = 'fabric' | 'riscv' | 'power' | 'memory' | 'automation' | 'signal';

/** Line icons on a 40 × 40 grid, drawn in the card's colour. On hover, shapes marked "f" fill solid and details marked "d" turn white. */
function DomainIcon({ kind }: { kind: Icon }) {
  return (
    <svg className="rd-icon" viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {kind === 'fabric' && (<>
        {[0, 1, 2].flatMap(r => [0, 1, 2].map(c => <rect key={`${r}${c}`} className="f" x={6 + c * 10} y={6 + r * 10} width={7} height={7} rx={1.2} />))}
        <path d="M13 9.5h3M23 19.5h3M19.5 13v3M9.5 23v3" />
      </>)}
      {kind === 'riscv' && (<>
        <rect className="f" x={10} y={10} width={20} height={20} rx={2.5} />
        <path d="M15 4v6M20 4v6M25 4v6M15 30v6M20 30v6M25 30v6M4 15h6M4 20h6M4 25h6M30 15h6M30 20h6M30 25h6" />
        <path className="d" d="M15.5 24.5v-9h4a2.5 2.5 0 010 5h-4M19.5 20.5l4 4" />
      </>)}
      {kind === 'power' && (<>
        <path className="f" d="M22 5L11 22h8l-2 13 12-18h-8z" />
      </>)}
      {kind === 'memory' && (<>
        <path className="f" d="M20 6l14 7-14 7-14-7z" />
        <path d="M6 20l14 7 14-7M6 27l14 7 14-7" />
      </>)}
      {kind === 'automation' && (<>
        <path d="M12.5 10h15M10.8 13l7.4 14M29.2 13l-7.4 14" />
        <circle className="f" cx={9} cy={10} r={3.5} /><circle className="f" cx={31} cy={10} r={3.5} /><circle className="f" cx={20} cy={30} r={3.5} />
      </>)}
      {kind === 'signal' && (<>
        <rect className="f" x={4} y={8} width={32} height={24} rx={4} />
        <path className="d" d="M8 20h4l3-7 4 14 4-16 3 9h6" />
      </>)}
    </svg>
  );
}

/** The research areas: a heading pair, then a grid of cards in the PES navy and orange, alternately. */
export default function ResearchDomains({ id, props }: BlockProps<typeof block>) {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    const el = root.current!;
    const mm = gsap.matchMedia();
    // on touch screens each card takes its hover look as it passes the middle of the screen
    mm.add(NO_HOVER, () => activateOnScroll(Array.from(el.querySelectorAll('.rd-card'))));
    mm.add(MOTION_OK, () => {
      gsap.from(el.querySelectorAll('.rd-head > *'), { y: 24, autoAlpha: 0, duration: .9, ease: 'power3.out', stagger: .1, clearProps: 'transform,opacity,visibility',
        scrollTrigger: { trigger: el, start: 'top 78%', once: true } });
      const cards = Array.from(el.querySelectorAll('.rd-card'));
      // the cards fade in place, column by column from left to right
      gsap.from(cards, { autoAlpha: 0, duration: 1, ease: 'power1.out', stagger: { grid: 'auto', from: 'start', axis: 'x', each: .18 }, clearProps: 'opacity,visibility',
        scrollTrigger: { trigger: el.querySelector('.rd-grid'), start: 'top 82%', once: true } });
      // each icon draws itself in as its card arrives
      gsap.from(el.querySelectorAll('.rd-icon > *'), { drawSVG: '0%', duration: 1.2, ease: 'power2.inOut', stagger: .02,
        scrollTrigger: { trigger: el.querySelector('.rd-grid'), start: 'top 82%', once: true } });
    });
  }, { scope: root });

  return (
    <section ref={root} className="rd" id={id} aria-labelledby={`${id}-title`}>
      <div className="wrap">
        <div className="rd-head">
          <h2 id={`${id}-title`} className="rd-heading">{props.heading}</h2>
          <p className="rd-sub">{props.subheading}</p>
        </div>
        <ul className="rd-grid">
          {props.domains.map((d, i) => (
            <li key={d.title} className={`rd-card rd-card--${['navy', 'orange'][i % 2]}`}>
              <DomainIcon kind={d.icon as Icon} />
              <h3 className="rd-title">{d.title}</h3>
              <p className="rd-text">{d.text}</p>
              {d.projects.length > 0 && (
                <ul className="rd-projects" aria-label="Projects">
                  {d.projects.map(p => <li key={p}>{p}</li>)}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
