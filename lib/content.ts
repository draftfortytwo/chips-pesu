import { createContent } from '@draft42/convergence-kit/server';
import site from '@/convergence.config';

/** Validated access to content/pages and content/globals, at build time (server only). */
export const content = createContent(site);
