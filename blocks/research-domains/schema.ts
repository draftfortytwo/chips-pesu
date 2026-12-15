import { defineBlock, f } from '@draft42/convergence-kit';

export default defineBlock({
  type: 'research-domains',
  label: 'Research domains',
  description: 'The centre’s research areas as a grid of cards: an icon, a title, one short line and a few project names each.',
  props: f.group({
    heading: f.text({ label: 'Heading', max: 40 }),
    subheading: f.text({ label: 'Line under the heading', max: 140 }),
    domains: f.list(f.group({
      icon: f.select(['fabric', 'riscv', 'power', 'memory', 'automation', 'signal'], { label: 'Icon' }),
      title: f.text({ label: 'Title', max: 40 }),
      text: f.text({ label: 'One line', max: 110 }),
      projects: f.list(f.text({ max: 40 }), { label: 'Project names', max: 3 }),
    }), { label: 'Domains', itemLabel: 'title', min: 1, max: 9 }),
  }),
});
