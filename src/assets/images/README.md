# Images

Drop these 5 files into this folder, using **exactly** these filenames (the site
references them by name):

| Filename | What it is |
|---|---|
| `curious-dictionary.webp` | The Economist article with the Curious Dictionary popup defining "heuristic" |
| `pickslage-engineering.webp` | The Pickslage Engineering logo mounted on a concrete wall |
| `rbc-sunday-service.webp` | The framed "RBC Sunday Service" flyer |
| `house-of-prayer.webp` | The "From Bondage to Freedom" revival flyer shown on a phone |
| `headshot.webp` | The portrait of Chris in a navy suit |

Filenames are case-sensitive on Vercel's Linux servers — keep them lowercase and
hyphenated exactly as above, or the images will 404 in production even if they
work locally on Windows.

> Tip: large source PNGs (the Economist screenshot is ~1.5 MB) will slow the
> page down. Consider compressing them (e.g. [squoosh.app](https://squoosh.app))
> or converting to `.webp` before deploying. If you switch to `.webp`, update
> the `src` / `og:image` paths in `index.html` to match.
