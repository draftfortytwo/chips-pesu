'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import type block from './schema';
import { need, SmartLink, BoldB, type BlockProps } from '../_shared/ui';
import { Arrow } from '@/components/Icons';
import HeroTraces from './HeroTraces';
import { introActive, INTRO_DONE } from '@/components/IntroSplash';
import { gsap, useGSAP, SplitText, MOTION_OK, MOTION_REDUCED, NO_HOVER, activateOnScroll } from '@/lib/gsap';

type Platform = 'CPU' | 'GPU' | 'FPGA';

/*
 * The chip drawing, in a 560 × 470 box.
 * A small workload graph at the top feeds one dispatch node; three routes
 * leave it for the CPU, GPU and FPGA tiles on the die below. Each tile shows
 * its kind of fabric, which lights up as work arrives.
 */
const TILE_W = 156, TILE_H = 150, TILE_Y = 190;
const TILE_X: Record<Platform, number> = { CPU: 32, GPU: 202, FPGA: 372 };
const ROUTE: Record<Platform, string> = {
  CPU: 'M280 100 V130 L262 148 H128 L110 166 V190',
  GPU: 'M280 100 V190',
  FPGA: 'M280 100 V130 L298 148 H432 L450 166 V190',
};
const NODES = [
  { x: 280, y: 14 },
  { x: 214, y: 42 }, { x: 280, y: 42 }, { x: 346, y: 42 },
  { x: 247, y: 71 }, { x: 313, y: 71 },
];
const EDGES: [number, number][] = [[0, 1], [0, 2], [0, 3], [1, 4], [2, 4], [2, 5], [3, 5]];
const DISPATCH = { x: 280, y: 100 };
/** Which silicon each task in the graph is mapped to: the graph takes these colours once mapped. */
const MAPPED: Platform[] = ['CPU', 'GPU', 'GPU', 'FPGA', 'CPU', 'FPGA'];

/** The fabric inside each tile: a few big cores, a sea of small lanes, or a grid of logic blocks and wires. */
function Fabric({ kind, x }: { kind: Platform; x: number }) {
  const left = x + 12, top = 244;
  if (kind === 'CPU') {
    return (
      <g className="fabric">
        {[0, 1].flatMap(r => [0, 1].map(c => (
          <g key={`${r}${c}`} className="cell">
            <rect x={left + c * 68} y={top + r * 38} width={62} height={32} rx={3} className="core" />
            <rect x={left + c * 68 + 8} y={top + r * 38 + 8} width={16} height={16} rx={1.5} className="core-in" />
            <path d={`M${left + c * 68 + 32} ${top + r * 38 + 11}h22M${left + c * 68 + 32} ${top + r * 38 + 16}h22M${left + c * 68 + 32} ${top + r * 38 + 21}h14`} className="core-line" />
          </g>
        )))}
        <rect x={left} y={top + 78} width={130} height={8} rx={2} className="cache cell" />
      </g>
    );
  }
  if (kind === 'GPU') {
    return (
      <g className="fabric">
        {Array.from({ length: 6 }).flatMap((_, r) => Array.from({ length: 12 }).map((__, c) => (
          <rect key={`${r}-${c}`} className="gpu-lane cell" x={left + c * 11} y={top + r * 11} width={8} height={8} rx={1} />
        )))}
        <rect x={left} y={top + 72} width={129} height={8} rx={2} className="cache cell" />
      </g>
    );
  }
  // FPGA: logic blocks with routing channels between them and switch points where channels cross
  const cols = 5, rows = 3, step = 28, size = 18;
  const wires: string[] = [];
  for (let r = 0; r < rows - 1; r++) wires.push(`M${left - 4} ${top + r * step + size + 5}H${left + (cols - 1) * step + size + 4}`);
  for (let c = 0; c < cols - 1; c++) wires.push(`M${left + c * step + size + 5} ${top - 4}V${top + (rows - 1) * step + size + 4}`);
  return (
    <g className="fabric">
      <path d={wires.join('')} className="wire" />
      {Array.from({ length: rows }).flatMap((_, r) => Array.from({ length: cols }).map((__, c) => (
        <rect key={`${r}-${c}`} className="clb cell" x={left + c * step} y={top + r * step} width={size} height={size} rx={2} />
      )))}
      {Array.from({ length: rows - 1 }).flatMap((_, r) => Array.from({ length: cols - 1 }).map((__, c) => (
        <circle key={`s${r}-${c}`} className="switch cell" cx={left + c * step + size + 5} cy={top + r * step + size + 5} r={2} />
      )))}
    </g>
  );
}

