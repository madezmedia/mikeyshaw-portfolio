#!/usr/bin/env node
/**
 * Generates standardized Brand Kit v3 raster plates for mikeyshaw.work:
 * - 5 Production System cards: public/images/systems/*.webp (1280x720)
 * - 4 Field Note / Blog Dispatch cards: public/images/blog/*.webp (1280x720)
 * - 1 OpenGraph social card: public/images/og/mikeyshaw-og.jpg + .webp (1200x630)
 *
 * Uses headless Chrome for pixel-exact HTML/SVG/typography rendering and cwebp/sips for encoding.
 */

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');

const CHROME_BIN = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const CWEBP_BIN = '/opt/homebrew/bin/cwebp';
const SIPS_BIN = '/usr/bin/sips';
const FONT_CACHE_DIR = '/tmp/kit-v3-fonts-cache';
const TMP_RENDER_DIR = '/tmp/kit-v3-render';

const TOKENS = {
  ink: '#120E24',
  deepViolet: '#1E1640',
  white: '#FFFFFF',
  mutedDark: '#C4BDE6',
  borderDark: '#3A2F6B',
  ember: '#FF6A2B',
  yellow: '#FFC93C',
  magenta: '#FF2D8A',
  blue: '#1FB6FF',
  violet: '#9B6BFF',
  glow: '#341E3E',
};

const PLAIN_A_SVG = (size = 36) => `
<svg width="${size}" height="${size}" viewBox="0 0 128 128" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs>
    <g id="ms-pinwheel-q">
      <g transform="translate(1.6 -1.6)">
        <path d="M64 64V30A34 34 0 0 1 98 64Z"/>
        <g transform="rotate(45 64 64)"><path d="M57 44L62 18.5Q64 14 66 18.5L71 44Z"/><circle cx="64" cy="7.5" r="5.5"/></g>
        <g transform="rotate(20 64 64)"><path d="M59.5 40L62.7 22.5Q64 19 65.3 22.5L68.5 40Z"/><circle cx="64" cy="12.5" r="3"/></g>
        <circle cx="64" cy="17" r="4.5" transform="rotate(72 64 64)"/>
      </g>
    </g>
  </defs>
  <g transform="translate(64 64) scale(1.08) translate(-64 -64)">
    <use href="#ms-pinwheel-q" fill="#FF2D8A"/>
    <use href="#ms-pinwheel-q" transform="rotate(90 64 64)" fill="#1FB6FF"/>
    <use href="#ms-pinwheel-q" transform="rotate(180 64 64)" fill="#FFC93C"/>
    <use href="#ms-pinwheel-q" transform="rotate(270 64 64)" fill="#9B6BFF"/>
  </g>
</svg>`;

function fileToDataUri(filePath, mime) {
  const buf = fs.readFileSync(filePath);
  return `data:${mime};base64,${buf.toString('base64')}`;
}

/**
 * Fetches Google Fonts latin .woff2 slices once into /tmp/kit-v3-fonts-cache
 * and returns embedded @font-face CSS so headless Chrome renders exact faces offline.
 */
async function getEmbeddedFontCss() {
  fs.mkdirSync(FONT_CACHE_DIR, { recursive: true });
  const cacheCssPath = path.join(FONT_CACHE_DIR, 'embedded-fonts.css');
  if (fs.existsSync(cacheCssPath) && fs.statSync(cacheCssPath).size > 10_000) {
    return fs.readFileSync(cacheCssPath, 'utf8');
  }

  const googleCssUrl =
    'https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,900;1,900&family=Raleway:wght@500;700;900&family=Roboto+Mono:wght@700&display=swap';

  const cssRes = await fetch(googleCssUrl, {
    headers: {
      'User-Agent':
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
    },
  });
  if (!cssRes.ok) {
    throw new Error(`Failed to fetch Google Fonts CSS: ${cssRes.status}`);
  }
  const cssText = await cssRes.text();

  // Extract /* latin */ blocks (exact latin subset, avoiding cyrillic/vietnamese bloat)
  const blockRegex = /\/\*\s*latin\s*\*\/\s*@font-face\s*\{([^}]+)\}/g;
  const blocks = [...cssText.matchAll(blockRegex)];
  if (blocks.length === 0) {
    throw new Error('Could not parse latin @font-face blocks from Google Fonts CSS');
  }

  const embeddedBlocks = [];
  for (const match of blocks) {
    let blockBody = match[1];
    const urlMatch = blockBody.match(/url\((https:\/\/[^)]+\.woff2)\)/);
    if (!urlMatch) continue;
    const fontUrl = urlMatch[1];
    const woffRes = await fetch(fontUrl);
    if (!woffRes.ok) {
      throw new Error(`Failed to download font ${fontUrl}: ${woffRes.status}`);
    }
    const fontBuf = Buffer.from(await woffRes.arrayBuffer());
    const dataUri = `data:font/woff2;base64,${fontBuf.toString('base64')}`;
    blockBody = blockBody.replace(fontUrl, dataUri);
    embeddedBlocks.push(`@font-face {\n${blockBody}\n}`);
  }

  const finalCss = embeddedBlocks.join('\n');
  fs.writeFileSync(cacheCssPath, finalCss, 'utf8');
  return finalCss;
}

function baseHtml({ width, height, fontCss, topBarHtml, bodyHtml, extraCss = '' }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<style>
${fontCss}

* { box-sizing: border-box; margin: 0; padding: 0; }
html, body {
  width: ${width}px;
  height: ${height}px;
  overflow: hidden;
  background: ${TOKENS.ink};
  color: ${TOKENS.white};
  font-family: "Raleway", "Helvetica Neue", Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
}

.stage {
  position: relative;
  width: ${width}px;
  height: ${height}px;
  background-color: ${TOKENS.ink};
  background-image:
    radial-gradient(circle at 82% 48%, rgba(255, 106, 43, 0.14) 0%, rgba(52, 30, 62, 0.35) 38%, transparent 72%),
    radial-gradient(rgba(196, 189, 230, 0.11) 1.15px, transparent 1.15px);
  background-size: 100% 100%, 22px 22px;
  display: flex;
  flex-direction: column;
}

.top-bar {
  width: 100%;
  height: 6px;
  flex-shrink: 0;
  display: flex;
}

.topbar-ember { background: ${TOKENS.ember}; width: 100%; height: 100%; }
.topbar-4ink > span { flex: 1; height: 100%; display: block; }

.eyebrow {
  font-family: "Roboto Mono", ui-monospace, monospace;
  font-weight: 700;
  font-size: 15px;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: ${TOKENS.ember};
  display: inline-flex;
  align-items: center;
  gap: 10px;
}
.eyebrow--yellow { color: ${TOKENS.yellow}; }

.dot {
  width: 8px;
  height: 8px;
  border-radius: 999px;
  display: inline-block;
  flex-shrink: 0;
}

h1, .h1 {
  font-family: "Playfair Display", Georgia, serif;
  font-weight: 900;
  letter-spacing: -0.02em;
  line-height: 1.02;
  color: ${TOKENS.white};
}
h1 em, .h1 em {
  font-style: italic;
  color: ${TOKENS.ember};
}
.h1--yellow em {
  color: ${TOKENS.yellow};
}

.lead {
  font-family: "Raleway", sans-serif;
  font-weight: 500;
  font-size: 20px;
  line-height: 1.48;
  color: ${TOKENS.mutedDark};
}

.mono {
  font-family: "Roboto Mono", ui-monospace, monospace;
  font-weight: 700;
  letter-spacing: 0.18em;
  text-transform: uppercase;
}

/* Status chips: solid fills with ink #120E24 text ONLY */
.chip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 5px 12px;
  border-radius: 999px;
  font-family: "Roboto Mono", ui-monospace, monospace;
  font-weight: 700;
  font-size: 12px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: ${TOKENS.ink};
  white-space: nowrap;
  line-height: 1.2;
}
.chip--inbound { background: ${TOKENS.blue}; }
.chip--emergency { background: ${TOKENS.magenta}; }
.chip--locked { background: ${TOKENS.yellow}; }
.chip--ember { background: ${TOKENS.ember}; }
.chip--violet { background: ${TOKENS.violet}; }
.chip--needs-you {
  background: transparent;
  color: ${TOKENS.white};
  border: 1.5px solid ${TOKENS.borderDark};
}

