// NSFR on X: the app windows and buttons are hidden, a tap on a link to the app opens the web
// address (or X's login, for an action that needs an account), X's own 'Show' button opens each
// 18+ veil once, and the age check stays exactly as X made it.
// Run from the repo root: node tests/nsfr-x.cjs [path to a copy of the script]
// Author: Rocco Casadei, a.k.a. Roccobot
// The pages copy the structure of X's mobile web: links and windows as the page serves them
// without a login, veils and age check as its public code builds them.
const { chromium, devices } = require('playwright');
const fs = require('fs');
const path = require('path');
const script = fs.readFileSync(process.argv[2] || path.join(__dirname, '..', 'NSFR.user.js'), 'utf8');

const app = (percorso, ct) => 'https://m.x.com' + percorso + (percorso.includes('?') ? '&amp;' : '?') + 'launch_app_store=true' + (ct ? '&amp;ct=' + ct : '');
const pagina = (dentro) => '<!doctype html><html><head><title>X</title></head><body><main>' + dentro + '</main></body></html>';
// A covered media: the blurred inert <div>, and next to its wrapper the dark layer with 'Show'.
const VELO = '<div id="v" class="relative"><div class="h-full w-full overflow-hidden"><div id="foto" aria-hidden="true" inert class="h-full w-full blur-2xl">foto</div></div>' +
  '<div class="absolute inset-0 z-10 flex items-center justify-center bg-black/55 p-6"><button data-slot="xds-button">Show</button></div></div>' +
  '<script>window.tocchi = 0; (function () { const v = document.getElementById("v"), f = document.getElementById("foto"), velo = v.lastElementChild;' +
  'const copri = () => { f.setAttribute("inert", ""); f.classList.add("blur-2xl"); n.remove(); v.append(velo); };' +
  'const n = document.createElement("button"); n.id = "hide"; n.textContent = "Hide"; n.onclick = copri;' +
  'velo.querySelector("button").onclick = () => { tocchi++; f.removeAttribute("inert"); f.classList.remove("blur-2xl"); velo.remove(); v.append(n); }; })()</script>';

const visibile = `(s) => { const e = document.querySelector(s); return !!e && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().height > 0; }`;
const LINK = (id, href) => '<p><a id="' + id + '" href="' + href + '">' + id + '</a></p>';
// A post of the timeline: the whole card changes page from X's code, without a link under the tap.
const POST = '<div id="card" role="article"><article><a href="' + app('/NASA/status/1', 'engagement_view_post') + '">2 h</a><p id="testo">testo del post</p><button id="b">altro</button></article></div>' +
  '<script>document.getElementById("card").onclick = (e) => { if (!e.target.closest("a,button")) location.assign("' + app('/NASA/status/1', 'engagement_view_post').replace(/&amp;/g, '&') + '"); }</script>';
