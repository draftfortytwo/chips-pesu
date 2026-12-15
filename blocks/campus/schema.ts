import { defineBlock, f } from '@draft42/convergence-kit';
import { button } from '../_shared/fields';

export default defineBlock({
  type: 'campus',
  label: 'Campus',
  description: 'The campus the centre sits in: a short write-up and key facts on the left, the campus illustration on the right.',
  props: f.group({
    eyebrow: f.text({ label: 'Label', help: 'Small line above the heading', max: 40 }),
    title: f.text({ label: 'Heading', max: 70 }),
    paragraphs: f.list(f.longText({ max: 360 }), { label: 'Paragraphs', min: 1, max: 3 }),
    facts: f.list(f.group({
      value: f.text({ label: 'Figure', help: 'e.g. 2005, or 50 acres', max: 12 }),
      label: f.text({ label: 'What it is', max: 30 }),
    }), { label: 'Key facts', itemLabel: 'label', max: 4 }),
    link: button('Link'),
    address: f.list(f.text({ max: 80 }), { label: 'Address, line by line', help: 'Rises in beside the lit-up building as visitors scroll past. The first line is the heading.', min: 1, max: 6 }),
    image: f.image({ label: 'Illustration', help: 'Wide, with empty space on the left for the text', maxWidth: 1800 }),
  }),
});
