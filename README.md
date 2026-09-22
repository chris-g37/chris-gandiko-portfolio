# Chris Gandiko — Portfolio

Personal portfolio site for Chris Gandiko: builder, designer, problem-solver,
and founder of Fetchmate Chief Technologies. Built with
[Astro](https://astro.build) — hand-written CSS, no UI framework, a single
React island for the hero click-spark effect.

## Structure

```
.
├── src/
│   ├── layouts/BaseLayout.astro   # <head>, fonts, meta tags, OG
│   ├── components/                # Nav, Hero, SelectedWork, VisualWork,
│   │   │                           # WhatIDo, About, Contact, Footer
│   │   └── projects/              # CityLedger, CuriousDictionary, SixtyMD
│   ├── content/projects.js        # editable project metadata
│   ├── pages/index.astro          # assembles the page
│   ├── styles/global.css          # all styling + design tokens
│   ├── scripts/main.js            # nav, theme, form, motion, lightbox
│   ├── assets/images/             # portrait + visual-work pieces
│   └── components/react/          # ClickSparkHero (hero-only React island)
├── vercel.json                    # clean URLs, asset caching
├── astro.config.mjs
└── README.md
```

## Run locally

```bash
npm install
npm run dev
```

Then visit <http://localhost:4321>.

To produce a production build:

```bash
npm run build
npm run preview
```

## Editing content

- **Project copy** — `src/content/projects.js` holds the editable metadata
  for CityLedger, Curious Dictionary and 60MD. Each bespoke project
  component under `src/components/projects/` imports its own record.
- **Copy elsewhere** — hero, capabilities, about, contact, footer are all
  in their component files under `src/components/`.
- **Images** — drop new files into `src/assets/images/`, then import them
  from the appropriate component. Naming is case-sensitive on Linux hosts.

## Contact form

Submissions go to [Web3Forms](https://web3forms.com); the access key lives
in `src/components/Contact.astro`. The WhatsApp, email and X links work
without any setup.

## Deploy

The site is set up for Vercel (framework preset: Astro). Every push to
`main` redeploys automatically.

## Design language

- Fraunces (display) + Inter (UI).
- Cream / sand / coffee / terracotta palette, with a full dark theme
  driven by CSS custom-property swaps on `[data-theme="dark"]`.
- Motion primitives — proximity-weight hero title, spotlight cards, bento
  tilt, click-spark, reveal-on-scroll, word-rotate, shine glow-border —
  are all gated on reduced-motion and pointer type.
