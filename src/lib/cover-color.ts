/**
 * Picks a colour from a project's cover art for the block that appears behind the
 * cover on hover. Runs at build time (and in dev) with sharp, which Astro already
 * uses for images.
 *
 * It groups the cover's vivid pixels by hue. If the art has a second hue well
 * away from the main one that covers a fair bit of the picture (Rift's blue hero
 * on its yellow background), that accent is used, since a block in the cover's
 * own main colour just blends in. Otherwise the main hue is used. The result is
 * evened out so it reads as a clear, bright block. Grey or missing covers fall back to the project's colours.
 */
import sharp from 'sharp';
import type { Project } from './projects';

const cache = new Map<string, string>();

type Bucket = { w: number; n: number; r: number; g: number; b: number; hue: number };

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}

function hslToHex(h: number, s: number, l: number) {
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const a = s * Math.min(l, 1 - l);
    const c = l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(c * 255)
      .toString(16)
      .padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

/** Bright, solid version of a colour, so it reads well on both light and dark pages. */
function vivid(r: number, g: number, b: number) {
  const [h, s, l] = rgbToHsl(r, g, b);
  return hslToHex(h, Math.max(s, 0.6), Math.min(0.64, Math.max(0.5, l)));
}

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.replace('#', '').slice(0, 6), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** The more colourful of the two project colours. */
function fromProjectColors(colors: [string, string]) {
  const [a, b] = colors.map(hexToRgb);
  return rgbToHsl(...a)[1] >= rgbToHsl(...b)[1] ? vivid(...a) : vivid(...b);
}

const hueGap = (a: number, b: number) => {
  const d = Math.abs(a - b) % 360;
  return Math.min(d, 360 - d);
};

export async function coverAccent(project: Project): Promise<string> {
  const fallback = fromProjectColors(project.data.colors);
  // Astro keeps the source file's path on image metadata (not enumerable).
  const file = (project.data.cover as { fsPath?: string } | undefined)?.fsPath;
  if (!file) return fallback;
  const hit = cache.get(file);
  if (hit) return hit;

  let result = fallback;
  try {
    const { data } = await sharp(file).resize(48, 48, { fit: 'cover' }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    const buckets: Bucket[] = Array.from({ length: 18 }, (_, i) => ({ w: 0, n: 0, r: 0, g: 0, b: 0, hue: i * 20 + 10 }));
    let total = 0;
    for (let i = 0; i < data.length; i += 3) {
      const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
      const [h, s, l] = rgbToHsl(r, g, b);
      total++;
      if (s < 0.3 || l < 0.18 || l > 0.9) continue;
      const w = s * s;
      const k = buckets[Math.floor(h / 20) % 18];
      k.w += w;
      k.n++;
      k.r += r * w;
      k.g += g * w;
      k.b += b * w;
    }
    const ranked = buckets.filter((k) => k.w > 0).sort((x, y) => y.w - x.w);
    const main = ranked[0];
    // Too little colour in the art: keep the fallback.
    if (main && main.w > total * 0.02) {
      const accent = ranked.find((k) => hueGap(k.hue, main.hue) >= 60 && k.n >= total * 0.025);
      const pick = accent ?? main;
      // Blend in the neighbouring hue groups so the colour isn't cut off at a group edge.
      const near = buckets.filter((k) => hueGap(k.hue, pick.hue) <= 20);
      const w = near.reduce((t, k) => t + k.w, 0);
      result = vivid(
        near.reduce((t, k) => t + k.r, 0) / w,
        near.reduce((t, k) => t + k.g, 0) / w,
        near.reduce((t, k) => t + k.b, 0) / w,
      );
    }
  } catch {
    // Unreadable image: keep the fallback.
  }
  cache.set(file, result);
  return result;
}