/** A label in a pill on the chip drawing. The pill is sized to its text once the font has loaded. */
function GraphTag({ text, x, y, align }: { text: string; x: number; y: number; align: 'start' | 'end' }) {
  const t = useRef<SVGTextElement>(null);
  const [w, setW] = useState(text.length * 8 + 28);   // estimate until measured
  useLayoutEffect(() => {
    const measure = () => { if (t.current) setW(t.current.getBBox().width + 28); };
    measure();
    document.fonts?.ready.then(measure);
  }, [text]);
  const left = align === 'end' ? x - w : x;
  return (
    <g className="graph-label">
      <rect x={left} y={y - 15} width={w} height={30} rx={15} />
      <text ref={t} x={left + 14} y={y + 5}>{text}</text>
    </g>
  );
}

export default function HomeHero({ id, props, globals }: BlockProps<typeof block>) {
  const centre = need(globals, 'centre');
  const root = useRef<HTMLElement>(null);
  const [focus, setFocus] = useState<Platform | null>(null);
  const sc = props.showcase;
  const platforms = props.showcase.platforms as { name: Platform; bestAt: string }[];

  useGSAP(() => {
    const el = root.current!;
    const mm = gsap.matchMedia();

    // on touch screens the three paths take their hover look as they pass the middle of the screen
    mm.add(NO_HOVER, () => activateOnScroll(Array.from(el.querySelectorAll('.path'))));

    mm.add(MOTION_REDUCED, () => {
      el.querySelectorAll('.node').forEach(n => n.classList.add('is-mapped'));
      gsap.set(el.querySelectorAll('.hero-in, .statement, .hero-visual'), { autoAlpha: 1 });
    });

    mm.add(MOTION_OK, () => {
      const q = (s: string) => Array.from(el.querySelectorAll(s));
      const statement = el.querySelector('.statement')!;
      const split = SplitText.create(statement, { type: 'lines', mask: 'lines', linesClass: 'st-line' });
      const visual = el.querySelector('.hero-visual')!;
      const svg = visual.querySelector('svg')!;
      const sq = (s: string) => Array.from(svg.querySelectorAll(s));

      gsap.set(q('.hero-in'), { autoAlpha: 0, y: 16 });
      gsap.set(statement, { autoAlpha: 1 });

      const timers: ReturnType<typeof setTimeout>[] = [];
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      // the words: name, statement line by line, then the rest
      tl.to(q('.kicker'), { autoAlpha: 1, y: 0, duration: .7 }, .1)
        .from(split.lines, { yPercent: 105, duration: 1.1, ease: 'expo.out', stagger: .1 }, .25)
        .to(q('.hero-copy .hero-in:not(.kicker)'), { autoAlpha: 1, y: 0, duration: .8, stagger: .1 }, .75)
        .to(q('.paths .hero-in'), { autoAlpha: 1, y: 0, duration: .8, stagger: .1 }, 1.15);

      // the chip draws itself: die outline and pins, the workload graph, the routes, the tiles and their fabric, the numbers
      tl.set(visual, { autoAlpha: 1 }, .2)
        .fromTo(q('.visual-head > *'), { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: .7, stagger: .08 }, .25)
        .fromTo(sq('.die'), { drawSVG: '0%' }, { drawSVG: '100%', duration: 1.6, ease: 'power2.inOut' }, .3)
        .fromTo(sq('.pin'), { autoAlpha: 0 }, { autoAlpha: 1, duration: .3, stagger: { each: .012, from: 'random' } }, .7)
        .fromTo(sq('.node'), { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: .5, ease: 'back.out(2.4)', stagger: .06 }, .45)
        .fromTo(sq('.edge'), { drawSVG: '0%' }, { drawSVG: '100%', duration: .6, stagger: .04 }, .6)
        .fromTo(sq('.graph-label'), { autoAlpha: 0, y: 4 }, { autoAlpha: 1, y: 0, duration: .6, stagger: .35 }, 1.1)
        .fromTo(sq('.dispatch'), { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: .6, ease: 'back.out(2.6)' }, .95)
        .fromTo(sq('.route'), { drawSVG: '0%' }, { drawSVG: '100%', duration: .9, ease: 'power2.inOut', stagger: .08 }, 1.05)
        .fromTo(sq('.tile-box'), { autoAlpha: 0, scale: .96, transformOrigin: '50% 50%' }, { autoAlpha: 1, scale: 1, duration: .7, stagger: .1 }, .9)
        .fromTo(sq('.tile-label'), { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: .6, stagger: .1 }, 1.1)
        .fromTo(sq('.cell'), { autoAlpha: 0 }, { autoAlpha: 1, duration: .25, stagger: { each: .006, from: 'start' } }, 1.15)
        // the tasks take the colour of the silicon they're mapped to
        .add(() => sq('.node').forEach((n, i) => timers.push(setTimeout(() => n.classList.add('is-mapped'), i * 120))), 1.9);

      // work keeps flowing: packets leave the dispatch node for each tile at irregular intervals,
      // and each tile's fabric lights up as the work lands: a CPU core, a wave across the GPU's
      // lanes, a pipeline of FPGA logic blocks.
      const loops: gsap.core.Tween[] = [];
      const COLOUR: Record<Platform, string> = { CPU: '#2F2482', GPU: '#EA7F26', FPGA: '#E21F25' };
      const flash = (targets: Element[] | Element, colour: string, stagger: gsap.StaggerVars | number = 0) =>
        gsap.to(targets, { fill: colour, duration: .18, ease: 'power1.out', yoyo: true, repeat: 1, repeatDelay: .25, stagger });
      tl.add(() => {
        platforms.forEach(({ name }) => {
          const route = svg.querySelector(`.route[data-p="${name}"]`) as SVGPathElement;
          const tile = svg.querySelector(`.tile--${name.toLowerCase()}`)!;
          const packets = sq(`.packet[data-p="${name}"]`);
          const colour = COLOUR[name];
          let k = 0, turn = 0;
          const arrive = () => {
            if (name === 'CPU') {
              // one core picks up the task, then writes back through the cache
              const cores = Array.from(tile.querySelectorAll('.core'));
              flash(cores[turn++ % cores.length], colour);
              flash(tile.querySelector('.cache')!, colour).delay(.35);
            } else if (name === 'GPU') {
              // every lane fires, in a wave across the columns
              flash(Array.from(tile.querySelectorAll('.gpu-lane')), colour, { grid: [6, 12], from: 'start', axis: 'x', each: .03 });
            } else {
              // a path of logic blocks, one after another, like a pipeline
              const clbs = Array.from(tile.querySelectorAll('.clb'));
              const row = turn++ % 3;
              const path = clbs.filter((_, i) => Math.floor(i / 5) === row || (i % 5 === 2 && Math.floor(i / 5) !== row));
              flash(path.sort((a, b) => Number(a.getAttribute('x')) - Number(b.getAttribute('x'))), colour, .08);
              flash(Array.from(tile.querySelectorAll('.switch')), '#FFFFFF', { each: .04, from: 'random' });
            }
          };
          const send = () => {
            const p = packets[k++ % packets.length];
            gsap.timeline({ onComplete: arrive })
              .fromTo(p, { autoAlpha: 0 }, { autoAlpha: 1, duration: .15 })
              .to(p, { motionPath: { path: route, align: route, alignOrigin: [.5, .5] }, duration: 1.4, ease: 'power1.inOut' }, 0)
              .to(p, { autoAlpha: 0, duration: .2 }, 1.25);
            loops.push(gsap.delayedCall(gsap.utils.random(.35, 2.4), send));
          };
          loops.push(gsap.delayedCall(gsap.utils.random(0, 1), send));
        });
      }, 2.3);

      // on a first visit the opening screen plays first: wait for it to lift
      let waitForIntro: (() => void) | null = null;
      if (introActive()) {
        tl.pause();
        waitForIntro = () => tl.play();
        window.addEventListener(INTRO_DONE, waitForIntro, { once: true });
      }

      // the chip drifts slightly slower than the page
      gsap.to(visual, { yPercent: -4, ease: 'none', scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true } });

      return () => { timers.forEach(clearTimeout); split.revert(); if (waitForIntro) window.removeEventListener(INTRO_DONE, waitForIntro); loops.forEach(l => l.kill()); };
    });
  }, { scope: root });


  const focusPlatform = platforms.find(p => p.name === focus);

  return (
    <section ref={root} className="hero" id={id} aria-labelledby="hero-title">
      <HeroTraces />
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <p className="kicker hero-in">{centre.fullName}</p>
          <h1 id="hero-title" className="statement"><BoldB text={props.statement} /></h1>
          <p className="hero-intro hero-in">{props.intro}</p>
          <div className="actions hero-in">
            <SmartLink className="btn btn--solid" href={props.primary.href}>{props.primary.label} <Arrow /></SmartLink>
            <SmartLink className="btn btn--ghost" href={props.secondary.href}>{props.secondary.label}</SmartLink>
          </div>
        </div>

        <figure className="hero-visual" data-focus={focus ?? undefined}>
          <div className="visual-head">
            <span className="vh-title">{sc.title}</span>
            <span className="vh-models" aria-live="polite">
              {focusPlatform ? <><b>{focusPlatform.name}:</b> {focusPlatform.bestAt}</> : sc.tag}
            </span>
          </div>
          <svg viewBox="0 0 560 376" aria-hidden="true">
            {/* the workload */}
            <g className="graph">
              {EDGES.map(([a, b], i) => (
                <path key={i} className="edge" d={`M${NODES[a].x} ${NODES[a].y}L${NODES[b].x} ${NODES[b].y}`} />
              ))}
              {[4, 5].map(i => <path key={`d${i}`} className="edge" d={`M${NODES[i].x} ${NODES[i].y}L${DISPATCH.x} ${DISPATCH.y}`} />)}
              {NODES.map((n, i) => <circle key={i} className={`node node--${MAPPED[i].toLowerCase()}`} cx={n.x} cy={n.y} r={5} />)}
              <GraphTag text={sc.appLabel} x={198} y={42} align="end" />
              <GraphTag text={sc.mapLabel} x={296} y={100} align="start" />
              <g className="dispatch">
                <circle cx={DISPATCH.x} cy={DISPATCH.y} r={9} />
                <circle cx={DISPATCH.x} cy={DISPATCH.y} r={3.2} className="dispatch-core" />
              </g>
            </g>

            {/* the die and its pins */}
            <g className="pins">
              {Array.from({ length: 9 }).map((_, i) => (
                <g key={i}>
                  <path className="pin" d={`M12 ${198 + i * 18}h8`} />
                  <path className="pin" d={`M540 ${198 + i * 18}h8`} />
                </g>
              ))}
              {Array.from({ length: 25 }).map((_, i) => <path key={`b${i}`} className="pin" d={`M${40 + i * 20} 354v8`} />)}
              {Array.from({ length: 25 }).map((_, i) => (Math.abs(40 + i * 20 - 110) > 12 && Math.abs(40 + i * 20 - 280) > 12 && Math.abs(40 + i * 20 - 450) > 12)
                ? <path key={`t${i}`} className="pin" d={`M${40 + i * 20} 170v8`} /> : null)}
            </g>
            <rect className="die" x={20} y={178} width={520} height={176} rx={14} />

            {/* routes from the dispatch node to each tile, with a packet riding each */}
            {platforms.map(p => (
              <g key={p.name} className={`lane lane--${p.name.toLowerCase()}`}>
                <path className="route" data-p={p.name} d={ROUTE[p.name]} />
                <circle className="via" cx={TILE_X[p.name] + TILE_W / 2} cy={178} r={3} />
              </g>
            ))}
            {[0, 1].flatMap(k => platforms.map(p => (
              <circle key={`${k}${p.name}`} className={`packet packet--${p.name.toLowerCase()}`} data-p={p.name} r={3.4} cx={0} cy={0} />
            )))}

            {/* the tiles and their speed-ups */}
            {platforms.map(p => {
              const x = TILE_X[p.name];
              return (
                <g key={p.name} className={`tile tile--${p.name.toLowerCase()}`}
                  onMouseEnter={() => setFocus(p.name)} onMouseLeave={() => setFocus(null)}>
                  <rect className="tile-box" x={x} y={TILE_Y} width={TILE_W} height={TILE_H} rx={8} />
                  <g className="tile-label">
                    <text x={x + 12} y={TILE_Y + 22} className="tile-name">{p.name}</text>
                  </g>
                  <Fabric kind={p.name} x={x} />
                  <rect x={x} y={TILE_Y} width={TILE_W} height={TILE_H} className="hit" />
                </g>
              );
            })}
          </svg>
          <ul className="sr-only">
            {platforms.map(p => <li key={p.name}>{p.name}: {p.bestAt}</li>)}
          </ul>
        </figure>
      </div>

      <div className="wrap">
        <nav className="paths" aria-label="Where to start">
          {props.paths.map((p, i) => (
            <SmartLink key={p.title} href={p.href} className={`path path--${i + 1} hero-in`}>
              <span className="path-title">{p.title} <Arrow /></span>
              <span className="path-text">{p.text}</span>
            </SmartLink>
          ))}
        </nav>
      </div>

    </section>
  );
}
