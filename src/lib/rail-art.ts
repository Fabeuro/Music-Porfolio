/**
 * Little vector pieces for the animated side rails (desktop only).
 * Each piece is an SVG 100 units wide. Classes are styled in SideRails.astro:
 *   s = thin line, sa = accent line, f = light fill, a = accent fill,
 *   k = dark ink (on accent), t = small mono text, o = outlined display text.
 * Extra classes add motion: blink, eq, spin, chase, slide, glitch.
 */

const W = 100;

/** Small deterministic random generator, so the art is the same on every build. */
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

const svg = (h: number, body: string, cls = '') =>
  `<svg class="piece ${cls}" viewBox="0 0 ${W} ${h}" width="${W}" height="${h}" aria-hidden="true" focusable="false">${body}</svg>`;

const hex = (cx: number, cy: number, r: number) => {
  const dy = r * 0.866;
  return `M${cx - r} ${cy}L${cx - r / 2} ${cy - dy}L${cx + r / 2} ${cy - dy}L${cx + r} ${cy}L${cx + r / 2} ${cy + dy}L${cx - r / 2} ${cy + dy}Z`;
};

/** Registration mark: a plus with two offset squares. */
export const cross = (x = 50) =>
  svg(
    24,
    `<path class="s" d="M${x} 3v18M${x - 9} 12h18"/>` +
      `<rect class="f" x="${x + 8}" y="16" width="3" height="3"/><rect class="f" x="${x - 11}" y="5" width="3" height="3"/>`,
  );

/** A few lines of mono "log" text under a small play arrow. */
export const code = (lines: string[]) =>
  svg(
    16 + lines.length * 11,
    `<path class="a" d="M4 2l8 5-8 5z"/>` +
      lines.map((l, i) => `<text class="t" x="4" y="${26 + i * 11}">${l}</text>`).join(''),
  );

/** Two hexagon badges: a filled "01" and an outlined "X". */
export const hexes = () =>
  svg(
    32,
    `<path class="a" d="${hex(20, 16, 15)}"/><text class="k tb" x="20" y="19.5" text-anchor="middle">01</text>` +
      `<path class="s" d="${hex(48, 16, 15)}"/><text class="t tb" x="48" y="19.5" text-anchor="middle">X</text>` +
      `<path class="s" d="${hex(80, 16, 11)}"/><path class="a blink" d="M76 12l8 4-8 4z"/>`,
  );

/** Dot grid. */
export const dots = (cols = 6, rows = 5) => {
  let body = '';
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) body += `<circle class="f" cx="${8 + c * 9}" cy="${4 + r * 9}" r="1.4"/>`;
  return svg(rows * 9, body);
};

/** Diagonal hazard stripes with a vertical warning label. */
export const hazard = (label = 'HIGH GAIN // CAUTION') => {
  const h = 120;
  let stripes = '';
  for (let y = -16; y < h + 16; y += 12) stripes += `<path class="a" d="M0 ${y + 14}L14 ${y}V${y + 6}L0 ${y + 20}Z"/>`;
  return svg(
    h,
    `<svg x="6" y="0" width="14" height="${h}">${stripes}</svg>` +
      `<text class="t" transform="translate(34 ${h - 2}) rotate(-90)">${label}</text>` +
      `<path class="s" d="M44 0v${h}"/>`,
  );
};

/** Barcode with digits underneath. */
export const barcode = (seed = 7, digits = '4 7 0 3 2 0 2 6') => {
  const r = rng(seed);
  let x = 4;
  let bars = '';
  while (x < 94) {
    const w = 1 + Math.floor(r() * 3);
    bars += `<rect class="f" x="${x}" y="2" width="${w}" height="26"/>`;
    x += w + 1 + Math.floor(r() * 2);
  }
  return svg(40, bars + `<text class="t" x="4" y="38">${digits}</text>`);
};

/** Bouncing equalizer bars around a center line. */
export const eq = (bars = 14) => {
  let body = `<path class="s" d="M2 22h96"/>`;
  for (let i = 0; i < bars; i++) {
    const h = 8 + Math.round(Math.abs(Math.sin(i * 1.7)) * 30);
    body += `<rect class="a eq" style="animation-delay:${-(i * 0.13).toFixed(2)}s" x="${6 + i * 6.5}" y="${22 - h / 2}" width="3.5" height="${h}"/>`;
  }
  return svg(44, body);
};

/** Concentric rings with a slowly turning dashed accent ring. */
export const rings = () =>
  svg(
    60,
    `<circle class="s" cx="50" cy="30" r="8"/><circle class="s" cx="50" cy="30" r="16"/><circle class="s" cx="50" cy="30" r="28"/>` +
      `<circle class="sa spin" cx="50" cy="30" r="22" stroke-dasharray="6 5"/>` +
      `<path class="s" d="M50 0v60M18 30h64"/><rect class="a blink" x="48" y="28" width="4" height="4"/>`,
  );

