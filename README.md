# andrewcaskey.com

Personal site and blog. Static site built with [Astro](https://astro.build) and Tailwind CSS, hosted on GitHub Pages.

## Commands

| Command | What it does |
|---|---|
| `npm install` | Install dependencies (Node 20.3+ or 22+) |
| `npm run dev` | Local dev server at `http://localhost:4321` |
| `npm run build` | Build the site into `dist/` |
| `npm run preview` | Serve the built `dist/` locally |
| `npm run deploy` | Build and publish `dist/` to the `gh-pages` branch (the live site) |

## Where things live

| Path | Contents |
|---|---|
| `src/content/blog/*.md` | Blog posts (one markdown file each) |
| `src/content/projects/*.md` | Projects |
| `src/data/tags.ts` | The allowed tag list |
| `src/data/site.ts` | Name, headline, bio, nav and footer links |
| `src/data/about.ts` | Skills, experience, education, certifications |
| `src/styles/global.css` | Colours and the site font |
| `src/layouts/`, `src/components/`, `src/pages/` | Layout and page templates |
| `public/` | Files served as-is: resume PDF, favicon, `CNAME`, `robots.txt` |

To use a photo instead of the "AC" monogram, add `src/assets/avatar.jpg` (or `.png` / `.webp`).

Writing and publishing posts: see [BLOG-RUNBOOK.md](BLOG-RUNBOOK.md).