/* Kit v3 Window Frame */
.win {
  background: ${TOKENS.deepViolet};
  border: 1.5px solid ${TOKENS.borderDark};
  border-radius: 14px;
  overflow: hidden;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45);
  display: flex;
  flex-direction: column;
}
.win-bar {
  background: ${TOKENS.ink};
  border-bottom: 1px solid ${TOKENS.borderDark};
  padding: 13px 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.win-lights {
  display: flex;
  align-items: center;
  gap: 7px;
}
.win-lights span {
  width: 10px;
  height: 10px;
  border-radius: 999px;
}
.win-url {
  font-family: "Roboto Mono", ui-monospace, monospace;
  font-weight: 700;
  font-size: 13px;
  letter-spacing: 0.12em;
  color: ${TOKENS.mutedDark};
}
.win-body {
  padding: 22px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  flex: 1;
}
.win-foot {
  padding: 10px 18px;
  border-top: 1px solid ${TOKENS.borderDark};
  background: rgba(18, 14, 36, 0.7);
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-family: "Roboto Mono", ui-monospace, monospace;
  font-weight: 700;
  font-size: 11px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: ${TOKENS.mutedDark};
}

.brand-foot {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-top: auto;
}
.brand-wm {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.brand-wm-name {
  font-family: "Raleway", sans-serif;
  font-weight: 900;
  font-size: 16px;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: ${TOKENS.white};
  line-height: 1;
}
.brand-wm-bar {
  height: 4px;
  width: 100%;
  background: ${TOKENS.ember};
}
.brand-url {
  font-family: "Roboto Mono", ui-monospace, monospace;
  font-weight: 700;
  font-size: 12px;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: ${TOKENS.mutedDark};
  margin-left: auto;
}

${extraCss}
</style>
</head>
<body>
  <div class="stage">
    <div class="top-bar">${topBarHtml}</div>
    ${bodyHtml}
  </div>
</body>
</html>`;
}

function systemShell({ eyebrow, eyebrowClass = '', titleHtml, subtitle, rightHtml, topBarHtml, accent = TOKENS.ember }) {
  return `
  <div style="flex:1; display:grid; grid-template-columns: 510px 1fr; gap: 40px; padding: 48px 56px; align-items: stretch;">
    <div style="display:flex; flex-direction:column; gap: 22px;">
      <div class="eyebrow ${eyebrowClass}">
        <span class="dot" style="background:${accent}"></span>
        <span>${eyebrow}</span>
      </div>
      <div class="h1 ${eyebrowClass ? 'h1--yellow' : ''}" style="font-size: 58px;">${titleHtml}</div>
      <p class="lead">${subtitle}</p>
      <div class="brand-foot" style="padding-top: 12px;">
        ${PLAIN_A_SVG(36)}
        <div class="brand-wm">
          <span class="brand-wm-name">Mikey Shaw</span>
          <span class="brand-wm-bar" style="background:${accent}"></span>
        </div>
        <span class="brand-url">mikeyshaw.work</span>
      </div>
    </div>
    <div style="display:flex; flex-direction:column; justify-content:center;">
      ${rightHtml}
    </div>
  </div>`;
}

function blogShell({ dispatchNum, category, titleHtml, subtitle, diagramHtml }) {
  return `
  <div style="flex:1; display:grid; grid-template-columns: 540px 1fr; gap: 44px; padding: 48px 56px; align-items: stretch;">
    <div style="display:flex; flex-direction:column; gap: 22px;">
      <div style="display:flex; align-items:center; gap: 12px;">
        <span class="chip chip--ember">DISPATCH N° ${dispatchNum}</span>
        <span class="mono" style="font-size:13px; color:${TOKENS.mutedDark};">${category}</span>
      </div>
      <div class="h1" style="font-size: 52px; line-height: 1.05;">${titleHtml}</div>
      <p class="lead" style="font-size:19px;">${subtitle}</p>
      <div class="brand-foot" style="border-top:1px solid ${TOKENS.borderDark}; padding-top: 20px;">
        ${PLAIN_A_SVG(34)}
        <div class="brand-wm">
          <span class="brand-wm-name">Mikey Shaw</span>
          <span class="brand-wm-bar"></span>
        </div>
        <span class="brand-url">FIELD NOTES</span>
      </div>
    </div>
    <div style="background:${TOKENS.deepViolet}; border:1.5px solid ${TOKENS.borderDark}; border-radius:16px; padding:24px; display:flex; align-items:center; justify-content:center; box-shadow: 0 24px 60px rgba(0,0,0,0.45);">
      ${diagramHtml}
    </div>
  </div>`;
}

function buildPlates({ folanaUri, mikeyCutoutUri, fontCss }) {
  const topEmber = `<span class="topbar-ember"></span>`;
  const topFourInk = `<div class="topbar-4ink" style="display:flex; width:100%; height:100%;">
    <span style="background:${TOKENS.magenta}"></span>
    <span style="background:${TOKENS.blue}"></span>
    <span style="background:${TOKENS.yellow}"></span>
    <span style="background:${TOKENS.violet}"></span>
  </div>`;

  // 1. LogMem Protocol
  const logmemSystem = baseHtml({
    width: 1280,
    height: 720,
    fontCss,
    topBarHtml: topEmber,
    bodyHtml: systemShell({
      eyebrow: 'OPEN-SOURCE · MIT',
      titleHtml: 'LogMem<br/><em>Protocol</em>',
      subtitle: 'Redis-native shared memory on three fixed keys: Who, Now, and an append-only Log.',
      rightHtml: `
      <div class="win">
        <div class="win-bar">
          <div class="win-lights">
            <span style="background:${TOKENS.magenta}"></span>
            <span style="background:${TOKENS.yellow}"></span>
            <span style="background:${TOKENS.blue}"></span>
          </div>
          <span class="win-url">logmem://space/madez</span>
          <span class="chip chip--ember" style="padding:3px 10px; font-size:10px;">SAMPLE</span>
        </div>
        <div class="win-body">
          <div style="display:grid; grid-template-columns: repeat(3, 1fr); gap:12px;">
            <div style="background:${TOKENS.ink}; border:1px solid ${TOKENS.borderDark}; border-top:4px solid ${TOKENS.ember}; border-radius:10px; padding:14px;">
              <div class="mono" style="font-size:11px; color:${TOKENS.ember};">KEY 01</div>
              <div style="font-family:'Playfair Display',serif; font-weight:900; font-size:26px; margin:4px 0;">Who</div>
              <div style="font-size:13px; color:${TOKENS.mutedDark}; line-height:1.35;">Durable identity &amp; rules</div>
            </div>
            <div style="background:${TOKENS.ink}; border:1px solid ${TOKENS.borderDark}; border-top:4px solid ${TOKENS.blue}; border-radius:10px; padding:14px;">
              <div class="mono" style="font-size:11px; color:${TOKENS.blue};">KEY 02</div>
              <div style="font-family:'Playfair Display',serif; font-weight:900; font-size:26px; margin:4px 0;">Now</div>
              <div style="font-size:13px; color:${TOKENS.mutedDark}; line-height:1.35;">Live state &amp; blockers</div>
            </div>
            <div style="background:${TOKENS.ink}; border:1px solid ${TOKENS.borderDark}; border-top:4px solid ${TOKENS.violet}; border-radius:10px; padding:14px;">
              <div class="mono" style="font-size:11px; color:${TOKENS.violet};">KEY 03</div>
              <div style="font-family:'Playfair Display',serif; font-weight:900; font-size:26px; margin:4px 0;">Log</div>
              <div style="font-size:13px; color:${TOKENS.mutedDark}; line-height:1.35;">Append-only trail</div>
            </div>
          </div>

          <div style="background:${TOKENS.ink}; border:1px solid ${TOKENS.borderDark}; border-radius:10px; padding:18px; display:flex; flex-direction:column; gap:14px;">
            <div style="display:flex; align-items:center; justify-content:space-between; gap:12px; padding-bottom:14px; border-bottom:1px solid ${TOKENS.borderDark};">
              <span class="mono" style="font-size:13px; color:${TOKENS.ember}; letter-spacing:0.12em;">09:14</span>
              <span style="font-size:15px; font-weight:700; flex:1;">Agent picked up open shift</span>
              <span class="chip chip--inbound">STARTED</span>
            </div>
            <div style="display:flex; align-items:center; justify-content:space-between; gap:12px; padding-bottom:14px; border-bottom:1px solid ${TOKENS.borderDark};">
              <span class="mono" style="font-size:13px; color:${TOKENS.ember}; letter-spacing:0.12em;">09:18</span>
              <span style="font-size:15px; font-weight:700; flex:1;">Passed trail to QA reviewer</span>
              <span class="chip chip--violet">HANDOFF</span>
            </div>
            <div style="display:flex; align-items:center; justify-content:space-between; gap:12px;">
              <span class="mono" style="font-size:13px; color:${TOKENS.ember}; letter-spacing:0.12em;">09:24</span>
              <span style="font-size:15px; font-weight:700; flex:1;">Human signed off merge</span>
              <span class="chip chip--locked">APPROVED</span>
            </div>
          </div>
        </div>
        <div class="win-foot">
          <span>MCP + TYPESCRIPT SDK</span>
          <span>Illustrative · Not client data</span>
        </div>
      </div>`,
    }),
  });

  // 2. Mad EZ Voice AI (leads with Safety Yellow #FFC93C + 4-ink top bar)
  const madezVoiceSystem = baseHtml({
    width: 1280,
    height: 720,
    fontCss,
    topBarHtml: topFourInk,
    bodyHtml: systemShell({
      eyebrow: 'VOICE AI · CHARLOTTE TRADES',
      eyebrowClass: 'eyebrow--yellow',
      accent: TOKENS.yellow,
      titleHtml: 'Mad EZ<br/><em>Voice AI</em>',
      subtitle: '24/7 AI receptionist that answers missed calls, qualifies urgent dispatch, and locks the job.',
      rightHtml: `
      <div class="win">
        <div class="win-bar">
          <div class="win-lights">
            <span style="background:${TOKENS.magenta}"></span>
            <span style="background:${TOKENS.yellow}"></span>
            <span style="background:${TOKENS.blue}"></span>
          </div>
          <span class="win-url">madezmedia.com/dispatch</span>
          <span class="chip chip--locked" style="padding:3px 10px; font-size:10px;">SAMPLE</span>
        </div>
        <div class="win-body" style="gap:14px;">
          <div style="background:${TOKENS.ink}; border:1px solid ${TOKENS.borderDark}; border-left:4px solid ${TOKENS.blue}; border-radius:10px; padding:18px; display:flex; align-items:center; justify-content:space-between; gap:14px;">
            <div>
              <div class="mono" style="font-size:12px; color:${TOKENS.blue};">08:12 AM · HVAC</div>
              <div style="font-size:17px; font-weight:700; margin-top:4px;">Compressor check · South End</div>
              <div style="font-size:13px; color:${TOKENS.mutedDark}; margin-top:2px;">Caller matched from prior service log</div>
            </div>
            <span class="chip chip--inbound">INBOUND</span>
          </div>

          <div style="background:${TOKENS.ink}; border:1px solid ${TOKENS.borderDark}; border-left:4px solid ${TOKENS.magenta}; border-radius:10px; padding:18px; display:flex; align-items:center; justify-content:space-between; gap:14px;">
            <div>
              <div class="mono" style="font-size:12px; color:${TOKENS.magenta};">08:27 AM · PLUMBING</div>
              <div style="font-size:17px; font-weight:700; margin-top:4px;">Active main shutoff leak</div>
              <div style="font-size:13px; color:${TOKENS.mutedDark}; margin-top:2px;">Escalated to on-call tech SMS</div>
            </div>
            <span class="chip chip--emergency">EMERGENCY</span>
          </div>

          <div style="background:${TOKENS.ink}; border:1px solid ${TOKENS.borderDark}; border-left:4px solid ${TOKENS.yellow}; border-radius:10px; padding:18px; display:flex; align-items:center; justify-content:space-between; gap:14px;">
            <div>
              <div class="mono" style="font-size:12px; color:${TOKENS.yellow};">08:41 AM · ELECTRICAL</div>
              <div style="font-size:17px; font-weight:700; margin-top:4px;">Panel inspection · Tue 10:00 AM</div>
              <div style="font-size:13px; color:${TOKENS.mutedDark}; margin-top:2px;">Calendar slot booked &amp; SMS sent</div>
            </div>
            <span class="chip chip--locked">JOB LOCKED</span>
          </div>
        </div>
        <div class="win-foot">
          <span>VOICE · SMS · CALENDAR</span>
          <span>Illustrative · Not client data</span>
        </div>
      </div>`,
    }),
  });

  // 3. 20+ Agent Fleet
  const agentFleetSystem = baseHtml({
    width: 1280,
    height: 720,
    fontCss,
    topBarHtml: topEmber,
    bodyHtml: systemShell({
      eyebrow: 'PRODUCTION OPS · MULTI-AGENT',
      titleHtml: '20+ Agent<br/><em>Fleet</em>',
      subtitle: 'Specialized agent roles coordinated through one shared memory spine and explicit human sign-off.',
      rightHtml: `
      <div class="win">
        <div class="win-bar">
          <div class="win-lights">
            <span style="background:${TOKENS.magenta}"></span>
            <span style="background:${TOKENS.yellow}"></span>
            <span style="background:${TOKENS.blue}"></span>
          </div>
          <span class="win-url">fleet://coordinator</span>
          <span class="chip chip--ember" style="padding:3px 10px; font-size:10px;">GATED</span>
        </div>
        <div class="win-body" style="gap:0;">
          <div style="display:grid; grid-template-columns: repeat(2, 1fr); gap:12px;">
            <div style="background:${TOKENS.ink}; border:1px solid ${TOKENS.borderDark}; border-radius:10px; padding:14px; display:flex; justify-content:space-between; align-items:center;">
              <div>
                <div class="mono" style="font-size:11px; color:${TOKENS.blue};">LANE 01</div>
                <div style="font-size:17px; font-weight:700; margin-top:3px;">Research</div>
              </div>
              <span class="chip chip--inbound" style="font-size:10px;">ACTIVE</span>
            </div>
            <div style="background:${TOKENS.ink}; border:1px solid ${TOKENS.borderDark}; border-radius:10px; padding:14px; display:flex; justify-content:space-between; align-items:center;">
              <div>
                <div class="mono" style="font-size:11px; color:${TOKENS.ember};">LANE 02</div>
                <div style="font-size:17px; font-weight:700; margin-top:3px;">Eng QA</div>
              </div>
              <span class="chip chip--ember" style="font-size:10px;">VERIFY</span>
            </div>
            <div style="background:${TOKENS.ink}; border:1px solid ${TOKENS.borderDark}; border-radius:10px; padding:14px; display:flex; justify-content:space-between; align-items:center;">
              <div>
                <div class="mono" style="font-size:11px; color:${TOKENS.violet};">LANE 03</div>
                <div style="font-size:17px; font-weight:700; margin-top:3px;">Content</div>
              </div>
              <span class="chip chip--violet" style="font-size:10px;">DRAFT</span>
            </div>
            <div style="background:${TOKENS.ink}; border:1px solid ${TOKENS.borderDark}; border-radius:10px; padding:14px; display:flex; justify-content:space-between; align-items:center;">
              <div>
                <div class="mono" style="font-size:11px; color:${TOKENS.blue};">LANE 04</div>
                <div style="font-size:17px; font-weight:700; margin-top:3px;">SEO Audit</div>
              </div>
              <span class="chip chip--inbound" style="font-size:10px;">SYNCED</span>
            </div>
          </div>

          <!-- Central LogMem Spine SVG connector flush between lanes and gate -->
          <svg width="100%" height="84" viewBox="0 0 600 84" style="display:block;" xmlns="http://www.w3.org/2000/svg">
            <path d="M145 0 V28 Q145 42 159 42 H441 Q455 42 455 28 V0" fill="none" stroke="${TOKENS.borderDark}" stroke-width="2.5"/>
            <path d="M300 42 V84" fill="none" stroke="${TOKENS.ember}" stroke-width="3" stroke-dasharray="6 5"/>
            <rect x="200" y="23" width="200" height="38" rx="19" fill="${TOKENS.ink}" stroke="${TOKENS.ember}" stroke-width="2"/>
            <text x="300" y="47" text-anchor="middle" fill="${TOKENS.white}" font-family="Roboto Mono, monospace" font-weight="700" font-size="13" letter-spacing="2">LOGMEM SPINE</text>
          </svg>

          <!-- Approval Gate -->
          <div style="background:${TOKENS.ink}; border:2px solid ${TOKENS.ember}; border-radius:12px; padding:18px; display:flex; align-items:center; justify-content:space-between; gap:12px;">
            <div>
              <div class="mono" style="font-size:11px; color:${TOKENS.ember};">APPROVAL GATE · HUMAN IN THE LOOP</div>
              <div style="font-size:18px; font-weight:700; margin-top:4px;">Send · Spend · Merge · Deploy</div>
            </div>
            <div style="display:flex; gap:8px; flex-shrink:0;">
              <span class="chip chip--needs-you">NEEDS YOU</span>
              <span class="chip chip--locked">LOCKED</span>
            </div>
          </div>
        </div>
        <div class="win-foot">
          <span>WHO · NOW · LOG HANDOFFS</span>
          <span>Illustrative · Not client data</span>
        </div>
      </div>`,
    }),
  });

  // 4. Folana's Journal (Hybrid: clean reframed Folana portrait + Kit v3 4-stage pipeline)
  const folanaSystem = baseHtml({
    width: 1280,
    height: 720,
    fontCss,
    topBarHtml: topEmber,
    bodyHtml: `
    <div style="flex:1; display:grid; grid-template-columns: 455px 1fr; gap: 44px; padding: 46px 56px; align-items: stretch;">
      <div style="position:relative; border-radius:16px; overflow:hidden; border:1.5px solid ${TOKENS.borderDark}; background:${TOKENS.deepViolet}; box-shadow: 0 24px 60px rgba(0,0,0,0.5);">
        <img src="${folanaUri}" alt="Folana portrait" style="width:100%; height:100%; object-fit:cover; object-position:center 18%; display:block;" />
        <div style="position:absolute; inset:0; background: linear-gradient(180deg, transparent 58%, rgba(18, 14, 36, 0.92) 100%);"></div>
        <div style="position:absolute; left:20px; right:20px; bottom:20px; display:flex; align-items:center; justify-content:space-between; gap:10px;">
          <span class="chip chip--ember">EPISODE PIPELINE</span>
          <span class="mono" style="font-size:11px; color:${TOKENS.white};">DAILY RUN</span>
        </div>
      </div>

      <div style="display:flex; flex-direction:column; gap:20px;">
        <div class="eyebrow">
          <span class="dot" style="background:${TOKENS.ember}"></span>
          <span>AUTONOMOUS MEDIA PIPELINE</span>
        </div>
        <div class="h1" style="font-size: 56px;">Folana&rsquo;s <em>Journal</em></div>
        <p class="lead" style="font-size:19px;">End-to-end daily story, audio, and visual production with verifiable run logs.</p>

        <div style="display:flex; flex-direction:column; gap:11px; margin-top:4px;">
          <div style="background:${TOKENS.deepViolet}; border:1px solid ${TOKENS.borderDark}; border-radius:10px; padding:13px 16px; display:flex; align-items:center; justify-content:space-between;">
            <span class="mono" style="font-size:13px; color:${TOKENS.white}; letter-spacing:0.14em;"><span style="color:${TOKENS.ember};">01</span> &nbsp;STORY SCRIPT</span>
            <span class="chip chip--inbound" style="font-size:10px;">GENERATED</span>
          </div>
          <div style="background:${TOKENS.deepViolet}; border:1px solid ${TOKENS.borderDark}; border-radius:10px; padding:13px 16px; display:flex; align-items:center; justify-content:space-between;">
            <span class="mono" style="font-size:13px; color:${TOKENS.white}; letter-spacing:0.14em;"><span style="color:${TOKENS.ember};">02</span> &nbsp;VOICE + AUDIO</span>
            <span class="chip chip--violet" style="font-size:10px;">MASTERED</span>
          </div>
          <div style="background:${TOKENS.deepViolet}; border:1px solid ${TOKENS.borderDark}; border-radius:10px; padding:13px 16px; display:flex; align-items:center; justify-content:space-between;">
            <span class="mono" style="font-size:13px; color:${TOKENS.white}; letter-spacing:0.14em;"><span style="color:${TOKENS.ember};">03</span> &nbsp;VISUAL FRAMES</span>
            <span class="chip chip--ember" style="font-size:10px;">RENDERED</span>
          </div>
          <div style="background:${TOKENS.deepViolet}; border:1px solid ${TOKENS.borderDark}; border-radius:10px; padding:13px 16px; display:flex; align-items:center; justify-content:space-between;">
            <span class="mono" style="font-size:13px; color:${TOKENS.white}; letter-spacing:0.14em;"><span style="color:${TOKENS.ember};">04</span> &nbsp;DAILY PUBLISH</span>
            <span class="chip chip--locked" style="font-size:10px;">GUARDRAILS ON</span>
          </div>
        </div>

        <div class="brand-foot" style="padding-top: 6px;">
          ${PLAIN_A_SVG(34)}
          <div class="brand-wm">
            <span class="brand-wm-name">Mikey Shaw</span>
            <span class="brand-wm-bar"></span>
          </div>
          <span class="brand-url">mikeyshaw.work</span>
        </div>
      </div>
    </div>`,
  });

  // 5. HomeGauge Field Voice
  const homegaugeSystem = baseHtml({
    width: 1280,
    height: 720,
    fontCss,
    topBarHtml: topEmber,
    bodyHtml: systemShell({
      eyebrow: 'FIELD AUTOMATION · VOICE',
      titleHtml: 'HomeGauge<br/><em>Field Voice</em>',
      subtitle: 'Inspectors speak findings live on site and sync structured notes straight to desktop reports.',
      rightHtml: `
      <div class="win">
        <div class="win-bar">
          <div class="win-lights">
            <span style="background:${TOKENS.magenta}"></span>
            <span style="background:${TOKENS.yellow}"></span>
            <span style="background:${TOKENS.blue}"></span>
          </div>
          <span class="win-url">field://voice-bridge</span>
          <span class="chip chip--inbound" style="padding:3px 10px; font-size:10px;">VOICE IN</span>
        </div>
        <div class="win-body" style="gap:14px;">
          <!-- Waveform strip -->
          <div style="background:${TOKENS.ink}; border:1px solid ${TOKENS.borderDark}; border-radius:10px; padding:14px 18px; display:flex; align-items:center; justify-content:space-between; gap:16px;">
            <span class="mono" style="font-size:12px; color:${TOKENS.blue}; white-space:nowrap;">LIVE VOICE</span>
            <svg width="260" height="36" viewBox="0 0 260 36" xmlns="http://www.w3.org/2000/svg">
              ${[10, 22, 16, 30, 18, 28, 12, 34, 24, 14, 28, 20, 32, 14, 24, 18, 26, 12]
                .map((h, i) => {
                  const x = i * 14 + 4;
                  const y = (36 - h) / 2;
                  const fill = i % 3 === 0 ? TOKENS.ember : TOKENS.blue;
                  return `<rect x="${x}" y="${y}" width="6" height="${h}" rx="3" fill="${fill}"/>`;
                })
                .join('')}
            </svg>
            <span class="chip chip--inbound" style="font-size:10px;">INBOUND</span>
          </div>

          <!-- Structured Fields -->
          <div style="display:flex; flex-direction:column; gap:10px;">
            <div style="background:${TOKENS.ink}; border:1px solid ${TOKENS.borderDark}; border-radius:10px; padding:12px 16px; display:flex; align-items:center; justify-content:space-between;">
              <span class="mono" style="font-size:12px; color:${TOKENS.ember};">ROOF · FLASHING</span>
              <span style="font-size:14px; font-weight:700; color:${TOKENS.white};">Step flashing lifted at chimney</span>
            </div>
            <div style="background:${TOKENS.ink}; border:1px solid ${TOKENS.borderDark}; border-radius:10px; padding:12px 16px; display:flex; align-items:center; justify-content:space-between;">
              <span class="mono" style="font-size:12px; color:${TOKENS.blue};">HVAC · DELTA-T</span>
              <span style="font-size:14px; font-weight:700; color:${TOKENS.white};">18&deg;F split verified at return</span>
            </div>
            <div style="background:${TOKENS.ink}; border:1px solid ${TOKENS.borderDark}; border-radius:10px; padding:12px 16px; display:flex; align-items:center; justify-content:space-between;">
              <span class="mono" style="font-size:12px; color:${TOKENS.violet};">PANEL · 200A</span>
              <span style="font-size:14px; font-weight:700; color:${TOKENS.white};">Double-tap breaker flagged</span>
            </div>
          </div>

          <!-- Desktop Report Sync -->
          <div style="background:${TOKENS.ink}; border:1.5px solid ${TOKENS.yellow}; border-radius:10px; padding:14px 18px; display:flex; align-items:center; justify-content:space-between;">
            <div>
              <div class="mono" style="font-size:11px; color:${TOKENS.yellow};">LEGACY DESKTOP TARGET</div>
              <div style="font-size:16px; font-weight:700; margin-top:2px;">Desktop Report Mapped</div>
            </div>
            <span class="chip chip--locked">JOB LOCKED</span>
          </div>
        </div>
        <div class="win-foot">
          <span>TABLET VOICE -> DESKTOP APP</span>
          <span>Illustrative · Not client data</span>
        </div>
      </div>`,
    }),
  });

  // 6. Blog 01: Shared Brain
  const blogSharedBrain = baseHtml({
    width: 1280,
    height: 720,
    fontCss,
    topBarHtml: topEmber,
    bodyHtml: blogShell({
      dispatchNum: '01',
      category: 'AGENT MEMORY',
      titleHtml: 'Ten agents, one shared <em>brain.</em>',
      subtitle: 'Why Postgres, Notion, and graph frameworks broke down, and how Redis Sorted Sets solved it.',
      diagramHtml: `
      <svg width="560" height="540" viewBox="0 0 560 540" xmlns="http://www.w3.org/2000/svg">
        <!-- 10 agent nodes in two outer columns feeding central Redis spine -->
        ${[0, 1, 2, 3, 4]
          .map((i) => {
            const y = 66 + i * 102;
            const colors = [TOKENS.blue, TOKENS.ember, TOKENS.violet, TOKENS.blue, TOKENS.magenta];
            return `
            <path d="M96 ${y} C170 ${y}, 170 270, 224 270" fill="none" stroke="${TOKENS.borderDark}" stroke-width="2.5"/>
            <rect x="20" y="${y - 22}" width="84" height="44" rx="10" fill="${TOKENS.ink}" stroke="${colors[i]}" stroke-width="2"/>
            <text x="62" y="${y + 5}" text-anchor="middle" fill="${TOKENS.white}" font-family="Roboto Mono, monospace" font-weight="700" font-size="13">AG-0${i + 1}</text>

            <path d="M464 ${y} C390 ${y}, 390 270, 336 270" fill="none" stroke="${TOKENS.borderDark}" stroke-width="2.5"/>
            <rect x="456" y="${y - 22}" width="84" height="44" rx="10" fill="${TOKENS.ink}" stroke="${colors[(i + 2) % 5]}" stroke-width="2"/>
            <text x="498" y="${y + 5}" text-anchor="middle" fill="${TOKENS.white}" font-family="Roboto Mono, monospace" font-weight="700" font-size="13">AG-${i + 6 < 10 ? '0' : ''}${i + 6}</text>
            `;
          })
          .join('')}

        <!-- Central Spine Card -->
        <rect x="184" y="106" width="192" height="328" rx="16" fill="${TOKENS.ink}" stroke="${TOKENS.ember}" stroke-width="2.5"/>
        <text x="280" y="142" text-anchor="middle" fill="${TOKENS.mutedDark}" font-family="Roboto Mono, monospace" font-weight="700" font-size="12" letter-spacing="2">LOGMEM · REDIS</text>

        <rect x="206" y="168" width="148" height="66" rx="10" fill="${TOKENS.deepViolet}" stroke="${TOKENS.ember}" stroke-width="2"/>
        <text x="280" y="198" text-anchor="middle" fill="${TOKENS.ember}" font-family="Roboto Mono, monospace" font-weight="700" font-size="13" letter-spacing="2">WHO</text>
        <text x="280" y="219" text-anchor="middle" fill="${TOKENS.white}" font-family="Raleway, sans-serif" font-weight="700" font-size="13">Identity &amp; Rules</text>

        <rect x="206" y="250" width="148" height="66" rx="10" fill="${TOKENS.deepViolet}" stroke="${TOKENS.blue}" stroke-width="2"/>
        <text x="280" y="280" text-anchor="middle" fill="${TOKENS.blue}" font-family="Roboto Mono, monospace" font-weight="700" font-size="13" letter-spacing="2">NOW</text>
        <text x="280" y="301" text-anchor="middle" fill="${TOKENS.white}" font-family="Raleway, sans-serif" font-weight="700" font-size="13">Current State</text>

        <rect x="206" y="332" width="148" height="66" rx="10" fill="${TOKENS.deepViolet}" stroke="${TOKENS.violet}" stroke-width="2"/>
        <text x="280" y="362" text-anchor="middle" fill="${TOKENS.violet}" font-family="Roboto Mono, monospace" font-weight="700" font-size="13" letter-spacing="2">LOG</text>
        <text x="280" y="383" text-anchor="middle" fill="${TOKENS.white}" font-family="Raleway, sans-serif" font-weight="700" font-size="13">Sorted Set Trail</text>
      </svg>`,
    }),
  });

  // 7. Blog 02: Self-Organizing Fleet
  const blogSelfOrganizing = baseHtml({
    width: 1280,
    height: 720,
    fontCss,
    topBarHtml: topEmber,
    bodyHtml: blogShell({
      dispatchNum: '02',
      category: 'AGENT MEMORY',
      titleHtml: 'Self-organizing fleets that <em>learn.</em>',
      subtitle: 'Synchronizing durable context, live state, and append-only timelines across independent fleets.',
      diagramHtml: `
      <svg width="560" height="540" viewBox="0 0 560 540" xmlns="http://www.w3.org/2000/svg">
        <!-- Closed loop orbit -->
        <circle cx="280" cy="270" r="184" fill="none" stroke="${TOKENS.borderDark}" stroke-width="3" stroke-dasharray="10 8"/>
        <circle cx="280" cy="270" r="76" fill="${TOKENS.ink}" stroke="${TOKENS.ember}" stroke-width="2.5"/>
        <text x="280" y="264" text-anchor="middle" fill="${TOKENS.ember}" font-family="Roboto Mono, monospace" font-weight="700" font-size="12" letter-spacing="2">SHARED</text>
        <text x="280" y="289" text-anchor="middle" fill="${TOKENS.white}" font-family="Playfair Display, serif" font-weight="900" font-size="24">Memory</text>

        <!-- 4 Cardinal Loop States -->
        <g transform="translate(190, 32)">
          <rect width="180" height="72" rx="12" fill="${TOKENS.ink}" stroke="${TOKENS.blue}" stroke-width="2.5"/>
          <text x="90" y="31" text-anchor="middle" fill="${TOKENS.blue}" font-family="Roboto Mono, monospace" font-weight="700" font-size="13" letter-spacing="2">01 · RUN</text>
          <text x="90" y="53" text-anchor="middle" fill="${TOKENS.white}" font-family="Raleway, sans-serif" font-weight="700" font-size="15">Execute shift</text>
        </g>

        <g transform="translate(384, 234)">
          <rect width="166" height="72" rx="12" fill="${TOKENS.ink}" stroke="${TOKENS.violet}" stroke-width="2.5"/>
          <text x="83" y="31" text-anchor="middle" fill="${TOKENS.violet}" font-family="Roboto Mono, monospace" font-weight="700" font-size="13" letter-spacing="2">02 · LOG</text>
          <text x="83" y="53" text-anchor="middle" fill="${TOKENS.white}" font-family="Raleway, sans-serif" font-weight="700" font-size="15">Append trail</text>
        </g>

        <g transform="translate(190, 436)">
          <rect width="180" height="72" rx="12" fill="${TOKENS.ink}" stroke="${TOKENS.yellow}" stroke-width="2.5"/>
          <text x="90" y="31" text-anchor="middle" fill="${TOKENS.yellow}" font-family="Roboto Mono, monospace" font-weight="700" font-size="13" letter-spacing="2">03 · AUDIT</text>
          <text x="90" y="53" text-anchor="middle" fill="${TOKENS.white}" font-family="Raleway, sans-serif" font-weight="700" font-size="15">Catch friction</text>
        </g>

        <g transform="translate(10, 234)">
          <rect width="166" height="72" rx="12" fill="${TOKENS.ink}" stroke="${TOKENS.ember}" stroke-width="2.5"/>
          <text x="83" y="31" text-anchor="middle" fill="${TOKENS.ember}" font-family="Roboto Mono, monospace" font-weight="700" font-size="13" letter-spacing="2">04 · ADAPT</text>
          <text x="83" y="53" text-anchor="middle" fill="${TOKENS.white}" font-family="Raleway, sans-serif" font-weight="700" font-size="15">Update rules</text>
        </g>
      </svg>`,
    }),
  });

  // 8. Blog 03: Operational Analytics
  const blogOperationalAnalytics = baseHtml({
    width: 1280,
    height: 720,
    fontCss,
    topBarHtml: topEmber,
    bodyHtml: blogShell({
      dispatchNum: '03',
      category: 'AI SYSTEMS',
      titleHtml: 'Operational data turned into <em>decisions.</em>',
      subtitle: 'Turning messy logs, call transcripts, and CRM trails into one clear morning brief.',
      diagramHtml: `
      <svg width="560" height="540" viewBox="0 0 560 540" xmlns="http://www.w3.org/2000/svg">
        <!-- 3 messy stream sources on left -->
        <rect x="24" y="88" width="164" height="76" rx="12" fill="${TOKENS.ink}" stroke="${TOKENS.blue}" stroke-width="2"/>
        <text x="106" y="121" text-anchor="middle" fill="${TOKENS.blue}" font-family="Roboto Mono, monospace" font-weight="700" font-size="12" letter-spacing="2">STREAM 01</text>
        <text x="106" y="145" text-anchor="middle" fill="${TOKENS.white}" font-family="Raleway, sans-serif" font-weight="700" font-size="17">Call Transcripts</text>

        <rect x="24" y="232" width="164" height="76" rx="12" fill="${TOKENS.ink}" stroke="${TOKENS.violet}" stroke-width="2"/>
        <text x="106" y="265" text-anchor="middle" fill="${TOKENS.violet}" font-family="Roboto Mono, monospace" font-weight="700" font-size="12" letter-spacing="2">STREAM 02</text>
        <text x="106" y="289" text-anchor="middle" fill="${TOKENS.white}" font-family="Raleway, sans-serif" font-weight="700" font-size="17">CRM Trails</text>

        <rect x="24" y="376" width="164" height="76" rx="12" fill="${TOKENS.ink}" stroke="${TOKENS.magenta}" stroke-width="2"/>
        <text x="106" y="409" text-anchor="middle" fill="${TOKENS.magenta}" font-family="Roboto Mono, monospace" font-weight="700" font-size="12" letter-spacing="2">STREAM 03</text>
        <text x="106" y="433" text-anchor="middle" fill="${TOKENS.white}" font-family="Raleway, sans-serif" font-weight="700" font-size="17">Ops Logs</text>

        <!-- Funnel Paths -->
        <path d="M188 126 C260 126, 240 270, 304 270" fill="none" stroke="${TOKENS.blue}" stroke-width="3"/>
        <path d="M188 270 H304" fill="none" stroke="${TOKENS.violet}" stroke-width="3"/>
        <path d="M188 414 C260 414, 240 270, 304 270" fill="none" stroke="${TOKENS.magenta}" stroke-width="3"/>

        <!-- Output Morning Brief Card -->
        <rect x="304" y="128" width="232" height="284" rx="16" fill="${TOKENS.ink}" stroke="${TOKENS.ember}" stroke-width="2.5"/>
        <rect x="324" y="150" width="144" height="26" rx="13" fill="${TOKENS.ember}"/>
        <text x="396" y="168" text-anchor="middle" fill="${TOKENS.ink}" font-family="Roboto Mono, monospace" font-weight="700" font-size="11" letter-spacing="1.5">MORNING BRIEF</text>

        <text x="324" y="212" fill="${TOKENS.white}" font-family="Playfair Display, serif" font-weight="900" font-size="24">Clear Actions</text>

        <rect x="324" y="236" width="192" height="40" rx="8" fill="${TOKENS.deepViolet}" stroke="${TOKENS.borderDark}"/>
        <circle cx="342" cy="256" r="5" fill="${TOKENS.blue}"/>
        <text x="356" y="261" fill="${TOKENS.white}" font-family="Raleway, sans-serif" font-weight="700" font-size="14">3 callbacks queued</text>

        <rect x="324" y="288" width="192" height="40" rx="8" fill="${TOKENS.deepViolet}" stroke="${TOKENS.borderDark}"/>
        <circle cx="342" cy="308" r="5" fill="${TOKENS.yellow}"/>
        <text x="356" y="313" fill="${TOKENS.white}" font-family="Raleway, sans-serif" font-weight="700" font-size="14">2 jobs locked</text>

        <rect x="324" y="340" width="192" height="40" rx="8" fill="${TOKENS.deepViolet}" stroke="${TOKENS.borderDark}"/>
        <circle cx="342" cy="360" r="5" fill="${TOKENS.magenta}"/>
        <text x="356" y="365" fill="${TOKENS.white}" font-family="Raleway, sans-serif" font-weight="700" font-size="14">1 flag needs you</text>
      </svg>`,
    }),
  });

  // 9. Blog 04: Automated Content Pipelines
  const blogContentPipelines = baseHtml({
    width: 1280,
    height: 720,
    fontCss,
    topBarHtml: topEmber,
    bodyHtml: blogShell({
      dispatchNum: '04',
      category: 'AUTOMATION',
      titleHtml: 'Automated pipelines with human <em>sign-off.</em>',
      subtitle: 'Connecting LLM drafting, webhooks, and explicit review gates so a human owns every word.',
      diagramHtml: `
      <div style="width:100%; display:flex; flex-direction:column; gap:18px;">
        <div style="background:${TOKENS.ink}; border:1px solid ${TOKENS.borderDark}; border-radius:12px; padding:18px 20px; display:flex; align-items:center; justify-content:space-between;">
          <div>
            <div class="mono" style="font-size:11px; color:${TOKENS.blue};">STEP 01</div>
            <div style="font-size:19px; font-weight:700; margin-top:3px;">Draft &amp; Structure</div>
          </div>
          <span class="chip chip--inbound">DRAFT</span>
        </div>

        <div style="background:${TOKENS.ink}; border:1px solid ${TOKENS.borderDark}; border-radius:12px; padding:18px 20px; display:flex; align-items:center; justify-content:space-between;">
          <div>
            <div class="mono" style="font-size:11px; color:${TOKENS.violet};">STEP 02</div>
            <div style="font-size:19px; font-weight:700; margin-top:3px;">Structured Webhook</div>
          </div>
          <span class="chip chip--violet">QUEUED</span>
        </div>

        <div style="background:${TOKENS.ink}; border:2px solid ${TOKENS.ember}; border-radius:12px; padding:20px; display:flex; align-items:center; justify-content:space-between;">
          <div>
            <div class="mono" style="font-size:11px; color:${TOKENS.ember};">STEP 03 · HUMAN GATE</div>
            <div style="font-size:20px; font-weight:700; margin-top:3px;">Operator Review &amp; Edit</div>
          </div>
          <span class="chip chip--needs-you">NEEDS YOU</span>
        </div>

        <div style="background:${TOKENS.ink}; border:1px solid ${TOKENS.borderDark}; border-radius:12px; padding:18px 20px; display:flex; align-items:center; justify-content:space-between;">
          <div>
            <div class="mono" style="font-size:11px; color:${TOKENS.yellow};">STEP 04</div>
            <div style="font-size:19px; font-weight:700; margin-top:3px;">Verified Ship</div>
          </div>
          <span class="chip chip--locked">APPROVED</span>
        </div>
      </div>`,
    }),
  });

  // 10. OpenGraph Card (1200x630)
  const ogCard = baseHtml({
    width: 1200,
    height: 630,
    fontCss,
    topBarHtml: topEmber,
    bodyHtml: `
    <div style="flex:1; position:relative; display:grid; grid-template-columns: 740px 1fr; padding: 54px 60px 0 60px; overflow:hidden;">
      <div style="display:flex; flex-direction:column; gap:24px; padding-bottom: 48px;">
        <div style="display:flex; align-items:center; gap:16px;">
          ${PLAIN_A_SVG(48)}
          <div class="brand-wm">
            <span class="brand-wm-name" style="font-size:24px;">Mikey Shaw</span>
            <span class="brand-wm-bar" style="height:5px; margin-top:3px;"></span>
          </div>
        </div>

        <div class="eyebrow" style="margin-top:8px;">
          <span class="dot" style="background:${TOKENS.ember}"></span>
          <span>FRACTIONAL CTO &middot; HEAD OF AI</span>
        </div>

        <div class="h1" style="font-size: 62px; line-height: 1.03;">
          AI systems that answer, book, and <em>remember.</em>
        </div>

        <p class="lead" style="font-size:21px; max-width:600px;">
          Built for real operations with LogMem shared memory and human approval gates.
        </p>

        <div style="margin-top:auto; display:flex; align-items:center; gap:16px;">
          <span class="chip chip--ember">MIKEYSHAW.WORK</span>
          <span class="mono" style="font-size:13px; color:${TOKENS.mutedDark};">CHARLOTTE, NC &middot; MAD EZ MEDIA</span>
        </div>
      </div>

      <div style="position:relative; height:100%; display:flex; align-items:flex-end; justify-content:center;">
        <img
          src="${mikeyCutoutUri}"
          alt="Mikey Shaw"
          style="height: 550px; width: auto; max-width: none; object-fit: contain; object-position: bottom center; display:block; filter: drop-shadow(0 18px 40px rgba(0,0,0,0.6));"
        />
      </div>
    </div>`,
  });

  return [
    { name: 'systems/logmem-protocol', width: 1280, height: 720, format: 'webp', html: logmemSystem },
    { name: 'systems/mad-ez-voice-ai', width: 1280, height: 720, format: 'webp', html: madezVoiceSystem },
    { name: 'systems/agent-fleet', width: 1280, height: 720, format: 'webp', html: agentFleetSystem },
    { name: 'systems/folanas-journal', width: 1280, height: 720, format: 'webp', html: folanaSystem },
    { name: 'systems/homegauge-field-voice', width: 1280, height: 720, format: 'webp', html: homegaugeSystem },
    { name: 'blog/shared-brain', width: 1280, height: 720, format: 'webp', html: blogSharedBrain },
    { name: 'blog/self-organizing-fleet', width: 1280, height: 720, format: 'webp', html: blogSelfOrganizing },
    { name: 'blog/operational-analytics', width: 1280, height: 720, format: 'webp', html: blogOperationalAnalytics },
    { name: 'blog/automated-content-pipelines', width: 1280, height: 720, format: 'webp', html: blogContentPipelines },
    { name: 'og/mikeyshaw-og', width: 1200, height: 630, format: 'og', html: ogCard },
  ];
}

function renderPlate(plate) {
  const safeName = plate.name.replace(/\//g, '__');
  const htmlPath = path.join(TMP_RENDER_DIR, `${safeName}.html`);
  const pngPath = path.join(TMP_RENDER_DIR, `${safeName}.png`);
  fs.writeFileSync(htmlPath, plate.html, 'utf8');

  execFileSync(
    CHROME_BIN,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      '--hide-scrollbars',
      '--force-device-scale-factor=1',
      `--window-size=${plate.width},${plate.height}`,
      '--run-all-compositor-stages-before-draw',
      '--virtual-time-budget=4000',
      `--screenshot=${pngPath}`,
      `file://${htmlPath}`,
    ],
    { stdio: 'pipe' }
  );

  if (plate.format === 'webp') {
    const outWebp = path.join(REPO_ROOT, 'public/images', `${plate.name}.webp`);
    fs.mkdirSync(path.dirname(outWebp), { recursive: true });
    execFileSync(CWEBP_BIN, ['-quiet', '-q', '88', '-m', '6', pngPath, '-o', outWebp], {
      stdio: 'pipe',
    });
    return [outWebp];
  }

  // OG card: produce both JPEG (for max social scraper compatibility) and WebP
  const outJpg = path.join(REPO_ROOT, 'public/images', `${plate.name}.jpg`);
  const outWebp = path.join(REPO_ROOT, 'public/images', `${plate.name}.webp`);
  fs.mkdirSync(path.dirname(outJpg), { recursive: true });
  execFileSync(
    SIPS_BIN,
    ['-s', 'format', 'jpeg', '-s', 'formatOptions', '88', pngPath, '--out', outJpg],
    { stdio: 'pipe' }
  );
  execFileSync(CWEBP_BIN, ['-quiet', '-q', '88', '-m', '6', pngPath, '-o', outWebp], {
    stdio: 'pipe',
  });
  return [outJpg, outWebp];
}

