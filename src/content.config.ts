import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/** Treat empty strings / nulls (which the CMS may write for empty optional fields) as "not set". */
const blank = <T extends z.ZodType>(schema: T) =>
  z.preprocess((v) => (v === '' || v === null ? undefined : v), schema);

const DEFAULT_COLORS: [string, string] = ['#3a3a44', '#16161a'];

/**
 * One Markdown file per project in src/content/projects/.
 * The file name becomes the URL: night-transit.md → /projects/night-transit
 *
 * Projects can be edited by hand or through the content manager at /admin
 * (configured in public/admin/config.yml; keep the two in sync).
 */
const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      /** Album, EP, Single, Score, Soundtrack… Used for the gallery filters. */
      type: z.string(),
      release: z.coerce.date(),
      summary: z.string(),
      /** Optional cover image, relative to the Markdown file (e.g. covers/night-transit.jpg). */
      cover: blank(image().optional()),
      /**
       * Optional full-screen picture for the intro that plays when the project page opens
       * (relative to the Markdown file, e.g. backdrops/night-transit.webp). Falls back to the cover.
       */
      backdrop: blank(image().optional()),
      /** Two colors for the generated placeholder cover (used until you add real art). */
      colors: z.preprocess(
        (v) => (Array.isArray(v) && v.filter(Boolean).length >= 2 ? v.filter(Boolean).slice(0, 2) : undefined),
        z.tuple([z.string(), z.string()]).default(DEFAULT_COLORS),
      ),
      featured: blank(z.boolean().default(false)),
      tags: blank(z.array(z.string()).default([])),
      links: blank(z.array(z.object({ label: z.string(), url: z.string() })).default([])),
      credits: blank(z.array(z.object({ role: z.string(), name: z.string() })).default([])),
      tracks: blank(
        z
          .array(
            z.object({
              title: z.string(),
              /** Path in /public (e.g. /audio/01.mp3) or a full URL. */
              src: z.string(),
              /** Optional "3:42". If omitted it's read from the audio file in the browser. */
              duration: blank(z.string().optional()),
              note: blank(z.string().optional()),
            }),
          )
          .default([]),
      ),
      /**
       * Videos shown above the track list, e.g. a scene you scored.
       * Each one is a file in /public/video (file: /video/scene.mp4) or a YouTube / Vimeo link (url: …).
       * A /video/scene.jpg next to /video/scene.mp4 is used as its still frame.
       */
      videos: blank(
        z
          .array(
            z.object({
              title: blank(z.string().optional()),
              file: blank(z.string().optional()),
              url: blank(z.string().optional()),
            }),
          )
          .default([]),
      ).transform((list) =>
        list.flatMap((v) => {
          const src = v.url ?? v.file;
          return src ? [{ title: v.title, src }] : [];
        }),
      ),
    }),
});

export const collections = { projects };
