// Samlet publisering. Lagring fra admin, kirkens redigeringsside og panelopplasting
// skriver til GitHub med [skip netlify], så hver lagring koster ingen publisering.
// Endringene sendes ut samlet: hver natt (publiser-natt.mjs) eller med «Publiser nå» i admin.
//
// Miljøvariabler (scope: Functions):
//   GITHUB_TOKEN  – samme som for lagringen
//   BYGG_HOOK     – build hook-adressen fra Netlify (Build & deploy → Build hooks)

const REPO = 'tinecello/danbolt-kirker';
const env = n => (globalThis.Netlify?.env.get(n)) || process.env[n] || '';
const gren = () => env('KIRKER_GREN') || 'main';
const nettsted = () => (env('URL') || 'https://kirker.danbolt.no').replace(/\/$/, '');

// Filer som ikke påvirker nettsiden. Endres bare disse, publiseres ingenting.
const UTEN_BETYDNING = /(^|\/)(README|CLAUDE)\.md$|^_arkiv\//;

async function github(sti) {
  const r = await fetch(`https://api.github.com/repos/${REPO}/${sti}`, {
    headers: {
      authorization: `Bearer ${env('GITHUB_TOKEN')}`,
      accept: 'application/vnd.github+json',
      'x-github-api-version': '2022-11-28',
      'user-agent': 'kirker-danbolt',
    },
  });
  if (!r.ok) throw new Error(`GitHub svarte ${r.status} på ${sti}`);
  return r.json();
}

// Hvilken commit ligger ute nå? Bygget skriver den til /versjon.json.
async function publisertCommit() {
  const r = await fetch(`${nettsted()}/versjon.json?t=${Date.now()}`, { headers: { 'cache-control': 'no-cache' } });
  if (!r.ok) return null;
  return (await r.json().catch(() => ({}))).commit || null;
}

// Svarer { venter: true/false, antall } – antall filer som er endret siden forrige publisering.
export async function status() {
  const siste = (await github(`commits/${encodeURIComponent(gren())}`)).sha;
  const ute = await publisertCommit();
  if (ute === siste) return { venter: false, antall: 0, siste };
  if (!ute) return { venter: true, antall: null, siste }; // vet ikke hva som er ute – publiser for sikkerhets skyld
  const diff = await github(`compare/${ute}...${siste}`).catch(() => null);
  if (!diff) return { venter: true, antall: null, siste };
  const filer = (diff.files || []).map(f => f.filename).filter(f => !UTEN_BETYDNING.test(f));
  return { venter: filer.length > 0, antall: filer.length, siste };
}

// Publiserer bare hvis det faktisk finnes upubliserte endringer.
export async function publiser(hvem) {
  const s = await status();
  if (!s.venter) return { publisert: false, melding: 'Alt er allerede publisert.' };
  if (!env('BYGG_HOOK')) throw new Error('BYGG_HOOK mangler i Netlify, så siden kan ikke publiseres automatisk ennå.');
  const r = await fetch(`${env('BYGG_HOOK')}?trigger_title=${encodeURIComponent(`Samlet publisering (${hvem})`)}`, { method: 'POST', body: '{}' });
  if (!r.ok) throw new Error(`Netlify svarte ${r.status} på publiseringen.`);
  return { publisert: true, melding: 'Publiseringen er startet. Siden er oppdatert om omtrent ett minutt.' };
}
