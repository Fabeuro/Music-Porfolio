import { getCollection, type CollectionEntry } from 'astro:content';

export type Project = CollectionEntry<'projects'>;

/** Shape the player understands. Serialized into data-queue attributes. */
export interface QueueTrack {
  /** Unique per track: "<project id>:<index>" */
  id: string;
  /** Project id (the Markdown file name). */
  pid: string;
  src: string;
  title: string;
  project: string;
  href: string;
  colors: [string, string];
  cover?: string;
}

/** All projects, newest first. */
export async function getProjects(): Promise<Project[]> {
  const all = await getCollection('projects');
  return all.sort((a, b) => b.data.release.valueOf() - a.data.release.valueOf());
}

export const projectHref = (p: Project) => `/projects/${p.id}`;

export function toQueue(p: Project): QueueTrack[] {
  return p.data.tracks.map((t, i) => ({
    id: `${p.id}:${i}`,
    pid: p.id,
    src: t.src,
    title: t.title,
    project: p.data.title,
    href: projectHref(p),
    colors: p.data.colors,
    cover: p.data.cover?.src,
  }));
}

export const year = (d: Date) => d.getUTCFullYear();
