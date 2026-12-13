import { defineBlock, f } from '@draft42/convergence-kit';
import { button } from '../_shared/fields';

export default defineBlock({
  type: 'home-hero',
  label: 'Home hero',
  description: 'The opening of the home page: the centre’s name, the big statement, two buttons, the CPU/GPU/FPGA chip illustration, and three paths for students, industry and funders. The name comes from Centre details.',
  uses: ['centre'],
  reusable: false,
  props: f.group({
    statement: f.richText({ label: 'Statement', help: 'The big heading. Wrap the key words in **bold** to colour them.' }),
    intro: f.longText({ label: 'Intro', max: 260 }),
    primary: button('Main button'),
    secondary: button('Second button'),
    showcase: f.group({
      title: f.text({ label: 'Heading on the chip', max: 50 }),
      tag: f.text({ label: 'Description under the heading', max: 60 }),
      appLabel: f.text({ label: 'Label beside the task graph', max: 20 }),
      mapLabel: f.text({ label: 'Label where the work splits', max: 36 }),
      platforms: f.list(f.group({
        name: f.select(['CPU', 'GPU', 'FPGA'], { label: 'Platform' }),
        bestAt: f.text({ label: 'Best at', help: 'Shown in place of the description while someone points at this block', max: 36 }),
      }), { label: 'Platforms', itemLabel: 'name', min: 3, max: 3 }),
    }, { label: 'Chip illustration' }),
    paths: f.list(f.group({
      title: f.text({ label: 'Title', max: 30 }),
      text: f.text({ label: 'Text', max: 110 }),
      href: f.url({ label: 'Link' }),
    }), { label: 'Paths', itemLabel: 'title', min: 3, max: 3 }),
  }),
});
