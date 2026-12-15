'use client';

import { useEffect, useRef, useState } from 'react';
import { centre, logo, intro } from '@/content/site';
import { INTRO_TRACES } from './intro-traces';
import { gsap, SplitText } from '@/lib/gsap';

/** Tells the hero the opening screen has gone, so it can start its own animation. */
export const INTRO_DONE = 'chips:intro-done';

/** True while the opening screen is meant to show (set before first paint by the script in app/layout.tsx). */
export const introActive = () => typeof document !== 'undefined' && document.documentElement.dataset.intro === 'on';

/**
 * The opening screen on the home page: traces run in from every edge to the
 * emblem, the CHIPS wordmark and the centre's full name appear, then the
 * screen lifts away. Plays once per browser session; a click, scroll or key
 * skips it; never shown with reduced motion (see the script in app/layout.tsx).
 */
export default function IntroSplash() {
  const root = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    if (!introActive()) { setGone(true); return; }
    const el = root.current!;
    const html = document.documentElement;
    html.style.overflow = 'hidden';

    const q = (s: string) => Array.from(el.querySelectorAll(s));
    const split = SplitText.create(el.querySelector('.intro-name')!, { type: 'words', mask: 'words' });

    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      try { sessionStorage.setItem('chips-intro-seen', '1'); } catch {}
      gsap.timeline({ onComplete: () => {
        html.removeAttribute('data-intro');
        html.style.overflow = '';
        split.revert();
        setGone(true);
      } })
        .to(el.querySelector('.intro-stage'), { y: -40, autoAlpha: 0, duration: .6, ease: 'power2.in' }, 0)
        .to(el, { clipPath: 'inset(0% 0% 100% 0%)', duration: 1, ease: 'expo.inOut' }, .2)
        .add(() => { window.dispatchEvent(new Event(INTRO_DONE)); }, .55);   // the hero starts as the screen lifts
    };

    const hold = Math.max(3, intro.seconds) - 1;   // the last second is the exit
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
      .fromTo(q('.it-line'), { drawSVG: '0% 0%' }, { drawSVG: '0% 100%', duration: 1.5, ease: 'power2.inOut', stagger: { each: .04, from: 'random' } }, .1)
      .fromTo(q('.it-via'), { scale: 0, autoAlpha: 0, transformOrigin: '50% 50%' }, { scale: 1, autoAlpha: 1, duration: .4, ease: 'back.out(2.4)', stagger: { each: .03, from: 'random' } }, 1.2)
      .fromTo(el.querySelector('.intro-emblem'), { scale: .6, rotate: -45, autoAlpha: 0 }, { scale: 1, rotate: 0, autoAlpha: 1, duration: 1.4, ease: 'expo.out' }, .9)
      .fromTo(el.querySelector('.intro-word'), { y: 30, autoAlpha: 0, letterSpacing: '.3em' }, { y: 0, autoAlpha: 1, letterSpacing: '.06em', duration: 1.4, ease: 'expo.out' }, 1.6)
      .from(split.words, { yPercent: 110, duration: 1, ease: 'expo.out', stagger: .09 }, 2.4)
      .fromTo(el.querySelector('.intro-place'), { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: .9 }, 3.6)
      .fromTo(el.querySelector('.intro-skip'), { autoAlpha: 0 }, { autoAlpha: 1, duration: .6 }, 2)
      // after a moment, the traces quietly retract from the edges inward
      .to(q('.it-line'), { drawSVG: '100% 100%', duration: 1.6, ease: 'power2.inOut', stagger: { each: .03, from: 'random' } }, Math.max(4.6, hold - 1.8))
      .add(finish, hold);

    el.classList.add('is-ready');
    const skip = () => { tl.kill(); finish(); };
    const onKey = (e: KeyboardEvent) => { if (!e.metaKey && !e.ctrlKey && !e.altKey) skip(); };
    el.addEventListener('click', skip);
    window.addEventListener('wheel', skip, { passive: true });
    window.addEventListener('touchmove', skip, { passive: true });
    window.addEventListener('keydown', onKey);
    return () => {
      tl.kill();
      el.removeEventListener('click', skip);
      window.removeEventListener('wheel', skip);
      window.removeEventListener('touchmove', skip);
      window.removeEventListener('keydown', onKey);
      html.style.overflow = '';
    };
  }, []);

  if (gone) return null;

  return (
    <div ref={root} className="intro" role="presentation">
      <div className="intro-stage">
        <div className="intro-mark">
          <svg className="intro-traces" viewBox="0 0 1600 900" aria-hidden="true">
            {INTRO_TRACES.map((t, i) => <path key={i} className={`it-line${i % 5 === 2 ? ' it-warm' : i % 5 === 4 ? ' it-navy' : ''}`} d={t.d} />)}
            {INTRO_TRACES.map((t, i) => <circle key={i} className={`it-via${i % 5 === 2 ? ' it-warm' : i % 5 === 4 ? ' it-navy' : ''}`} cx={t.x} cy={t.y} r={4} />)}
          </svg>
          <img className="intro-emblem" src={logo.src} alt="" width={logo.w} height={logo.h} />
        </div>
        <p className="intro-word">{centre.short}</p>
        <p className="intro-name">{centre.fullName}</p>
        <p className="intro-place">{centre.university} · {centre.campus}</p>
      </div>
      <span className="intro-skip">Click or scroll to skip</span>
    </div>
  );
}
