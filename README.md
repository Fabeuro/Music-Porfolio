# Music Portfolio

A compact music portfolio built with [Astro](https://astro.build), ready to deploy on Vercel.

- **Home**: intro, latest release, selected work
- **Work** (`/projects`): gallery of every project, filterable by type
- **Project pages** (`/projects/<name>`): cover, track list, liner notes, credits, streaming links
- **About** and **Contact** pages
- **Persistent player**: music keeps playing while visitors move between pages, with media-key / lock-screen support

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

While you edit, the preview pane shows the project's tile on the Work page and the top of its project page as they will look on the site (`public/admin/preview.js` and `preview.css`).

Cover art can be any shape: tiles keep the image's shape, so mixed sizes form a collage on the Work page.

The editor's fields are defined in `public/admin/config.yml`. If you add a field there, add it to `src/content.config.ts` too.

**Audio tips:** upload MP3s (192–320 kbps, under ~20 MB each). WAVs are too big to upload or stream well. Audio already on the site can be picked from the media library in a track's **Audio file** field. Uploaded audio goes to `public/audio/` and covers go to `src/content/projects/covers/` (they're automatically resized).

**Videos:** each project has a **Videos** list, shown above its tracks. Pick a file from `public/video/`, or paste a YouTube / Vimeo link. Video files are usually too big to upload through the editor, so add them to `public/video/` with git instead (see [Video files](#video-files)).

## Editing content by hand

| What | Where |
| --- | --- |
| Name, tagline, email, socials, availability | `src/config.ts` |
| Projects and their tracks | `src/content/projects/*.md` (one file per project) |
| Bio, services, credits, tools | `src/pages/about.astro` |
| Colors, fonts, spacing | `src/styles/global.css` (`:root` tokens) |

### Adding a project

Create `src/content/projects/my-project.md`. The file name becomes the URL (`/projects/my-project`):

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
tracks:                     # optional if the project has videos
  - title: First Track
    src: /audio/01.mp3
    duration: '3:42'        # optional, read from the file if omitted
videos:                     # optional, shown above the tracks
  - title: Scene rescore    # optional caption
    file: /video/scene.mp4  # a file in public/video…
  - url: https://youtu.be/… # …or a YouTube / Vimeo link
---

Liner notes in Markdown (optional).
```

### Audio files

Put audio in `public/audio/` and reference it as `/audio/...`. Use MP3 (320 kbps) or AAC (`.m4a`). To convert a WAV with [ffmpeg](https://ffmpeg.org):

```sh
ffmpeg -i "My Track.wav" -c:a libmp3lame -b:a 320k public/audio/my-track.mp3
```

### Video files

Put videos in `public/video/` as H.264 MP4 and reference them as `/video/...`. Keep each file well under GitHub's 100 MB limit. A `.jpg` with the same name (`scene.jpg` next to `scene.mp4`) is shown as the still frame before it plays. To convert a video and grab a frame:

```sh
ffmpeg -i film.mov -c:v libx264 -preset slow -b:v 3000k -maxrate 4500k -bufsize 9000k -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart public/video/scene.mp4
ffmpeg -ss 30 -i public/video/scene.mp4 -frames:v 1 -vf scale=1280:-2 -q:v 4 public/video/scene.jpg
```

Every file here is copied into each Vercel deployment. For more than a few videos, prefer YouTube or Vimeo links: they stream better on phones and keep the site small.

### Contact form

By default the form opens the visitor's email app. To receive messages directly, create a free form endpoint (e.g. [Formspree](https://formspree.io)) and paste its URL into `formEndpoint` in `src/config.ts`.

## Deploy to Vercel

1. Push this repo to GitHub.
2. In Vercel, **Add New → Project** and import the repo. Vercel detects Astro automatically, so there are no settings to change.
3. Once you have a domain, set `site` in `astro.config.mjs` so canonical and social-share URLs are correct.