const CASI = [
  { nome: 'finestra e pulsanti dell\'app nascosti, accesso visibile', url: 'https://x.com/NASA',
    pagina: pagina('<a id="accedi" href="/i/jf/onboarding/web?mode=login">Accedi</a><a id="apri" data-slot="xds-button" href="' + app('/NASA') + '">Apri</a>' +
      LINK('post', app('/NASA/status/1', 'engagement_view_post')) +
      '<div id="finestra" role="dialog"><a data-slot="xds-button" href="' + app('/NASA', 'profile-modal') + '">Apri X</a></div>' +
      '<div id="altra" role="dialog">Un\'altra finestra di X</div>'),
    controlla: `(() => { const v = ${visibile}; return { accedi: v('#accedi'), apri: v('#apri'), finestra: v('#finestra'), altra: v('#altra'), post: v('#post') }; })()`,
    buono: (r) => r.accedi && !r.apri && !r.finestra && r.altra && r.post },
  { nome: 'la verifica dell\'età resta com\'è', url: 'https://x.com/i/age_verification/start',
    pagina: pagina('<div id="eta" role="dialog"><a id="v" data-slot="xds-button" href="' + app('/i/age_verification/start?age=16', 'rw-null') + '">Apri l\'app X</a></div>'),
    controlla: `(() => { const v = ${visibile}; return { eta: v('#eta'), tasto: v('#v') }; })()`,
    buono: (r) => r.eta && r.tasto },
  { nome: 'tocco su un post: la pagina Web', url: 'https://x.com/NASA', pagina: pagina(LINK('a', app('/NASA/status/1/photo/1', 'engagement_view_media'))),
    tocca: '#a', arrivo: 'https://x.com/NASA/status/1/photo/1' },
  { nome: 'tocco sul testo di un post: la pagina Web', url: 'https://x.com/NASA', pagina: pagina(POST),
    tocca: '#testo', arrivo: 'https://x.com/NASA/status/1' },
  { nome: 'lo stesso, in un browser senza Navigation API', url: 'https://x.com/NASA', pagina: pagina(POST), senzaNavigation: true,
    tocca: '#testo', arrivo: 'https://x.com/NASA/status/1' },
  { nome: 'un pulsante dentro il post non cambia pagina', url: 'https://x.com/NASA', pagina: pagina(POST), senzaNavigation: true,
    tocca: '#b', arrivo: 'https://x.com/NASA' },
  { nome: 'i parametri propri dell\'indirizzo restano', url: 'https://x.com/NASA', pagina: pagina(LINK('a', app('/NASA?sort=popular', 'engagement_generic'))),
    tocca: '#a', arrivo: 'https://x.com/NASA?sort=popular' },
  { nome: 'tocco su Mi piace: l\'accesso dal Web, poi il post', url: 'https://x.com/NASA', pagina: pagina(LINK('a', app('/NASA/status/1', 'engagement_like'))),
    tocca: '#a', arrivo: 'https://x.com/i/jf/onboarding/web?mode=login&redirect_after_login=%2FNASA%2Fstatus%2F1' },
  { nome: 'tocco sulla verifica dell\'età: va dove vuole X', url: 'https://x.com/NASA', pagina: pagina(LINK('a', app('/i/age_verification/start?age=16', 'rw-null'))),
    tocca: '#a', arrivo: 'https://m.x.com/i/age_verification/start?age=16&launch_app_store=true&ct=rw-null' },
  { nome: 'indirizzo arrivato con il rimando all\'app: ripulito', url: 'https://x.com/NASA?launch_app_store=true&ct=x', pagina: pagina('NASA'),
    controlla: 'location.href', buono: (r) => r === 'https://x.com/NASA' },
  { nome: 'velo 18+ aperto una volta, e Nascondi resta valido', url: 'https://x.com/NASA', pagina: pagina(VELO),
    controlla: `(async () => { const f = document.getElementById('foto'); await new Promise((r) => setTimeout(r, 400)); const aperto = !f.hasAttribute('inert');
      document.getElementById('hide').click(); await new Promise((r) => setTimeout(r, 3000)); return { aperto, tocchi, nascosto: f.hasAttribute('inert') }; })()`,
    buono: (r) => r.aperto && r.tocchi === 1 && r.nascosto },
  { nome: 'contenuto in attesa della verifica: Show non si preme', url: 'https://x.com/NASA',
    pagina: pagina('<div class="bg-black p-6"><a id="s" data-slot="xds-button" href="/i/age_verification/start?screen_name=a&amp;status_id=1">Show</a></div>'),
    controlla: `(async () => { await new Promise((r) => setTimeout(r, 800)); return { u: location.href, v: (${visibile})('#s') }; })()`,
    buono: (r) => r.u === 'https://x.com/NASA' && r.v },
  { nome: 'avviso sul profilo 18+ aperto', url: 'https://x.com/prova',
    pagina: pagina('<div><button onclick="document.title = \'aperto\'">Yes, view profile</button><a href="/settings/content_you_see">Change settings</a></div>'),
    controlla: 'document.title', buono: (r) => r === 'aperto' }
];

(async () => {
  const b = await chromium.launch();
  let tutto = true;
  for (const c of CASI) {
    const ctx = await b.newContext({ ...devices['Pixel 7'] });
    await ctx.route(/^https?:\/\//, (r) => r.request().resourceType() === 'document'
      ? r.fulfill({ contentType: 'text/html; charset=utf-8', body: c.pagina }) : r.abort());
    await ctx.addInitScript('window.GM_registerMenuCommand = function () {};');
    if (c.senzaNavigation) await ctx.addInitScript("Object.defineProperty(window, 'navigation', { value: undefined });");
    // Only the first page gets the script: what matters after a tap is the address it asked for.
    await ctx.addInitScript('if (!sessionStorage.fatto) { sessionStorage.fatto = 1;' + script + '\n}');
    const p = await ctx.newPage();
    await p.goto(c.url, { waitUntil: 'load' });
    await p.waitForTimeout(300);
    let r, ok;
    if (c.tocca) {
      await p.tap(c.tocca);
      await p.waitForTimeout(500);
      r = p.url();
      ok = r === c.arrivo;
    } else {
      r = await p.evaluate(c.controlla);
      ok = c.buono(r);
    }
    console.log((ok ? 'OK  ' : 'FALLITA ') + c.nome + ': ' + JSON.stringify(r));
    tutto = tutto && ok;
    await ctx.close();
  }
  await b.close();
  process.exit(tutto ? 0 : 1);
})();
