# Chris Gandiko — Portfolio

A one-page portfolio site for Chris Gandiko, a small AI-powered studio building
software, websites, brands, and automations. Static HTML/CSS/JS — no build step,
no framework, no dependencies.

## Structure

```
.
├── index.html              # the whole page
├── assets/
│   ├── css/styles.css      # all styling + design tokens
│   ├── js/main.js          # scroll-spy nav + contact form
│   └── images/             # site images (see assets/images/README.md)
├── vercel.json             # Vercel config (clean URLs, asset caching)
├── .gitignore
└── README.md
```

## Run locally

It's a static site, so just open `index.html` in a browser. For a closer match
to production (so relative paths and `fetch` behave), serve it:

```bash
# Python (any OS with Python 3)
python -m http.server 5173

# or Node
npx serve .
```

Then visit <http://localhost:5173>.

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
Framework preset: **Other**. Build command: *none*. Output directory: leave as
the root. Deploy. Every push to `main` redeploys automatically.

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
