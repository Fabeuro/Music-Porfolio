# Music Portfolio

A compact music portfolio built with [Astro](https://astro.build), ready to deploy on Vercel.

- **Home** — intro, latest release, selected work
- **Work** (`/projects`) — gallery of every project, filterable by type
- **Project pages** (`/projects/<name>`) — cover, track list, liner notes, credits, streaming links
- **About** and **Contact** pages
- **Persistent player** — music keeps playing while visitors move between pages, with media-key / lock-screen support

## Run it locally

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # production build into dist/
```

## Content manager (add / edit / delete projects)

Projects are managed in a visual editor at **`/admin/index.html`** ([Sveltia CMS](https://sveltiacms.app)). It lets you create and delete projects, upload audio and cover art, write descriptions, set genre tags, reorder tracks, and add credits and links.

Every save is committed to the GitHub repo, and Vercel automatically redeploys the site, so changes are live about a minute later.

**On the live site** (once deployed on Vercel):

1. Go to `https://<your-site>/admin/index.html`.
2. Click **Sign In Using Access Token**. (The "Sign In with GitHub" button needs a separate OAuth service, so it won't work here.)
3. Create a GitHub token when it asks. Use a *fine-grained* token with access to the `Music-Porfolio` repo and **Contents: Read and write** permission. The token is stored only in your browser.

**Locally** (Chrome or Edge, with `npm run dev` running):

1. Open `http://localhost:4321/admin/index.html` and click **Work with Local Repository**.
2. Pick this project folder. Edits are written straight to the files and show up on the dev site instantly.
3. Commit and push when you're happy.

The editor's fields are defined in `public/admin/config.yml`. If you add a field there, add it to `src/content.config.ts` too.

**Audio tips:** upload MP3s (192–320 kbps, under ~20 MB each). WAVs are too big to stream well. Uploaded audio goes to `public/audio/` and covers go to `src/content/projects/covers/` (they're automatically resized). If the library grows into hundreds of tracks, move audio to external storage. Sveltia supports S3, Cloudflare R2 and others via `media_libraries`.

## Editing content by hand

| What | Where |
| --- | --- |
| Name, tagline, email, socials, availability | `src/config.ts` |
| Projects and their tracks | `src/content/projects/*.md` (one file per project) |
| Bio, services, credits, tools | `src/pages/about.astro` |
| Colors, fonts, spacing | `src/styles/global.css` (`:root` tokens) |

### Adding a project

Create `src/content/projects/my-project.md` — the file name becomes the URL (`/projects/my-project`):

```md
---
title: My Project
type: EP                    # free text; drives the gallery filters
release: 2027-01-15
summary: One-line description.
colors: ['#ff6a3d', '#4b3dff']   # placeholder cover gradient
cover: covers/my-project.jpg     # optional, relative to this file
featured: true              # optional, shows on the home page hero
tags: [ambient]
links:
  - label: Spotify
    url: https://open.spotify.com/...
credits:
  - role: Mixed by
    name: Someone
tracks:
  - title: First Track
    src: /audio/my-project/01.mp3
    duration: '3:42'        # optional — read from the file if omitted
---

Liner notes in Markdown (optional).
```

### Audio files

Put audio in `public/audio/...` and reference it as `/audio/...`. The files in `public/audio/demo/` are generated placeholders — delete them once you've added real tracks.

Use MP3 or AAC (`.m4a`) at ~192–256 kbps for the web. If the library grows large, host audio outside the repo (e.g. Vercel Blob, Cloudflare R2, S3) and use the full URL as `src`.

### Contact form

By default the form opens the visitor's email app. To receive messages directly, create a free form endpoint (e.g. [Formspree](https://formspree.io)) and paste its URL into `formEndpoint` in `src/config.ts`.

## Deploy to Vercel

1. Push this repo to GitHub.
2. In Vercel, **Add New → Project** and import the repo. Vercel detects Astro automatically — no settings to change.
3. Once you have a domain, set `site` in `astro.config.mjs` so canonical and social-share URLs are correct.
