# Blog Publishing Runbook

One site, one repo: **andrewcaskey.com**, built with Astro, hosted on GitHub Pages.

| | |
|---|---|
| Repo | `~/lanes/andrewcaskey/portfolio` (`git@github-personal:andrewcaskey/portfolio.git`) |
| Posts | `src/content/blog/<slug>.md` |
| Tag list | `src/data/tags.ts` |
| Live branch | `gh-pages` (written by `npm run deploy`) |
| DNS | Cloudflare, A records to GitHub Pages; domain set by `public/CNAME` |

## Add a post

1. Create `src/content/blog/<slug>.md`. The file name is the URL: `my-post.md` → `/blog/my-post/`.
2. Start it with frontmatter, then write the post in markdown. Don't repeat the title as a `# H1`; the page adds it.

   ```markdown
   ---
   title: "Post title"
   description: "One or two sentences. Shown in lists, the RSS feed and link previews."
   date: 2026-12-01
   tags: ["SRE", "Kubernetes"]
   ---

   First paragraph…
   ```

3. Preview with `npm run dev`, then publish (see below).

Optional frontmatter:

- `draft: true` — keeps the post out of the site until removed.
- `series: "Docker Deep Dive"` and `seriesOrder: 3` — groups posts into a numbered series with links between the parts.

## Tags

- A post needs at least one tag and can have several.
- Tags must come from `src/data/tags.ts`. A tag that isn't listed (or is misspelled) fails the build with an error naming the post.
- To add a new tag, add a line to that file.
- A tag appears on `/tags/` and gets its own page at `/tags/<slug>/` as soon as one post uses it. The slug is the tag lowercased with spaces and symbols turned into dashes (`CI/CD` → `ci-cd`).

## Update or delete a post

- Update: edit the markdown file and publish.
- Delete: remove the file and publish. Its URL will then return the 404 page.
- Don't rename a published file unless you want its URL to change.

## Publish

```bash
npm run build      # must pass
git add -A && git commit -m "Add post: <title>"
git push
npm run deploy     # builds and pushes dist/ to gh-pages; live in about a minute
```

`git push` saves the source; only `npm run deploy` changes the live site.

## Troubleshooting

| Symptom | Fix |
|---|---|
| Build fails with "Invalid enum value … received 'X'" | Tag `X` isn't in `src/data/tags.ts`. Fix the spelling or add it. |
| Build fails with "data does not match collection schema" | A required frontmatter field (`title`, `description`, `date`, `tags`) is missing or malformed. |
| Post doesn't appear | Check for `draft: true`, and that the file is in `src/content/blog/` with a `.md` extension. |
| Custom domain drops after deploy | `public/CNAME` must contain `andrewcaskey.com`. |
| Site returns 404 for everything | GitHub repo → Settings → Pages must serve the `gh-pages` branch. |
