import { defineRenderers } from '@draft42/convergence-kit/react';
import site from '@/convergence.config';
import HomeHero from './home-hero/HomeHero';
import Campus from './campus/Campus';
import ResearchDomains from './research-domains/ResearchDomains';

/** Block type → the component that draws it. Every block in convergence.config.ts needs one. */
export default defineRenderers(site, {
  'home-hero': HomeHero,
  campus: Campus,
  'research-domains': ResearchDomains,
});
