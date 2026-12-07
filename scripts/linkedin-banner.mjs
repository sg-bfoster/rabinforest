// LinkedIn banner generator (public/linkedin-banner-1584x396.png)
// ---------------------------------------------------------------------------
// The banner is a 1584x396 strip of tall portrait "panels", one per project,
// each a live screenshot of that project with a small dark label pill (red
// square + uppercase name) in the top-left corner. It is Brian's LinkedIn
// profile banner.
//
// HISTORY / WHY THIS FILE EXISTS: the banner PNG was committed on its own with
// no generator (commits cbf1b2f, c353385, 979f873), so there was no "source"
// to edit. This script is that source, reconstructed. If you need to change a
// panel, prefer editing the banner with a script like this over hand-painting.
//
// WHAT IT DOES: it does NOT rebuild all eight panels from scratch (seven of
// them are fine as-is). It edits the existing banner in place:
//   1. captures zapbaseball.com as a portrait panel and paints it over the
//      panel named by REPLACE (originally the RabinAI panel);
//   2. redraws ALL eight label pills larger, each auto-fit to the biggest font
//      that still fits its own panel, sitting on the real panel edges so the
//      new pill overwrites the old (smaller) one underneath.
//
// PANEL EDGES ARE UNEVEN. The eight panels are NOT 198px each. The real left
// edges (SEAMS) below were detected from the committed PNG by measuring where
// each column differs most from the previous one, over rows 70..396 (below the
// label band). If you add/remove/reorder panels, re-detect them — the detector
// is in scripts/_detect-seams.mjs-style code at the bottom of this file's git
// history, or just: for each column x, mean abs RGB diff vs x-1 over y=70..396,
// take the 7 strongest peaks spaced >=120px apart.
//
// Dependencies (Playwright + sharp) are borrowed from the backrooms repo, the
// same house pattern as scripts in led-baseball/electric-football.
//
//   node scripts/linkedin-banner.mjs
//
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';

const require = createRequire('/Users/brianfoster/GitHub/backrooms/');
const { chromium } = require('playwright');
const sharp = require('/Users/brianfoster/GitHub/backrooms/node_modules/sharp');

const REPO = dirname(dirname(fileURLToPath(import.meta.url)));
const BANNER = join(REPO, 'public', 'linkedin-banner-1584x396.png');
const TMP = join(tmpdir(), 'linkedin-banner');
const W = 1584, H = 396;

// Real left edge of each panel + the right edge (detected from the PNG).
const SEAMS = [0, 221, 408, 606, 784, 962, 1154, 1338, W];

// Panel order (left to right). `url` panels are re-captured live; the rest are
// kept from the existing banner. Set `appStore` to keep the store badge logic
// obvious even though the live hero already carries its own badge.
const PANELS = [
  { label: 'RABIN FOREST' },
  { label: 'ZAP BASEBALL', url: 'https://www.zapbaseball.com/', appStore: true,
    // hide the Play pill AND the whole badge/install row: dropping .get-app
    // collapses the mid-panel gap so the handheld rises to fill the panel, and
    // the uniform App Store badge (BADGES below) is then overlaid at the bottom
    // like the other store panels, for a uniform look.
    hide: '#play, .cta, .get-app, .go.primary.second' },
  { label: 'ASKGWINNETT' },
  { label: 'TELLSPINNERS' },
  { label: 'REV PROTECTION' },
  { label: 'LOST CORRIDORS' },
  { label: 'BUZZ BUZZ FOOTBALL' },
  { label: 'STILLTRUE' },
];

const INSET = 7;            // pill inset from each panel's real left edge
const CAP = 16, FLOOR = 9, LS = 1.4;
const panelW = (i) => SEAMS[i + 1] - SEAMS[i];

// Uniform App Store badge overlaid on every panel that has one, so they all
// match size (the originals were 55/112/144px — all different). Each badge is
// centered on the existing badge so it fully covers it. Centers were measured
// from the committed PNG (white-content / dark-body bounding boxes).
const BADGE_SVG = join(REPO, 'public', 'apps', 'app-store-badge.svg');
const BADGE_W = 160; // official badge is 119.66x40 (ratio ~2.99) -> 160x53
const BADGES = [
  { cx: 314, cy: 363 },  // Zap Baseball (bottom, matching the others)
  { cx: 508, cy: 358 },  // AskGwinnett
  { cx: 1058, cy: 363 }, // Lost Corridors
  { cx: 1246, cy: 363 }, // Buzz Buzz Football
];

