'use client';

import { useRef } from 'react';
import { TRACES } from './traces';
import { gsap, useGSAP, ScrollTrigger, MOTION_OK } from '@/lib/gsap';

/**
 * Circuit traces behind the hero. A faint etched copy is always there; over it,
 * each trace draws itself in from one end, rests, then draws out after its tail,
 * with its via lighting up while the trace is complete. Timings are random so
 * the board never pulses in step. Paused while the hero is off screen.
 */
export default function HeroTraces() {
  const root = useRef<SVGSVGElement>(null);

  useGSAP(() => {
    const svg = root.current!;
    const mm = gsap.matchMedia();

    mm.add(MOTION_OK, () => {
      const lines = Array.from(svg.querySelectorAll<SVGPathElement>('.tr-live'));
      const vias = Array.from(svg.querySelectorAll<SVGCircleElement>('.tr-via'));
      const loops = lines.map((line, i) => {
        const via = vias[i];
        const len = line.getTotalLength();
        const draw = gsap.utils.clamp(1.6, 4.2, len / 260);   // longer traces take longer, within limits
        return gsap.timeline({ repeat: -1, delay: gsap.utils.random(0, 7), repeatDelay: gsap.utils.random(1.5, 6) })
          .fromTo(line, { drawSVG: '0% 0%' }, { drawSVG: '0% 100%', duration: draw, ease: 'power1.inOut' })
          .fromTo(via, { scale: 0, autoAlpha: 0, transformOrigin: '50% 50%' }, { scale: 1, autoAlpha: 1, duration: .5, ease: 'back.out(2)' }, '-=.2')
          .to(line, { drawSVG: '100% 100%', duration: draw, ease: 'power1.inOut' }, `+=${gsap.utils.random(1.2, 3.2)}`)
          .to(via, { scale: 0, autoAlpha: 0, duration: .5, ease: 'power2.in' }, '-=.35');
      });

      // only run while the hero is in view
      const st = ScrollTrigger.create({
        trigger: svg.closest('.hero'), start: 'top bottom', end: 'bottom top',
        onToggle: self => loops.forEach(t => (self.isActive ? t.resume() : t.pause())),
      });
      return () => { st.kill(); };
    });
  }, { scope: root });

  return (
    <svg ref={root} className="hero-traces" viewBox="0 0 1400 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <g className="tr-ghost">
        {TRACES.map((t, i) => <path key={i} d={t.d} />)}
      </g>
      <g className="tr-lit">
        {TRACES.map((t, i) => <path key={i} className={`tr-live${i % 7 === 3 ? ' tr-warm' : ''}`} d={t.d} />)}
      </g>
      <g className="tr-vias">
        {TRACES.map((t, i) => <circle key={i} className={`tr-via${i % 7 === 3 ? ' tr-warm' : ''}`} cx={t.x} cy={t.y} r={3.5} />)}
      </g>
    </svg>
  );
}
