import Link from 'next/link';
import type { z } from 'zod';
import type { BlockComponentProps } from '@draft42/convergence-kit/react';
import type { Globals } from '@/convergence.config';

/** Props for a block component: its content (typed from its schema) and the site-wide content it declared in `uses`. */
export type BlockProps<B extends { props: z.ZodType }> = BlockComponentProps<z.infer<B['props']>, Partial<Globals>>;

/** A site-wide value the block declared in `uses` (always passed, on the live page and in previews). */
export function need<K extends keyof Globals>(globals: Partial<Globals>, key: K): Globals[K] {
  const v = globals[key];
  if (v === undefined) throw new Error(`Block needs site-wide content "${String(key)}"`);
  return v;
}

/** A button or link that may point inside the site (next/link), to a section on this page, or elsewhere (new tab). */
export function SmartLink({ href, children, ...rest }: { href: string; className?: string; children: React.ReactNode; 'data-reveal'?: boolean | string }) {
  if (href.startsWith('/')) return <Link href={href} {...rest}>{children}</Link>;
  const external = /^https?:\/\//.test(href);
  return <a href={href} {...rest} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{children}</a>;
}

/**
 * Text where hyphenated words between spaces (cyber-physical, IT-IoT-OT) never break across lines.
 * Words in brackets or touching punctuation, like (C-ISFCR), are left as they are.
 */
const HYPHENATED = /(?<=^|\s)([A-Za-z]+(?:-[A-Za-z]+)+)(?=\s|$)/;
export function NoBreakHyphens({ text }: { text: string }) {
  return <>{text.split(HYPHENATED).map((part, i) => (i % 2 ? <span key={i} className="nb">{part}</span> : part))}</>;
}

/** "**bold**" inside plain text, rendered with <b> (for styles that target b). */
export function BoldB({ text }: { text: string }) {
  return <>{text.split(/\*\*(.+?)\*\*/).map((part, i) => (i % 2 ? <b key={i}>{part}</b> : part))}</>;
}
