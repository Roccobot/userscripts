// NSFR on X: the app windows and buttons are hidden, a tap on a link to the app opens the web
// address (or X's login, for an action that needs an account), X's own 'Show' button opens each
// 18+ veil once, the age check stays exactly as X made it, and the page of a post saves its own
// video or GIF, inside a tap.
// Run from the repo root: node tests/nsfr-x.cjs [path to a copy of the script]
// Author: Rocco Casadei, a.k.a. Roccobot
// The pages copy the structure of X's mobile web: links and windows as the page serves them
// without a login, veils and age check as its public code builds them. A video is a <video> inside
// a <div> that holds React's node, whose parents carry the player's data: the same properties, in
// the same places, as on a real post. GM_xmlhttpRequest answers by itself, and a click on
// <a download> counts only inside a tap, as on a phone.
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

const MP4 = (nome) => 'https://video.twimg.com/amplify_video/1/vid/avc1/' + nome + '.mp4?tag=16';
// One post with its video. The element points to React's older copy of the node (alternate).
const VIDEO = (o) => '<article><div lang="en">' + (o.testo || 'Una luna \u2013 piena <a href="https://t.co/abc">nasa.gov</a>') + '</div>' +
  '<div id="' + o.id + '" style="height:' + (o.alto || 200) + 'px"><video style="width:100%;height:100%"></video></div></article>' +
  '<script>(function () { const dati = ' + JSON.stringify({
    hostKey: o.hostKey === undefined ? o.post + ':9' : o.hostKey, mediaPermalink: 'https://x.com/NASA/status/' + o.post + '/video/' + (o.n || 1),
    src: 'https://video.twimg.com/amplify_video/1/pl/a.m3u8', progressiveSrc: o.pronto, content: { contentType: o.gif ? 'gif' : 'video' },
    controlBarTopContent: o.varianti ? { props: { media: { video_info: { variants: o.varianti } } } } : null
  }) + '; const lettore = { memoizedProps: { className: "x" }, return: null, alternate: { memoizedProps: dati } };' +
  'document.getElementById("' + o.id + '")["__reactFiber$prova"] = { memoizedProps: {}, alternate: null, return: { memoizedProps: null, alternate: null, return: lettore } }; })()</script>';
const VARIANTI = [
  { content_type: 'application/x-mpegURL', url: 'https://video.twimg.com/amplify_video/1/pl/a.m3u8' },
  { content_type: 'video/mp4', bitrate: 832000, url: MP4('640x360') },
  { content_type: 'video/mp4', bitrate: 10368000, url: MP4('1920x1080') },
  { content_type: 'video/mp4', bitrate: 2176000, url: MP4('1280x720') }
];
const SHIM = `window.__chiesti = []; window.__salvati = []; window.__ignorati = [];
window.GM_registerMenuCommand = function () {};
window.GM_xmlhttpRequest = function (o) {
  window.__chiesti.push(o.url);
  setTimeout(function () { o.onload({ status: 200, response: new Blob(['dati'], { type: 'video/mp4' }) }); }, 100);
};
HTMLAnchorElement.prototype.click = function () {
  if (this.download) (window.event && window.event.isTrusted ? window.__salvati : window.__ignorati).push(this.download);
};`;
const TASTO = `(document.getElementById('rb-nsfr-dl') || {}).textContent || null`;

