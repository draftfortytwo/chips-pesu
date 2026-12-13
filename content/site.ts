/**
 * Site settings that belong to the design (logo, page switches), plus typed
 * access to the site-wide content in content/globals/*.json.
 *
 * All editable content lives in content/pages/*.json (pages made of blocks)
 * and content/globals/*.json (site-wide content), edited through Loop and
 * checked by `npm run content:check` before every build.
 */

import centreJson from './globals/centre.json';
import menuJson from './globals/menu.json';
import contactJson from './globals/contact.json';

export const centre = centreJson;

export type NavItem = { label: string; href: string };
export const nav: NavItem[] = menuJson;

export const contact = contactJson as { email: string; address: string };

/** Pages not built yet: they render a "coming soon" page in the site's style. A content page with the same address replaces it. */
export const comingSoon: Record<string, { title: string; intro: string }> = {
  about: { title: 'About', intro: 'The faculty, researchers, students and alumni of CHIPS, and the collaborators we work with.' },
  research: { title: 'Research', intro: 'Heterogeneous computing on CPUs, GPUs and FPGAs, and automated mapping of applications to architectures.' },
  courses: { title: 'Courses', intro: 'Current and past courses, the summer school and the Chromite bug bounty.' },
  publications: { title: 'Publications', intro: 'Papers from the centre on accelerators, decoders and design automation.' },
  news: { title: 'News', intro: 'Grants, awards, events and invited talks.' },
  outreach: { title: 'Outreach', intro: 'Schools, contests, talks and interviews.' },
  contact: { title: 'Contact', intro: 'How to reach the centre, and where to find us.' },
};

/**
 * Site-wide switches.
 * homeOnly: every link to another page does nothing (for home-page-only demos).
 * disabledPages: links to these pages do nothing, though they look normal; in the header menu the pill
 *   still slides to the clicked item. Remove a slug to switch its links back on.
 */
export const site = { homeOnly: process.env.NEXT_PUBLIC_HOME_ONLY === '1', disabledPages: ['about', 'research', 'courses', 'publications', 'news', 'outreach', 'contact'] as string[] };

/**
 * The opening screen on the home page: how long it plays, in seconds (the last
 * second is the exit). It plays once per browser session and can be skipped.
 */
export const intro = { seconds: 12 };

/** The centre's logo: the compass emblem. */
export const logo = { src: '/img/chips-logo.png', alt: 'CHIPS, PES University', w: 256, h: 249 };
