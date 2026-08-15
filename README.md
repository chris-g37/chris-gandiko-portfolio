# Chris Gandiko — Portfolio

A one-page portfolio site for Chris Gandiko, a small AI-powered studio building
software, websites, brands, and automations. Built with [Astro](https://astro.build) —
hand-written CSS, no UI framework.

## Structure

```
.
├── src/
│   ├── layouts/BaseLayout.astro   # <head>, fonts, meta tags
│   ├── components/                # Nav, Hero, Services, Work, DesignGallery,
│   │                               # About, Contact, Footer
│   ├── pages/index.astro          # assembles the page
│   ├── styles/global.css          # all styling + design tokens
│   ├── scripts/main.js            # scroll-spy nav + contact form
│   └── assets/images/             # site images (see assets/images/README.md)
├── vercel.json             # Vercel config (clean URLs, asset caching)
├── astro.config.mjs
├── .gitignore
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

## Before you deploy

1. **Add the images.** Drop the 5 PNGs into `assets/images/` using the exact
   filenames listed in [`assets/images/README.md`](assets/images/README.md).

2. **Wire up the contact form.** The form posts to
   [Web3Forms](https://web3forms.com) (free, no account dashboard needed):
   - Go to <https://web3forms.com>, enter your email, and get an **access key**.
   - In `index.html`, find `YOUR_WEB3FORMS_ACCESS_KEY` and replace it with your key.
   - Submissions then arrive in your inbox. Until you do this, the form will show
     an error on submit.

   The WhatsApp, Email (`cgandiko@gmail.com`), and X buttons work without any setup.

## Deploy to Vercel

### Option A — GitHub + Vercel dashboard (recommended)

```bash
git init
git add .
git commit -m "Initial portfolio site"
git branch -M main
git remote add origin https://github.com/chris-g37/<repo-name>.git
git push -u origin main
```

Then on [vercel.com](https://vercel.com): **New Project → Import** this repo.
Framework preset: **Astro** (auto-detected). Deploy. Every push to `main`
redeploys automatically.

### Option B — Vercel CLI

```bash
npm i -g vercel
vercel        # preview deploy
vercel --prod # production deploy
```

## Notes

- Converted from a Claude Design `.dc.html` export. The proprietary runtime
  (`support.js`, `<x-dc>`, `<sc-if>`, `{{ }}` bindings) was replaced with plain
  HTML, a real stylesheet, and ~60 lines of vanilla JS.
- Colours, fonts, and copy follow the original brand brief: Fraunces + Inter,
  cream/sand/coffee/terracotta palette.
