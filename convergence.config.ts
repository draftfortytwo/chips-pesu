/**
 * What the Loop editor may change on this site: the blocks (section designs)
 * pages are built from, and the site-wide globals. Run `npm run content:schema`
 * after changing anything here.
 */
import { defineGlobal, defineSite, f, type GlobalsOf } from '@draft42/convergence-kit';
import homeHero from './blocks/home-hero/schema';
import campus from './blocks/campus/schema';
import researchDomains from './blocks/research-domains/schema';

const centre = defineGlobal({
  label: 'Centre details',
  description: 'The centre’s name and home, shown in the header, the hero, the footer and page titles.',
  schema: f.group({
    short: f.text({ label: 'Short name', help: 'e.g. CHIPS', max: 20 }),
    fullName: f.longText({ label: 'Full name', max: 160 }),
    acronymWords: f.list(f.text(), { label: 'Full name, word by word', help: 'Keep in step with the full name.', min: 1 }),
    university: f.text({ label: 'University', max: 60 }),
    campus: f.text({ label: 'Campus line', help: 'e.g. Electronic City Campus, Bengaluru', max: 80 }),
  }),
});

const contact = defineGlobal({
  label: 'Contact details',
  description: 'Shown in the footer and on the contact page.',
  schema: f.group({
    email: f.email({ label: 'Email' }),
    address: f.longText({ label: 'Address', max: 240 }),
  }),
});

const menu = defineGlobal({
  label: 'Menu',
  description: 'The links in the site’s menu, in order. A link to a page that isn’t built yet shows a coming-soon page.',
  schema: f.list(f.group({ label: f.text({ label: 'Text', max: 30 }), href: f.url({ label: 'Link' }) }), { label: 'Menu items', itemLabel: 'label', min: 1 }),
});

const globals = { centre, contact, menu };

const site = defineSite({
  name: 'chips-pesu',
  blocks: [homeHero, campus, researchDomains],
  globals,
  uploadsDir: 'public/img/uploads',
  fixedPages: ['home'],
  reservedSlugs: [],
  homePage: 'home',
});

export type Globals = GlobalsOf<typeof globals>;
export default site;