const pillStyle = 'display:inline-flex;align-items:center;gap:8px;box-sizing:border-box;'
  + 'padding:6px 11px;border-radius:7px;background:#0b0d11;'
  + 'box-shadow:0 1px 3px rgba(0,0,0,.5);white-space:nowrap;';
const dot = (f) => `<span style="width:${Math.round(f * 0.6)}px;height:${Math.round(f * 0.6)}px;background:#e21b1b;border-radius:1px;flex:0 0 auto;"></span>`;
const txt = (f, t) => `<span style="font-family:'Helvetica Neue',Arial,sans-serif;font-weight:800;color:#fff;font-size:${f}px;line-height:1;letter-spacing:${LS}px;text-transform:uppercase;">${t}</span>`;
const pill = (f, t) => `<div style="${pillStyle}">${dot(f)}${txt(f, t)}</div>`;

const browser = await chromium.launch({ channel: 'chrome' });

// --- 1. capture each live panel (portrait, 2x) -----------------------------
const liveBuffers = {}; // index -> resized panel buffer
for (let i = 0; i < PANELS.length; i++) {
  const p = PANELS[i];
  if (!p.url) continue;
  const w = panelW(i);
  const vw = 460, vh = Math.round((vw * H) / w); // match the panel's aspect
  const page = await (await browser.newContext({ viewport: { width: vw, height: vh }, deviceScaleFactor: 2 })).newPage();
  await page.goto(p.url, { waitUntil: 'networkidle' }).catch(() => {});
  if (p.hide) await page.addStyleTag({ content: `${p.hide} { display: none !important; }` }).catch(() => {});
  await page.waitForTimeout(1600);
  const shot = await page.screenshot();
  await page.close();
  liveBuffers[i] = await sharp(shot).resize(w, H, { fit: 'cover', position: 'top' }).png().toBuffer();
  console.log(`captured ${p.label} -> panel ${i} [${SEAMS[i]}, ${SEAMS[i + 1]}]`);
}

// --- 2. render the label overlay (auto-fit per panel, 2x) ------------------
const page = await (await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2 })).newPage();
const fonts = [];
for (let i = 0; i < PANELS.length; i++) {
  const limit = panelW(i) - INSET - 6;
  let chosen = FLOOR;
  for (let f = CAP; f >= FLOOR; f--) {
    await page.setContent(`<body style="margin:0">${pill(f, PANELS[i].label)}</body>`, { waitUntil: 'load' });
    const w = await page.$eval('div', (e) => e.offsetWidth);
    if (w <= limit) { chosen = f; break; }
  }
  fonts.push(chosen);
}
console.log('label fonts:', PANELS.map((p, i) => `${p.label}=${fonts[i]}`).join('  '));
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
  html,body{margin:0;padding:0;width:${W}px;height:${H}px;background:transparent;}
  .pill{position:absolute;top:${INSET + 3}px;}
</style></head><body>
  ${PANELS.map((p, i) => `<div class="pill" style="left:${SEAMS[i] + INSET}px">${pill(fonts[i], p.label)}</div>`).join('')}
</body></html>`;
await page.setContent(html, { waitUntil: 'load' });
await page.waitForTimeout(150);
const overlay = await sharp(await page.screenshot({ omitBackground: true })).resize(W, H).png().toBuffer();
await page.close();
await browser.close();

// --- 3. composite: existing banner -> live panels -> label overlay ---------
// Uniform App Store badges (rasterized crisp from the SVG).
const badgePng = await sharp(BADGE_SVG, { density: 600 }).resize({ width: BADGE_W }).png().toBuffer();
const badgeH = (await sharp(badgePng).metadata()).height;
const badgeComposites = BADGES.map(({ cx, cy }) => ({
  input: badgePng, left: Math.round(cx - BADGE_W / 2), top: Math.round(cy - badgeH / 2),
}));

const composites = [
  ...Object.entries(liveBuffers).map(([i, input]) => ({ input, left: SEAMS[i], top: 0 })),
  ...badgeComposites,                 // uniform badges, over the panels
  { input: overlay, left: 0, top: 0 }, // labels on top
];
// Read the base fully into memory first — never read and write the same path.
const base = await sharp(BANNER).toBuffer();
await sharp(base).composite(composites).png().toFile(BANNER);
console.log('wrote', BANNER);
