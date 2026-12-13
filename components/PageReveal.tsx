'use client';

import { useRef } from 'react';
import { gsap, useGSAP, revealIn, MOTION_OK } from '@/lib/gsap';

/** Wraps inner-page content so its [data-reveal] / [data-stagger] parts animate in on scroll. */
export default function PageReveal({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => revealIn(root.current!));
  }, { scope: root });
  return <div ref={root}>{children}</div>;
}