async function main() {
  fs.mkdirSync(TMP_RENDER_DIR, { recursive: true });

  const folanaSourcePath = path.join(REPO_ROOT, 'scripts/assets/folana-source.jpg');
  const mikeyCutoutPath = path.join(REPO_ROOT, 'public/images/mikey-shaw-cutout.png');

  if (!fs.existsSync(folanaSourcePath)) {
    throw new Error(`Missing Folana source asset at ${folanaSourcePath}`);
  }
  if (!fs.existsSync(mikeyCutoutPath)) {
    throw new Error(`Missing Mikey cutout at ${mikeyCutoutPath}`);
  }

  console.log('Loading Kit v3 fonts...');
  const fontCss = await getEmbeddedFontCss();

  const folanaUri = fileToDataUri(folanaSourcePath, 'image/jpeg');
  const mikeyCutoutUri = fileToDataUri(mikeyCutoutPath, 'image/png');

  const plates = buildPlates({ folanaUri, mikeyCutoutUri, fontCss });

  for (const plate of plates) {
    const outputs = renderPlate(plate);
    for (const out of outputs) {
      const sizeKb = (fs.statSync(out).size / 1024).toFixed(1);
      console.log(`Rendered ${path.relative(REPO_ROOT, out)} (${plate.width}x${plate.height}, ${sizeKb} KB)`);
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
