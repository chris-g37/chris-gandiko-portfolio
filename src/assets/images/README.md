# Images

This folder holds the site's real image assets. Files are imported by name
from the corresponding component and processed through Astro's Image
component (which handles responsive sizes and lazy loading).

## Current files

| Filename | Used by |
|---|---|
| `curious-dictionary.webp` | Placeholder inside `projects/CuriousDictionary.astro` — replaced with a current Windows desktop screenshot in Phase 2. |
| `headshot.webp` | `About.astro` portrait. |
| `pickslage-engineering.webp` | `VisualWork.astro` (temporary — likely replaced with newer work). |
| `rbc-sunday-service.webp` | `VisualWork.astro` (temporary — likely replaced with newer work). |
| `house-of-prayer.webp` | `VisualWork.astro` (temporary — likely replaced with newer work). |

Filenames are case-sensitive on Vercel's Linux servers — keep them
lowercase and hyphenated exactly as above, or the images will 404 in
production even if they work locally on Windows.

## Adding a new image

1. Drop a `.webp` (or `.png`/`.jpg`) into this folder.
2. Import it in the component that needs it, e.g.:
   ```astro
   import myShot from "../assets/images/my-shot.webp";
   ```
3. Use it via `<Image src={myShot} alt="..." loading="lazy" />`.

Compress large source files before committing — [squoosh.app](https://squoosh.app)
is a good browser tool for this.