const CASI = [
  { nome: 'video del post: l\'MP4 migliore, non quello di una risposta', url: 'https://x.com/NASA/status/1',
    pagina: pagina(VIDEO({ id: 'r', post: '2', pronto: MP4('risposta'), alto: 500 }) + VIDEO({ id: 'v', post: '1', pronto: MP4('1280x720'), varianti: VARIANTI })),
    tasto: '⬇️ Download video', file: MP4('1920x1080'), nomeFile: 'NASA - Una luna - piena.mp4' },
  { nome: 'video senza l\'elenco delle qualità: l\'MP4 del lettore', url: 'https://x.com/NASA/status/1',
    pagina: pagina(VIDEO({ id: 'v', post: '1', pronto: MP4('1280x720'), testo: ' ' })),
    tasto: '⬇️ Download video', file: MP4('1280x720'), nomeFile: 'NASA - 1.mp4' },
  { nome: 'GIF', url: 'https://x.com/NASA/status/1',
    pagina: pagina(VIDEO({ id: 'v', post: '1', gif: true, hostKey: null, pronto: 'https://video.twimg.com/tweet_video/G.mp4' })),
    tasto: '⬇️ Download GIF (MP4)', file: 'https://video.twimg.com/tweet_video/G.mp4', nomeFile: 'NASA - Una luna - piena.mp4' },
  { nome: 'due video nel post: quello dell\'indirizzo', url: 'https://x.com/NASA/status/1/video/2',
    pagina: pagina(VIDEO({ id: 'a', post: '1', pronto: MP4('primo'), alto: 300 }) + VIDEO({ id: 'b', post: '1', n: 2, pronto: MP4('secondo') })),
    tasto: '⬇️ Download video 2', file: MP4('secondo'), nomeFile: 'NASA - Una luna - piena 2.mp4' },
  { nome: 'due video nel post: scorrendo, quello sullo schermo', url: 'https://x.com/NASA/status/1',
    pagina: pagina(VIDEO({ id: 'a', post: '1', pronto: MP4('primo') }) + '<div style="height:3000px"></div>' + VIDEO({ id: 'b', post: '1', n: 2, pronto: MP4('secondo') })),
    controlla: `(async () => { const prima = ${TASTO}; scrollTo(0, 9999); await new Promise((r) => setTimeout(r, 600)); return { prima, dopo: ${TASTO} }; })()`,
    buono: (r) => r.prima === '⬇️ Download video 1' && r.dopo === '⬇️ Download video 2' },
  { nome: 'pagina di un profilo, e post col video solo in una risposta: nessun tasto', url: 'https://x.com/NASA',
    pagina: pagina(VIDEO({ id: 'v', post: '1', pronto: MP4('x') })),
    controlla: `(async () => { const profilo = ${TASTO}; history.pushState(null, '', '/NASA/status/3'); document.body.append('x'); await new Promise((r) => setTimeout(r, 500));
      const risposta = ${TASTO}; history.pushState(null, '', '/NASA/status/1'); document.body.append('x'); await new Promise((r) => setTimeout(r, 500)); return { profilo, risposta, post: ${TASTO} }; })()`,
    buono: (r) => r.profilo === null && r.risposta === null && r.post === '⬇️ Download video' },
  { nome: 'vista a tutto schermo: il tasto sopra i comandi, e toccarlo non la chiude', url: 'https://x.com/NASA/status/1/video/1',
    pagina: pagina('<div role="dialog" style="position:fixed;inset:0;background:#000">' + VIDEO({ id: 'v', post: '1', pronto: MP4('x') }) +
      '<button id="riga1" style="position:absolute;left:0;bottom:0;width:100%;height:60px">a</button><div id="riga2" role="slider" style="position:absolute;left:0;bottom:60px;width:100%;height:30px"></div></div>' +
      '<script>window.fuori = 0; document.addEventListener("pointerdown", (e) => { if (!e.target.closest("[role=dialog]")) fuori++; });</script>'),
    prima: '#rb-nsfr-dl',
    controlla: `({ sotto: Math.round(innerHeight - document.getElementById('rb-nsfr-dl').getBoundingClientRect().bottom), fuori })`,
    buono: (r) => r.sotto === 98 && r.fuori === 0 },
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
    await ctx.addInitScript(SHIM);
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
    } else if (c.tasto) {
      const tasto = await p.evaluate(TASTO);
      r = { tasto };
      if (tasto === c.tasto) {
        await p.tap('#rb-nsfr-dl');
        await p.waitForTimeout(400);
        r.pronto = await p.evaluate(TASTO);
        await p.tap('#rb-nsfr-dl');
        await p.waitForTimeout(200);
        Object.assign(r, await p.evaluate(() => ({ chiesti: window.__chiesti, salvati: window.__salvati, ignorati: window.__ignorati })));
      }
      ok = tasto === c.tasto && r.pronto === '💾 Save' && r.chiesti.join() === c.file && r.salvati.join() === c.nomeFile && !r.ignorati.length;
    } else {
      if (c.prima) { await p.tap(c.prima); await p.waitForTimeout(300); }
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
