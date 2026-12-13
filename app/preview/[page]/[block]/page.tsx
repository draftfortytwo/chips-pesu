import type { Metadata } from 'next';
import { content } from '@/lib/content';
import { editorOrigins } from '@draft42/convergence-kit/server';
import Preview from '../../Preview';

/**
 * The convergence editor's preview: one block of one page, with no header or
 * footer. The editor frames it and sends drafts over postMessage; only origins
 * in CONVERGENCE_EDITOR_ORIGINS are listened to (and allowed to frame it, see
 * next.config.mjs). /preview/_new/<type> shows blocks that exist only in a
 * draft. Never indexed.
 */
export const metadata: Metadata = { robots: { index: false, follow: false } };
export const dynamicParams = false;

type Params = { page: string; block: string };

export function generateStaticParams(): Params[] {
  return content.previewParams();
}

export default async function PreviewPage({ params }: { params: Promise<Params> }) {
  const { page, block } = await params;
  const { block: b, globals } = content.previewBlock(page, block);
  return <Preview page={page} block={b} globals={globals} allowedOrigins={editorOrigins()} />;
}
