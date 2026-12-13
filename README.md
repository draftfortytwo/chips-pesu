# CHIPS, PES University

Website for **CHIPS**, the Centre for Heterogeneous and Intelligent Processing Systems at PES University, Electronic City Campus, Bengaluru.

Built with Next.js (App Router), React and GSAP, on the same stack as PESU Trident. Designed by draft42.

## Editing content

Text and data live in `content/`:

- `content/pages/home.json`: the home page, built from blocks (for now, the hero)
- `content/globals/centre.json`: the centre's name and campus
- `content/globals/menu.json`: the menu
- `content/globals/contact.json`: email and address

These are the files Loop edits. `npm run content:check` validates them, and runs before every build.

Images and the logo are in `public/img/`.

## Structure

```
app/
  layout.tsx            fonts, page metadata
  (site)/layout.tsx     header and footer
  (site)/page.tsx       home page
  (site)/[slug]/        "coming soon" pages for the menu items
  globals.css           all styles
blocks/
  home-hero/            the hero: schema.ts (what Loop may edit) and HomeHero.tsx
components/             Header, Footer, icons
lib/gsap.ts             GSAP setup
convergence.config.ts   blocks and globals for Loop
```

Animations respect the visitor's "reduce motion" setting.

## Running locally

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
```
