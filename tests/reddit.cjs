// Reddit Roccobot: the app panels go, the 18+ veil opens, and each kind of post saves its real
// file, inside a tap, with the button clear of what the site pins to the bottom.
// Run from the repo root: node tests/reddit.cjs [path to a copy of the script]
// Author: Rocco Casadei, a.k.a. Roccobot
// Each case is a page built like the real ones (measured on 2026-11-29), served at Reddit's real
// address, with the real userscript injected at document-start. GM_xmlhttpRequest is stubbed: it
// records every address asked for and answers from a table, so no network is needed. As in
// tests/nsfwa-save.cjs, a click on <a download> counts only while a trusted event is being
// dispatched, because mobile browsers drop a download started without a user gesture.
// The pages are served with charset=utf-8: without it the dash in a title arrives garbled and the
// file name check fails. Traps of a session's container, where the live sites are measured:
// Playwright's own HTTP client (ctx.request) skips the proxy and gets '403 Blocked by egress
// policy' from i.redd.it, while curl gets through; and the RedGIFs path cannot be tried there,
// because the proxy changes address between the token and the file, and the second call answers
// 401. The RedGIFs path is confirmed on the phone.
const { chromium, devices } = require('playwright');
const fs = require('fs');
const path = require('path');
const script = fs.readFileSync(process.argv[2] || path.join(__dirname, '..', 'RedditRoccobot.user.js'), 'utf8');

const SHIM = (risposte) => `
window.GM_registerMenuCommand = function () {};
window.__chiesti = [];
var RISPOSTE = ${JSON.stringify(risposte)};
window.GM_xmlhttpRequest = function (o) {
  window.__chiesti.push({ url: o.url, auth: (o.headers && o.headers.Authorization) || '' });
  var r = RISPOSTE[o.url];
  setTimeout(function () {
    if (!r) { o.onload({ status: 404, responseText: '', response: null }); return; }
    o.onload({ status: 200, responseText: r.testo || '', response: new Blob([r.testo || 'dati'], { type: r.tipo || 'application/octet-stream' }) });
  }, 200);
};
window.__salvati = [];
window.__ignorati = [];
HTMLAnchorElement.prototype.click = function () {
  if (!this.download) return;
  (window.event && window.event.isTrusted ? window.__salvati : window.__ignorati).push(this.download);
};`;

const post = (attr, dentro) => '<!doctype html><html><head><title>Reddit</title></head><body><main>' +
  '<shreddit-post id="t3_abc" permalink="/r/prova/comments/abc/titolo_prova/" post-title="Titolo \u2013 prova" ' + attr + '>' +
  (dentro || '') + '</shreddit-post></main></body></html>';

const MPD = '<?xml version="1.0"?><MPD><Period>' +
  '<AdaptationSet contentType="video" mimeType="video/mp4">' +
  '<Representation height="480"><BaseURL>CMAF_480.mp4</BaseURL></Representation>' +
  '<Representation height="1080"><BaseURL>CMAF_1080.mp4</BaseURL></Representation>' +
  '<Representation height="720"><BaseURL>CMAF_720.mp4</BaseURL></Representation></AdaptationSet>' +
  '<AdaptationSet contentType="audio" mimeType="audio/mp4"><Representation><BaseURL>CMAF_AUDIO_128.mp4</BaseURL></Representation></AdaptationSet>' +
  '</Period></MPD>';

