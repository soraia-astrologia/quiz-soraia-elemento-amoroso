/**
 * Gera no navegador a imagem 1080 x 1920 para os stories (Canvas API, sem servidor).
 */
import { BRAND, ELEMENT_LABEL, RESULTS, SHARE_IMAGE, type Element } from '../content/quiz';
import { CRESCENT_PATH, SYMBOLS } from './symbols';

const W = 1080;
const H = 1920;
const C = {
  text: '#EDE3D6',
  muted: '#BFB3A6',
  gold: '#D4A24A',
};

async function ensureFonts() {
  if (!('fonts' in document)) return;
  await Promise.all([
    document.fonts.load('300 56px Poppins'),
    document.fonts.load('400 40px Poppins'),
    document.fonts.load('600 44px Poppins'),
    document.fonts.load('700 150px Poppins'),
  ]).catch(() => undefined);
}

/** Texto centralizado com espaçamento entre letras (funciona mesmo sem ctx.letterSpacing). */
function spaced(ctx: CanvasRenderingContext2D, text: string, cx: number, y: number, spacing: number) {
  const chars = [...text];
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const total = widths.reduce((s, w) => s + w, 0) + spacing * (chars.length - 1);
  let x = cx - total / 2;
  ctx.textAlign = 'left';
  chars.forEach((ch, i) => {
    ctx.fillText(ch, x, y);
    x += widths[i] + spacing;
  });
  ctx.textAlign = 'center';
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function drawSymbol(ctx: CanvasRenderingContext2D, el: Element, cx: number, cy: number, size: number, lineWidth: number) {
  const k = size / 48;
  ctx.save();
  ctx.translate(cx - size / 2, cy - size / 2);
  ctx.strokeStyle = C.gold;
  ctx.lineWidth = lineWidth;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  for (const s of SYMBOLS[el]) {
    ctx.beginPath();
    s.points.forEach(([x, y], i) => (i ? ctx.lineTo(x * k, y * k) : ctx.moveTo(x * k, y * k)));
    if (s.closed) ctx.closePath();
    ctx.stroke();
  }
  ctx.restore();
}

function drawMoonMark(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.save();
  ctx.strokeStyle = C.gold;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  // Lua crescente (mesmo desenho do SVG, escalado da grade 48 x 48).
  const k = (r * 2) / 42;
  ctx.translate(cx - 24 * k, cy - 24 * k);
  ctx.scale(k, k);
  ctx.fillStyle = C.gold;
  ctx.fill(new Path2D(CRESCENT_PATH));
  ctx.restore();
}

function background(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, W, H);

  const g1 = ctx.createRadialGradient(0, 0, 0, 0, 0, 1300);
  g1.addColorStop(0, 'rgba(90,34,8,0.95)');
  g1.addColorStop(0.45, 'rgba(26,7,2,0.85)');
  g1.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, W, H);

  const g2 = ctx.createRadialGradient(W, H, 0, W, H, 1000);
  g2.addColorStop(0, 'rgba(196,144,106,0.55)');
  g2.addColorStop(0.4, 'rgba(90,34,8,0.25)');
  g2.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g2;
  ctx.fillRect(0, 0, W, H);

  // Estrelas discretas, sempre nas mesmas posições.
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 90; i++) {
    const x = rnd() * W;
    const y = rnd() * H;
    const r = 0.8 + rnd() * 1.8;
    const alpha = 0.15 + rnd() * 0.35;
    // Sem estrelas atrás do símbolo e dos textos.
    if (x > 90 && x < W - 90 && ((y > 120 && y < 380) || (y > 480 && y < 1560) || y > 1680)) continue;
    ctx.fillStyle = `rgba(237,227,214,${alpha})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

export async function renderShareImage(element: Element, handle: string): Promise<Blob> {
  await ensureFonts();
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas indisponível');
  const r = RESULTS[element];

  background(ctx);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';

  // Marca
  ctx.fillStyle = C.text;
  ctx.font = '600 30px Poppins, sans-serif';
  spaced(ctx, BRAND.name, W / 2, 190, 12);
  drawMoonMark(ctx, W / 2, 262, 40);
  ctx.fillStyle = C.muted;
  ctx.font = '400 22px Poppins, sans-serif';
  spaced(ctx, BRAND.tagline, W / 2, 350, 8);

  // Símbolo
  drawSymbol(ctx, element, W / 2, 680, 340, 9);

  // Título
  ctx.fillStyle = C.muted;
  ctx.font = '300 54px Poppins, sans-serif';
  ctx.fillText(SHARE_IMAGE.heading, W / 2, 1000);

  ctx.fillStyle = C.text;
  ctx.font = '700 168px Poppins, sans-serif';
  ctx.fillText(ELEMENT_LABEL[element], W / 2, 1180);

  ctx.fillStyle = C.gold;
  ctx.font = '400 56px Poppins, sans-serif';
  ctx.fillText(r.subtitle, W / 2, 1270);

  // Divisor
  ctx.strokeStyle = 'rgba(212,162,74,0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 70, 1345);
  ctx.lineTo(W / 2 + 70, 1345);
  ctx.stroke();

  // Frase do padrão
  ctx.fillStyle = C.text;
  ctx.font = '300 50px Poppins, sans-serif';
  const lines = wrap(ctx, `“${r.shareLine}”`, 840);
  lines.forEach((l, i) => ctx.fillText(l, W / 2, 1440 + i * 70));

  // Rodapé em pílula
  const footer = SHARE_IMAGE.footer(handle);
  ctx.font = '600 42px Poppins, sans-serif';
  const fw = ctx.measureText(footer).width + 100;
  const fx = W / 2 - fw / 2;
  const fy = 1700;
  const fh = 100;
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(fx, fy, fw, fh, fh / 2);
  ctx.stroke();
  ctx.fillStyle = C.text;
  ctx.fillText(footer, W / 2, fy + 64);

  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob falhou'))), 'image/png'),
  );
}

/** Gera o arquivo PNG. Chame antes do toque (o iOS exige o share logo após o gesto). */
export async function prepareShareFile(element: Element, handle: string): Promise<File> {
  const blob = await renderShareImage(element, handle);
  return new File([blob], SHARE_IMAGE.fileName(element), { type: 'image/png' });
}

/** Compartilha (Web Share API com arquivo) ou baixa o PNG. */
export async function shareOrDownload(file: File): Promise<'shared' | 'downloaded' | 'cancelled'> {
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: SHARE_IMAGE.shareTitle });
      return 'shared';
    } catch (e) {
      if ((e as DOMException)?.name === 'AbortError') return 'cancelled';
      // Outro erro (ex.: permissão): cai para download.
    }
  }
  const url = URL.createObjectURL(file);
  const a = document.createElement('a');
  a.href = url;
  a.download = file.name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return 'downloaded';
}
