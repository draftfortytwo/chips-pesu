'use client';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { useGSAP } from '@gsap/react';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin, MotionPathPlugin, useGSAP);
}

export { gsap, ScrollTrigger, SplitText, DrawSVGPlugin, MotionPathPlugin, useGSAP };

export const MOTION_OK = '(prefers-reduced-motion: no-preference)';
export const MOTION_REDUCED = '(prefers-reduced-motion: reduce)';

/**
 * Fade-and-rise for [data-reveal] elements, and staggered children for
 * [data-stagger] groups, inside `scope`. Animations clear their inline styles
 * when done so CSS hover effects keep working.
 */
export function revealIn(scope: Element) {
  scope.querySelectorAll<HTMLElement>('[data-reveal]').forEach(el => {
    gsap.from(el, {
      y: 24, autoAlpha: 0, duration: .9, ease: 'power3.out', clearProps: 'transform,opacity,visibility',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    });
  });
  scope.querySelectorAll<HTMLElement>('[data-stagger]').forEach(group => {
    gsap.from(group.children, {
      y: 28, autoAlpha: 0, duration: .9, ease: 'power3.out', stagger: .1, clearProps: 'transform,opacity,visibility',
      scrollTrigger: { trigger: group, start: 'top 85%', once: true },
    });
  });
}
