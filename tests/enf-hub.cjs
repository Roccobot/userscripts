// ENF Roccobot on enfhub.com: the recent videos are behind an address with no extension that
// redirects to a signed playlist, the page is full of banner MP4s, and moving to another video
// leaves the text of the first page in place. Synthetic pages at the real addresses.
// Run from the repo root: node tests/enf-hub.cjs [path to a copy of the script]
// Author: Rocco Casadei, a.k.a. Roccobot
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const script = fs.readFileSync(process.argv[2] || path.join(__dirname, '..', 'ENFRoccobot.user.js'), 'utf8');

const NUOVO = '/api/catalog/media/-5/Il26_lEC33j8', FIRMATO = 'https://cdn.enfhub.site/forum-media/p1.firma/a/master.m3u8';
const VECCHIO = 'https://cdn.enfhub.site/videos/43705/master.m3u8', CMNF = 'https://enf-cmnf.cc/stream/42';
const MASTER = '#EXTM3U\n#EXT-X-STREAM-INF:BANDWIDTH=500,RESOLUTION=640x360\n360p.m3u8\n#EXT-X-STREAM-INF:BANDWIDTH=5000,RESOLUTION=1920x1080\n1080p.m3u8\n';
const LISTA = '#EXTM3U\n#EXTINF:4,\nseg_0.ts\n#EXTINF:4,\nseg_1.ts\n#EXT-X-ENDLIST\n';
const banner = Array.from({ length: 15 }, (_, i) => `"https://cdn.enfhub.site/promo/partners/camsoda-ai-300x100-${i}.mp4"`).join(',');
const testo = (src) => `<script type="text/plain">\\"src\\":\\"${src}\\",\\"mediaType\\":\\"hls\\" ${banner}</script>`;
const pagina = (src) => `<!doctype html><html><head><title>Prova</title></head><body><main><h1>Uno</h1>
  <video src="https://ads.example/banner.mp4"></video></main>${testo(src)}</body></html>`;

// A page cannot follow a redirect served by a Playwright route, so the player's request gets
// the answer of the final address, with its responseURL.
const SHIM = `
  window.unsafeWindow = window; window.GM_registerMenuCommand = function () {};
  window.GM_xmlhttpRequest = function (o) {
    __gm(o.url).then(function (r) {
      if (o.responseType === 'arraybuffer') r.response = new TextEncoder().encode(r.responseText).buffer;
      o.onload(r);
    });
    return { abort: function () {} };
  };
  window.__salvati = [];
  window.showSaveFilePicker = async function (o) {
    return { createWritable: async function () { return {
      write: async function (b) { __salvati.push([o.suggestedName, await b.text()]); }, close: async function () {} }; } };
  };
  window.player = function (url, finale) {
    return new Promise(function (ok) {
      var x = new XMLHttpRequest(); x.open('GET', url);
      if (finale) Object.defineProperty(x, 'responseURL', { value: finale });
      x.addEventListener('load', ok); x.send();
    });
  };
`;

(async () => {
  const b = await chromium.launch();
  const chieste = [];
  let ok = true;
  const prova = (nome, bene, dato) => { ok = ok && bene; console.log((bene ? 'OK  ' : 'FALLITA ') + nome + ': ' + JSON.stringify(dato)); };
  const risposta = (u) => /master\.m3u8|catalog\/media/.test(u) ? MASTER : /\.m3u8|stream\/42/.test(u) ? LISTA : u.split('/').slice(-2).join('/') + ';';
  async function apri(url, html) {
    const ctx = await b.newContext();
    await ctx.route('**/*', (r) => {
      const u = r.request().url();
      if (r.request().resourceType() === 'document') return r.fulfill({ contentType: 'text/html', body: html });
      const lista = /m3u8|catalog\/media|stream\/42/.test(u);
      r.fulfill({ contentType: lista ? 'application/vnd.apple.mpegurl' : 'video/mp4', headers: { 'access-control-allow-origin': '*' }, body: lista ? risposta(u) : 'x' });
    });
    const p = await ctx.newPage();
    await p.exposeFunction('__gm', (u) => {
      chieste.push(u);
      return { status: 200, finalUrl: u.endsWith(NUOVO) ? FIRMATO : u, responseText: risposta(u), responseHeaders: 'content-type: x' };
    });
    await p.addInitScript(SHIM);
    await p.addInitScript(script);
    await p.goto(url);
    return p;
  }
  async function scarica(p) {
    chieste.length = 0;
    await p.waitForSelector('#rb-enf-dl', { state: 'visible', timeout: 8000 });
    await p.click('#rb-enf-dl');
    const elenco = await p.evaluate(() => document.querySelectorAll('#rb-enf-menu label').length);
    if (!elenco) await p.waitForFunction(() => /Done|Error/.test(document.getElementById('rb-enf-dl').textContent), null, { timeout: 8000 });
    return { elenco, salvati: await p.evaluate(() => __salvati.splice(0)), chieste: chieste.slice() };
  }
  const intero = (e, cartella) => e.elenco === 0 && e.salvati.length === 1 && /\.ts$/.test(e.salvati[0][0]) &&
    e.salvati[0][1] === `${cartella}/seg_0.ts;${cartella}/seg_1.ts;`;

  // 1. The player has not asked yet: the source is read from the page, banners left out.
  const p = await apri('https://enfhub.com/2026/12/uno', pagina(NUOVO));
  let e = await scarica(p);
  prova('video nuovo, dal testo della pagina', intero(e, 'a') && e.chieste[1] === FIRMATO.replace('master', '1080p'), e);
  // 2. The player asks, and its variant sits beside the master: still one video.
  await p.evaluate(async ([u, f]) => { await player(u, f); await player(f.replace('master', '1080p'), f.replace('master', '1080p')); }, [NUOVO, FIRMATO]);
  await p.waitForTimeout(600);
  e = await scarica(p);
  prova('video nuovo, chiesto dal player', intero(e, 'a'), e);
  // 3. Another video without a reload: the text still names the first one.
  await p.evaluate(async (u) => { history.pushState({}, '', '/2025/07/due'); document.querySelector('h1').textContent = 'Due'; await player(u); }, VECCHIO);
  await p.waitForTimeout(2500);
  e = await scarica(p);
  prova('altro video senza ricaricare', intero(e, '43705') && e.salvati[0][0] === 'Due.ts' && e.chieste[0] === VECCHIO, e);
  // 4. A page with no video, reached from there: no button.
  await p.evaluate(() => { history.pushState({}, '', '/latest'); document.querySelector('main').append('x'); });
  await p.waitForTimeout(2500);
  prova('pagina senza video: nessun tasto', !(await p.isVisible('#rb-enf-dl')), await p.isVisible('#rb-enf-dl'));
  // 5. The other site: a playlist without an extension is known by the type of its answer.
  const q = await apri('https://enf-cmnf.cc/prova/', '<!doctype html><title>Prova</title><article><h1>Tre</h1></article>');
  await q.evaluate((u) => player(u), CMNF);
  e = await scarica(q);
  prova('enf-cmnf, playlist senza estensione', intero(e, 'stream'), e);
  await b.close();
  process.exit(ok ? 0 : 1);
})().catch((x) => { console.log('FALLITA ' + String(x).slice(0, 400)); process.exit(1); });
