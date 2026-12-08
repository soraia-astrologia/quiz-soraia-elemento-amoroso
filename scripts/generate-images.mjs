/**
 * Gera public/og.png (1200x630) e public/apple-touch-icon.png (180x180).
 * Uso: node scripts/generate-images.mjs   (precisa do Playwright com Chromium instalado)
 * Rode de novo se mudar o título da abertura ou a marca.
 */
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
import path from 'node:path';

// require() acha o Playwright instalado no projeto ou globalmente (NODE_PATH).
const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// Fonte embutida em base64 (setContent não carrega arquivos locais).
const font = (w) =>
  `data:font/woff2;base64,${readFileSync(
    path.join(root, `node_modules/@fontsource/poppins/files/poppins-latin-${w}-normal.woff2`),
  ).toString('base64')}`;

const tri = {
  fogo: '<path d="M24 6 L44 40 L4 40 Z"/>',
  terra: '<path d="M4 8 L44 8 L24 42 Z"/><path d="M8 21 L40 21"/>',
  ar: '<path d="M24 6 L44 40 L4 40 Z"/><path d="M8 28 L40 28"/>',
  agua: '<path d="M4 8 L44 8 L24 42 Z"/>',
};
const sym = (el, s) =>
  `<svg width="${s}" height="${s}" viewBox="0 0 48 48" fill="none" stroke="#D4A24A" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">${tri[el]}</svg>`;
const moon = (s) =>
  `<svg width="${s}" height="${s}" viewBox="0 0 48 48" fill="none"><circle cx="24" cy="24" r="21" stroke="#D4A24A" stroke-width="1.5"/><path fill="#D4A24A" d="M24.23 12A12 12 0 1 0 34.97 28.87A10 10 0 1 1 24.23 12Z"/></svg>`;

const css = `
@font-face{font-family:P;font-weight:300;src:url(${font(300)})}
@font-face{font-family:P;font-weight:400;src:url(${font(400)})}
@font-face{font-family:P;font-weight:600;src:url(${font(600)})}
*{margin:0;box-sizing:border-box} body{font-family:P;background:#000;color:#EDE3D6}
.bg{position:absolute;inset:0;background:
 radial-gradient(120% 90% at 0% 0%,rgba(90,34,8,.95) 0%,rgba(26,7,2,.8) 42%,transparent 72%),
 radial-gradient(60% 70% at 100% 100%,rgba(196,144,106,.45) 0%,rgba(90,34,8,.2) 45%,transparent 75%),#000}`;

const og = `<html><head><style>${css}
.wrap{position:relative;width:1200px;height:630px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
.brand{display:flex;flex-direction:column;align-items:center;gap:8px;margin-bottom:34px}
.n{font-weight:600;font-size:16px;letter-spacing:.42em;padding-left:.42em}
.t{font-size:12px;letter-spacing:.34em;padding-left:.34em;color:#BFB3A6}
h1{font-weight:300;font-size:66px;line-height:1.12}
p{margin-top:18px;font-size:22px;color:#BFB3A6}
.row{display:flex;gap:56px;margin-top:40px}
</style></head><body><div class="wrap"><div class="bg"></div><div style="position:relative;display:flex;flex-direction:column;align-items:center">
<div class="brand"><span class="n">SORAIA</span>${moon(34)}<span class="t">ASTROLOGIA DO AMOR</span></div>
<h1>Qual é o seu<br/>Elemento Amoroso?</h1>
<p>Fogo, Terra, Ar ou Água · 8 perguntas · 1 minuto</p>
<div class="row">${['fogo', 'terra', 'ar', 'agua'].map((e) => sym(e, 52)).join('')}</div>
</div></div></body></html>`;

const icon = `<html><head><style>${css}</style></head><body style="width:180px;height:180px;display:flex;align-items:center;justify-content:center;background:#000">${moon(132)}</body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(og, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: path.join(root, 'public/og.png') });
await page.setViewportSize({ width: 180, height: 180 });
await page.setContent(icon);
await page.screenshot({ path: path.join(root, 'public/apple-touch-icon.png') });
await browser.close();
console.log('public/og.png e public/apple-touch-icon.png gerados');