/** Dashed frame with a big outlined number. */
export const frame = (num = '02') =>
  svg(
    64,
    `<rect class="s" x="3" y="3" width="94" height="58" stroke-dasharray="3 3"/>` +
      `<path class="s" d="M0 3h8M3 0v8M92 61h8M97 56v8"/>` +
      `<text class="o" x="12" y="50" font-size="40">${num}</text><rect class="a" x="${12 + num.length * 24}" y="44" width="6" height="6"/>`,
  );

/** Vertical ruler with a marker that slides along it. */
export const ruler = () => {
  const h = 110;
  let ticks = '';
  for (let y = 5; y <= h - 5; y += 5) {
    const long = (y - 5) % 25 === 0;
    ticks += `<path class="s" d="M10 ${y}h${long ? 12 : 6}"/>`;
    if (long) ticks += `<text class="t" x="26" y="${y + 2.5}">${String(y - 5).padStart(2, '0')}</text>`;
  }
  return svg(h, `<path class="s" d="M10 5v${h - 10}"/>` + ticks + `<path class="a slide" d="M2 1l6 4-6 4z"/>`);
};

/** Three stacked chevrons that light up one after another. */
export const chevrons = () =>
  svg(
    44,
    [0, 1, 2]
      .map((i) => `<path class="sa chase" style="animation-delay:${i * 0.25}s" d="M34 ${6 + i * 12}l16 8 16-8"/>`)
      .join(''),
  );

/** Pixel noise block, a few cells in accent, some blinking. */
export const pixels = (seed = 3) => {
  const r = rng(seed);
  let body = '';
  for (let row = 0; row < 8; row++)
    for (let c = 0; c < 13; c++) {
      const v = r();
      if (v < 0.42) continue;
      const cls = v > 0.93 ? 'a blink' : v > 0.86 ? 'a' : 'f';
      body += `<rect class="${cls}" x="${11 + c * 6}" y="${row * 6}" width="5" height="5"/>`;
    }
  return svg(48, body, 'glitch');
};

/** Placeholder box with an X through it. */
export const xbox = (label = 'IMG_04') =>
  svg(
    62,
    `<rect class="s" x="22" y="2" width="56" height="46"/><path class="s" d="M22 2l56 46M78 2L22 48"/>` +
      `<text class="t" x="22" y="60">${label}</text>`,
  );

/** Big outlined name running vertically, with a mono caption beside it. */
export const vlabel = (text: string, caption: string, length = 210) =>
  svg(
    length + 10,
    `<text class="o" transform="translate(58 ${length + 4}) rotate(-90)" font-size="26" textLength="${length}" lengthAdjust="spacingAndGlyphs">${text}</text>` +
      `<text class="t" transform="translate(72 ${length + 4}) rotate(-90)">${caption}</text>` +
      `<rect class="a" x="34" y="${length + 2}" width="6" height="6"/>`,
  );

/** Record light, play icon and a timecode. */
export const rec = (time = '00:47:12') =>
  svg(
    22,
    `<circle class="a blink" cx="8" cy="11" r="4"/><text class="t" x="16" y="14">REC</text>` +
      `<path class="s" d="M38 5l10 6-10 6z"/><text class="t" x="54" y="14">${time}</text>`,
  );

/** Segmented level meter. */
export const meter = (label = 'SIG 0.8') => {
  let body = '';
  for (let i = 0; i < 10; i++) body += `<rect class="${i < 7 ? 'a' : 's'}" x="${4 + i * 9}" y="2" width="7" height="8"/>`;
  return svg(24, body + `<text class="t" x="4" y="22">${label}</text>`, 'glitch slow');
};

/** Triangle checker tile, like a pattern swatch. */
export const triangles = (seed = 11) => {
  const r = rng(seed);
  let body = '';
  for (let row = 0; row < 4; row++)
    for (let c = 0; c < 5; c++) {
      const x = 8 + c * 17;
      const y = row * 17;
      const d =
        r() > 0.5 ? `M${x} ${y}h16v16z` : `M${x} ${y + 16}h16V${y}z`;
      body += `<path class="${r() > 0.85 ? 'a' : 'f2'}" d="${d}"/>`;
    }
  return svg(68, body);
};

export const leftRail = [
  cross(),
  code(['MM_ID NR-04', 'LOG-07_2026', '34.05N / 118.24W', '//']),
  dots(),
  vlabel('MATHÉO MOUROT', 'COMPOSER / SOUND / GAMES'),
  hexes(),
  eq(),
  barcode(),
  cross(30),
  rings(),
  chevrons(),
  triangles(),
  rec(),
  xbox(),
  meter(),
];

export const rightRail = [
  rings(),
  code(['TRK 047', '320 KBPS / 48 KHZ', 'BPM 128', 'CH 01-02']),
  pixels(),
  hazard(),
  frame('02'),
  cross(70),
  eq(11),
  vlabel('SCORE SFX DEV', 'LOS ANGELES, CA', 190),
  dots(4, 6),
  hexes(),
  ruler(),
  barcode(21, '0 2 1 9 2 0 2 7'),
  chevrons(),
  frame('47'),
  pixels(9),
];