const PACCHETTO = JSON.stringify({ playbackMp4s: { duration: 10, permutations: [
  { source: { dimensions: { height: 480, width: 270 }, url: 'https://packaged-media.redd.it/vid/pb/m2-res_480p.mp4?s=1' } },
  { source: { dimensions: { height: 1280, width: 720 }, url: 'https://packaged-media.redd.it/vid/pb/m2-res_1280p.mp4?s=3' } },
  { source: { dimensions: { height: 854, width: 480 }, url: 'https://packaged-media.redd.it/vid/pb/m2-res_854p.mp4?s=2' } }
] } }).replace(/"/g, '&quot;');

const URL_POST = 'https://www.reddit.com/r/prova/comments/abc/titolo_prova/';
const CASI = [
  // A Reddit GIF is saved as the MP4 the post page plays, the widest of the player's copies
  // (owner's correction of 2026-11-30: 1.2 MB of H.264 against 37 MB of GIF on his example).
  { nome: 'GIF di Reddit: l\'MP4 più largo che la pagina riproduce', url: URL_POST,
    pagina: post('post-type="gif" domain="i.redd.it" content-href="https://i.redd.it/abc.gif"',
      '<shreddit-player src="https://cf.preview.redd.it/abc.gif?width=640&format=mp4&s=1">' +
      '<source src="https://cf.preview.redd.it/abc.gif?width=1000&format=mp4&s=2" type="video/mp4"></shreddit-player>'),
    risposte: { 'https://cf.preview.redd.it/abc.gif?width=1000&format=mp4&s=2': { tipo: 'video/mp4' } },
    tasto: '⬇️ Download GIF (MP4)', file: 'https://cf.preview.redd.it/abc.gif?width=1000&format=mp4&s=2', nomeFile: 'Titolo - prova.mp4' },
  { nome: 'GIF di Reddit senza MP4 nella pagina: la GIF', url: URL_POST,
    pagina: post('post-type="gif" domain="i.redd.it" content-href="https://i.redd.it/abc.gif"'),
    risposte: { 'https://i.redd.it/abc.gif': { tipo: 'image/gif' } },
    tasto: '⬇️ Download GIF', file: 'https://i.redd.it/abc.gif', nomeFile: 'Titolo - prova.gif' },
  { nome: 'video di Reddit, il file pronto più alto (con l\'audio)', url: URL_POST,
    pagina: post('post-type="video" domain="v.redd.it" content-href="https://v.redd.it/vid"',
      '<shreddit-player packaged-media-json="' + PACCHETTO + '"></shreddit-player>'),
    risposte: { 'https://packaged-media.redd.it/vid/pb/m2-res_1280p.mp4?s=3': { tipo: 'video/mp4' } },
    tasto: '⬇️ Download video', file: 'https://packaged-media.redd.it/vid/pb/m2-res_1280p.mp4?s=3', nomeFile: 'Titolo - prova.mp4' },
  { nome: 'video di Reddit senza file pronto: la traccia video più alta, senza audio', url: URL_POST,
    pagina: post('post-type="video" domain="v.redd.it" content-href="https://v.redd.it/vid"'),
    risposte: { 'https://v.redd.it/vid/DASHPlaylist.mpd': { testo: MPD }, 'https://v.redd.it/vid/CMAF_1080.mp4': { tipo: 'video/mp4' } },
    tasto: '⬇️ Download video (no sound)', file: 'https://v.redd.it/vid/CMAF_1080.mp4', nomeFile: 'Titolo - prova.mp4' },
  { nome: 'RedGIFs: il token, poi il file HD come MP4', url: URL_POST,
    pagina: post('post-type="link" domain="redgifs.com" content-href="https://www.redgifs.com/watch/nuttydapperwoodstorks"'),
    risposte: {
      'https://api.redgifs.com/v2/auth/temporary': { testo: JSON.stringify({ token: 'T0K' }) },
      'https://api.redgifs.com/v2/gifs/nuttydapperwoodstorks': { testo: JSON.stringify({ gif: { urls: { hd: 'https://media.redgifs.com/NuttyDapperWoodstorks.mp4', sd: 'https://media.redgifs.com/NuttyDapperWoodstorks-mobile.mp4' } } }) },
      'https://media.redgifs.com/NuttyDapperWoodstorks.mp4': { tipo: 'video/mp4' }
    },
    tasto: '⬇️ Download GIF (MP4)', file: 'https://media.redgifs.com/NuttyDapperWoodstorks.mp4', nomeFile: 'Titolo - prova.mp4',
    extra: (chiesti) => chiesti.some((c) => /\/v2\/gifs\//.test(c.url) && c.auth === 'Bearer T0K') },
  { nome: 'Imgur .gifv: il suo MP4', url: URL_POST,
    pagina: post('post-type="link" domain="i.imgur.com" content-href="https://i.imgur.com/AbC123.gifv"'),
    risposte: { 'https://i.imgur.com/AbC123.mp4': { tipo: 'video/mp4' } },
    tasto: '⬇️ Download GIF (MP4)', file: 'https://i.imgur.com/AbC123.mp4', nomeFile: 'Titolo - prova.mp4' },
  { nome: 'foto: nessun tasto', url: URL_POST,
    pagina: post('post-type="image" domain="i.redd.it" content-href="https://i.redd.it/abc.jpeg"'),
    risposte: {}, tasto: null },
  { nome: 'feed: nessun tasto', url: 'https://www.reddit.com/r/prova/',
    pagina: post('post-type="gif" domain="i.redd.it" content-href="https://i.redd.it/abc.gif"'),
    risposte: {}, tasto: null },
  // The two app panels go (the bottom sheet also when it comes later), each 18+ veil is opened
  // with its own button, and a spoiler veil stays. The veil is a stand-in of Reddit's element:
  // a shadow root with one button that clears the 'blurred' attribute, as measured on 2026-11-29.
  { nome: 'pannelli dell\'app tolti, velo 18+ aperto, velo spoiler lasciato', url: URL_POST,
    pagina: '<!doctype html><html><head><title>Reddit</title><script>' +
      'customElements.define("shreddit-blurred-container", class extends HTMLElement { connectedCallback() {' +
      ' if (this.shadowRoot) return; const r = this.attachShadow({ mode: "open" }); const b = document.createElement("button");' +
      ' b.textContent = "View NSFW content"; b.onclick = () => this.removeAttribute("blurred"); r.append(b, document.createElement("slot")); } });' +
      '</script></head><body><main>' +
      '<xpromo-nsfw-blocking-container><shreddit-blurred-container id="nsfw" blurred reason="nsfw"><div slot="revealed">post</div>' +
      '</shreddit-blurred-container><a slot="view-in-app-button" href="https://reddit.app.link/">View in app</a></xpromo-nsfw-blocking-container>' +
      '<shreddit-blurred-container id="spoiler" blurred reason="spoiler"><div slot="revealed">spoiler</div></shreddit-blurred-container>' +
      '<configured-xpromo-modal></configured-xpromo-modal>' +
      '<rpl-bottom-sheet dialog-classname="configured-xpromo configured-xpromo-bottom-sheet" open>Download the Reddit app</rpl-bottom-sheet>' +
      '</main></body></html>',
    risposte: {},
    dopo: () => {
      const s = document.createElement('rpl-bottom-sheet');
      s.setAttribute('dialog-classname', 'configured-xpromo configured-xpromo-bottom-sheet');
      document.body.appendChild(s);
    },
    controlla: () => ({
      pannelli: document.querySelectorAll('xpromo-nsfw-blocking-container, configured-xpromo-modal, rpl-bottom-sheet[dialog-classname*="configured-xpromo"]').length,
      app: document.querySelectorAll('[slot="view-in-app-button"]').length,
      nsfw: document.getElementById('nsfw').hasAttribute('blurred'),
      spoiler: document.getElementById('spoiler').hasAttribute('blurred')
    }),
    buono: (r) => r.pannelli === 0 && r.app === 0 && r.nsfw === false && r.spoiler === true },
  // A bar fixed to the bottom of the screen: the button moves just above it, and goes back to
  // 16 px when the bar goes.
  { nome: 'il tasto si sposta sopra una barra fissa in fondo', url: URL_POST,
    pagina: post('post-type="gif" domain="i.redd.it" content-href="https://i.redd.it/abc.gif"',
      '<div id="barra" style="position:fixed;left:0;right:0;bottom:0;height:80px;background:#222"></div>'),
    risposte: {},
    controlla: async () => {
      const t = document.getElementById('rb-reddit-dl');
      const sopra = Math.round(innerHeight - t.getBoundingClientRect().bottom);
      document.getElementById('barra').remove();
      document.body.appendChild(document.createElement('p'));
      await new Promise((r) => setTimeout(r, 600));
      return { sopra, senza: Math.round(innerHeight - t.getBoundingClientRect().bottom) };
    },
    buono: (r) => r.sopra >= 88 && r.senza === 16 }
];

(async () => {
  const b = await chromium.launch();
  let tutto = true;
  for (const c of CASI) {
    const ctx = await b.newContext({ ...devices['Pixel 7'] });
    await ctx.route(/^https?:\/\//, (r) => r.request().resourceType() === 'document'
      ? r.fulfill({ contentType: 'text/html; charset=utf-8', body: c.pagina }) : r.abort());
    await ctx.addInitScript(SHIM(c.risposte));
    await ctx.addInitScript(script);
    const p = await ctx.newPage();
    await p.goto(c.url, { waitUntil: 'load' });
    await p.waitForTimeout(600);
    if (c.controlla) {
      if (c.dopo) { await p.evaluate(c.dopo); await p.waitForTimeout(400); }
      const r = await p.evaluate(c.controlla);
      const ok = c.buono(r);
      console.log((ok ? 'OK  ' : 'FALLITA ') + c.nome + ': ' + JSON.stringify(r));
      tutto = tutto && ok;
      await ctx.close();
      continue;
    }
    const tasto = await p.evaluate(() => { const t = document.getElementById('rb-reddit-dl'); return t ? t.textContent : null; });
    let ok = tasto === c.tasto, dettaglio = { tasto };
    if (ok && c.tasto) {
      await p.tap('#rb-reddit-dl');
      let pronto = true;
      try { await p.waitForFunction(() => document.getElementById('rb-reddit-dl').textContent === '💾 Save', null, { timeout: 5000 }); }
      catch (e) { pronto = false; }
      if (pronto) await p.tap('#rb-reddit-dl');
      await p.waitForTimeout(300);
      const esito = await p.evaluate(() => ({ chiesti: window.__chiesti, salvati: window.__salvati, ignorati: window.__ignorati }));
      const preso = esito.chiesti.some((x) => x.url === c.file);
      ok = pronto && preso && esito.salvati.length === 1 && esito.salvati[0] === c.nomeFile && !esito.ignorati.length &&
        (!c.extra || c.extra(esito.chiesti));
      dettaglio = { tasto, pronto, chiesti: esito.chiesti.map((x) => x.url), salvati: esito.salvati, ignorati: esito.ignorati };
    }
    console.log((ok ? 'OK  ' : 'FALLITA ') + c.nome + ': ' + JSON.stringify(dettaglio));
    tutto = tutto && ok;
    await ctx.close();
  }
  await b.close();
  process.exit(tutto ? 0 : 1);
})();
