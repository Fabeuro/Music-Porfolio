import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * One Markdown file per project in src/content/projects/.
 * The file name becomes the URL: night-transit.md → /projects/night-transit
 */
const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      /** Free text: Album, EP, Single, Score, Soundtrack… Used for the gallery filters. */
      type: z.string(),
      release: z.coerce.date(),
      summary: z.string(),
      /** Optional cover image, relative to the Markdown file (e.g. ./covers/night-transit.jpg). */
      cover: image().optional(),
      /** Two colors for the generated placeholder cover (used until you add real art). */
      colors: z.tuple([z.string(), z.string()]).default(['#3a3a44', '#16161a']),
      featured: z.boolean().default(false),
      tags: z.array(z.string()).default([]),
      links: z.array(z.object({ label: z.string(), url: z.string() })).default([]),
      credits: z.array(z.object({ role: z.string(), name: z.string() })).default([]),
      tracks: z
        .array(
          z.object({
            title: z.string(),
            /** Path in /public (e.g. /audio/night-transit/01.mp3) or a full URL. */
            src: z.string(),
            /** Optional "3:42". If omitted it's read from the audio file in the browser. */
            duration: z.string().optional(),
            note: z.string().optional(),
          }),
        )
        .min(1),
    }),
});

export const collections = { projects };
