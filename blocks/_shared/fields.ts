import { f } from '@draft42/convergence-kit';

/** Fields many blocks share: the small label and big statement that head a section, and buttons. */
export const eyebrow = () => f.text({ label: 'Label', help: 'Small line above the statement', max: 60 });
export const statement = () => f.richText({ label: 'Statement', help: 'The big heading. Wrap the key words in **bold** to colour them.' });
export const intro = () => f.longText({ label: 'Intro', max: 500 });
export const button = (label = 'Button') => f.group({
  label: f.text({ label: 'Text', max: 40 }),
  href: f.url({ label: 'Link', help: 'A page like /submission, a section like /#dates-title, or a full web address' }),
}, { label });
