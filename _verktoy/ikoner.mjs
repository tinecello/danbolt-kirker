// App-ikon per kirke: kirkens navn på en egen farge, så den som har flere kirker
// på telefonen ser med en gang hvilken app som hører til hvilken kirke.
// Lages ved hver bygging, så nye kirker får ikon automatisk.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const her = dirname(fileURLToPath(import.meta.url));
const FONT = join(her, 'ikonfont.ttf');
const BREDDER = JSON.parse(readFileSync(join(her, 'ikonfont-bredder.json'), 'utf8'));

import { kortNavn, appFarge } from './felt.mjs';
export { kortNavn, appFarge };

const e = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const bredde = t => [...t].reduce((s, c) => s + (BREDDER[c] ?? 0.62), 0);

// Navnet i én eller to linjer, så stort som det får plass innenfor den trygge sonen.
function svg(k) {
  const ord = kortNavn(k.navn).split(/\s+/);
  let linjer = [ord.join(' ')];
  if (ord.length > 1 && bredde(linjer[0]) > 6) {
    let best = null;
    for (let i = 1; i < ord.length; i++) {
      const l = [ord.slice(0, i).join(' '), ord.slice(i).join(' ')];
      const m = Math.max(...l.map(bredde));
      if (!best || m < best.m) best = { l, m };
    }
    linjer = best.l;
  }
  const maks = Math.max(...linjer.map(bredde));
  const fs = Math.round(Math.min(linjer.length > 1 ? 118 : 150, 360 / maks));
  const sub = Math.max(34, Math.round(fs * 0.42));
  const lh = fs * 1.05;
  const total = lh * linjer.length + sub * 1.3;
  let y = 256 - total / 2 + fs * 0.82;
  const tekst = linjer.map(l => { const t = `<text x="256" y="${y.toFixed(1)}" font-size="${fs}" font-weight="700">${e(l)}</text>`; y += lh; return t; }).join('');
  const kirke = `<text x="256" y="${(y - lh + fs * 0.2 + sub * 1.25).toFixed(1)}" font-size="${sub}" font-weight="700" fill-opacity=".72" letter-spacing="${(sub * 0.12).toFixed(1)}">KIRKE</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
<rect width="512" height="512" fill="${appFarge(k)}"/>
<g font-family="Manrope" fill="#fff" text-anchor="middle">${tekst}${kirke}</g>
</svg>`;
}

export async function lagIkoner(k, ut) {
  let Resvg;
  try { ({ Resvg } = await import('@resvg/resvg-js')); }
  catch { throw new Error('Mangler @resvg/resvg-js. Kjør «npm install» før bygging.'); }
  const mappe = join(ut, 'rediger', 'ikon');
  mkdirSync(mappe, { recursive: true });
  const kilde = svg(k);
  for (const s of [180, 192, 512]) {
    const png = new Resvg(kilde, {
      fitTo: { mode: 'width', value: s },
      font: { fontFiles: [FONT], loadSystemFonts: false, defaultFontFamily: 'Manrope' },
    }).render().asPng();
    writeFileSync(join(mappe, `${k.slug}-${s}.png`), png);
  }
}
