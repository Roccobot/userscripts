// Decent Image Viewer: the image page and the options page, on the points the Vaglio audit
// found (Userscript-18, -19, -20, -21, -23).
// Run from the repo root: node tests/div.cjs [path to a copy of the script]
// Author: Rocco Casadei, a.k.a. Roccobot
// The real userscript, injected once the page has loaded (Rules.md: at document-start there is
// no <head>, and GM_addStyle fails), with the GM_* functions stubbed and an archive in memory.
// 1. 'Download' clicks an <a download> inside the user's click, and does not go to GM_download,
//    on an ordinary page.
// 1b. On a page served like raw.githubusercontent.com, with `Content-Security-Policy: sandbox`
//    and no `allow-downloads` (opaque origin), 'Download' goes to GM_download with the page's
//    address and the file name, and clicks no <a download>: the browser turns that click into a
//    reload (card Sabbiera). Without GM_download it says 'Download failed'.
// 1c. A local file, whose origin is opaque too, keeps the direct click.
// 2. 'Copy image URL' says 'Copy failed' when the clipboard refuses later, with a rejected
//    promise.
// 3. A horizontal-only wheel event does not count in the gesture (choice Rotella-01): a vertical
//    event that follows it within the gesture pause gives the same zoom as on its own (before,
//    the horizontal event taught 'finger', and the vertical one zoomed continuously).
// 4. Options page on a phone, browser in English: the page declares lang="en", and a point
//    20 px from the centre of a checkbox (outside the 26 px box, inside a 44 px area) belongs to
//    the checkbox or to a label of it, and a click there toggles it. The point is read with
//    elementFromPoint and clicked with the mouse: a tap would go through Chromium's touch
//    adjustment, which moves it to the nearest control and hides the size of the target.
// 5. The pill gives the aspect ratio after the pixel size only when it is a familiar one, on PNG
//    and SVG, and drops it first where the view is too narrow for the whole pill.
const { chromium, devices } = require('playwright');
const fs = require('fs');
const path = require('path');
const radice = path.join(__dirname, '..');
const script = fs.readFileSync(process.argv[2] || path.join(radice, 'DIVRoccobot.user.js'), 'utf8');
const guscio = fs.readFileSync(path.join(radice, 'DIVOptions.html'), 'utf8');

const SHIM = `
window.__archivio = window.__archivio || {};
window.GM_getValue = function (k, d) { return k in window.__archivio ? window.__archivio[k] : d; };
window.GM_setValue = function (k, v) { window.__archivio[k] = v; };
window.GM_addStyle = function (css) { var s = document.createElement('style'); s.textContent = css; (document.head || document.documentElement).appendChild(s); return s; };
window.GM_registerMenuCommand = function () {};
window.GM_openInTab = function () {};
window.GM_xmlhttpRequest = function () {};
window.GM_info = { script: { version: 'prova' } };
window.__gmDownload = 0;
window.GM_download = function (o) { window.__gmDownload++; window.__gmArgs = { url: o && o.url, name: o && o.name }; };
window.__clic = [];
HTMLAnchorElement.prototype.click = function () {
  if (this.hasAttribute('download')) window.__clic.push({ nome: this.getAttribute('download'), tocco: !!(window.event && window.event.isTrusted) });
};`;

async function immagine(b) {
  const p = await b.newPage({ viewport: { width: 400, height: 300 } });
  await p.setContent('<body style="margin:0;background:linear-gradient(90deg,#c33,#36c)"></body>');
  const png = await p.screenshot();
  await p.close();
  return png;
}

// `sandbox`: the page is served like raw.githubusercontent.com, with its CSP header plus
// `allow-scripts`. GitHub's header disables the page's own scripts, and this bench injects the
// script into the page; Violentmonkey runs it in an isolated world, which the sandbox leaves
// alone. `allow-scripts` keeps what matters here: opaque origin, and no downloads.
async function paginaImmagine(b, png, sandbox) {
  const ctx = await b.newContext({ viewport: { width: 1000, height: 800 }, locale: 'en-US' });
  const headers = sandbox ? { 'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox allow-scripts" } : {};
  const sito = sandbox ? 'https://raw.githubusercontent.com' : 'https://example.com';
  await ctx.route(sito + '/**', (r) => r.fulfill({ contentType: 'image/png', body: png, headers }));
  const p = await ctx.newPage();
  await p.goto(sito + '/prova.png', { waitUntil: 'load' });
  await p.evaluate(SHIM);
  await p.evaluate(script);
  await p.waitForSelector('#dv-wrap');
  await p.waitForTimeout(200);
  return { ctx, p };
}

async function voce(p, testo) {
  await p.mouse.click(500, 400, { button: 'right' });
  await p.waitForSelector('#dv-menu:not([hidden])');
  await p.click('#dv-menu .dv-mv >> text=' + testo);
  await p.waitForTimeout(200);
}

const larghezza = (p) => p.evaluate(() => Math.round(document.querySelector('#dv-wrap img').getBoundingClientRect().width * 100) / 100);

(async () => {
  const b = await chromium.launch();
  const esiti = [];
  const png = await immagine(b);

  // 1. Download
  let { ctx, p } = await paginaImmagine(b, png);
  await voce(p, 'Download');
  const scarica = await p.evaluate(() => ({ clic: window.__clic, gmDownload: window.__gmDownload }));
  esiti.push([scarica.gmDownload === 0 && scarica.clic.length === 1 && scarica.clic[0].tocco,
    "'Download' col clic diretto dentro il tocco, senza GM_download: " + JSON.stringify(scarica)]);

  // 1b. Download on a sandboxed page, with and without GM_download
  {
    const s = await paginaImmagine(b, png, true);
    const origine = await s.p.evaluate(() => self.origin);
    await voce(s.p, 'Download');
    const r = await s.p.evaluate(() => ({ clic: window.__clic, gmDownload: window.__gmDownload, args: window.__gmArgs }));
    esiti.push([origine === 'null' && r.clic.length === 0 && r.gmDownload === 1 &&
      r.args.url === 'https://raw.githubusercontent.com/prova.png' && r.args.name === 'prova.png',
      "pagina in sandbox (origine '" + origine + "'): GM_download con indirizzo e nome, nessun clic: " + JSON.stringify(r)]);
    await s.p.evaluate(() => { delete window.GM_download; });
    await voce(s.p, 'Download');
    const senza = await s.p.evaluate(() => ({ clic: window.__clic.length, avviso: (document.getElementById('dv-toast') || {}).textContent || '' }));
    esiti.push([senza.clic === 0 && senza.avviso === 'Download failed',
      "pagina in sandbox senza GM_download: avviso e nessun clic: " + JSON.stringify(senza)]);
    await s.ctx.close();
  }

  // 1c. A local file has an opaque origin too, and keeps the direct click
  {
    const file = path.join(require('os').tmpdir(), 'div-prova-locale.png');
    fs.writeFileSync(file, png);
    const lctx = await b.newContext({ viewport: { width: 1000, height: 800 }, locale: 'en-US' });
    const lp = await lctx.newPage();
    await lp.goto('file://' + file, { waitUntil: 'load' });
    await lp.evaluate(SHIM);
    await lp.evaluate(script);
    await lp.waitForSelector('#dv-wrap');
    await voce(lp, 'Download');
    const r = await lp.evaluate(() => ({ origine: self.origin, clic: window.__clic.length, gmDownload: window.__gmDownload }));
    esiti.push([r.clic === 1 && r.gmDownload === 0, 'file locale: clic diretto, senza GM_download: ' + JSON.stringify(r)]);
    await lctx.close();
    fs.unlinkSync(file);
  }

  // 2. Clipboard refusing later
  await p.evaluate(() => { navigator.clipboard.writeText = function () { return Promise.reject(new DOMException('no', 'NotAllowedError')); }; });
  await voce(p, 'Copy image URL');
  const avviso = await p.evaluate(() => { const t = document.getElementById('dv-toast'); return t ? t.textContent : ''; });
  esiti.push([avviso === 'Copy failed', "rifiuto tardivo degli appunti: avviso '" + avviso + "'"]);
  await ctx.close();

  // 3. Horizontal-only event in the gesture. The events are built in the page: the ones of
  // Playwright's mouse.wheel carry wheelDeltaY 120, the strong wheel signature, which opens a
  // gesture of its own whatever came before and would hide the difference.
  const ruota = (orizzontale) => p.evaluate((orizzontale) => new Promise((fatto) => {
    const img = document.querySelector('#dv-wrap img');
    const ev = (dx, dy) => img.dispatchEvent(new WheelEvent('wheel', { deltaX: dx, deltaY: dy, deltaMode: 0, clientX: 500, clientY: 400, bubbles: true, cancelable: true }));
    if (orizzontale) ev(30, 0);
    setTimeout(() => { ev(0, -50); setTimeout(fatto, 150); }, 100);
  }), orizzontale);
  ({ ctx, p } = await paginaImmagine(b, png));
  await ruota(false);
  const solo = await larghezza(p);
  await ctx.close();
  ({ ctx, p } = await paginaImmagine(b, png));
  await ruota(true);
  const dopoOrizzontale = await larghezza(p);
  await ctx.close();
  esiti.push([solo === dopoOrizzontale, 'evento orizzontale prima di uno verticale: larghezza ' + dopoOrizzontale + ' px contro ' + solo + ' px senza']);

  // 4. Options page on a phone, in English
  ctx = await b.newContext({ ...devices['Pixel 7'], locale: 'en-US' });
  await ctx.route('https://roccobot.github.io/**', (r) => r.fulfill({ contentType: 'text/html', body: guscio }));
  p = await ctx.newPage();
  await p.goto('https://roccobot.github.io/userscripts/DIVOptions.html', { waitUntil: 'load' });
  await p.evaluate(SHIM);
  await p.evaluate(script);
  await p.waitForSelector('.dv-o-row');
  const lingua = await p.evaluate(() => document.documentElement.lang);
  esiti.push([lingua === 'en', 'pannello in inglese, lang della pagina: ' + lingua]);
  const caselle = await p.evaluate(() => Array.from(document.querySelectorAll('.dv-o-row input[type=checkbox]'))
    .filter((c) => c.offsetParent).map((c) => c.id));
  for (const id of caselle) {
    const c = await p.evaluate((id) => {
      const el = document.getElementById(id);
      el.scrollIntoView({ block: 'center' });
      const r = el.getBoundingClientRect();
      return { id: id, x: r.x + r.width / 2, y: r.y + r.height / 2, lato: Math.round(r.width) };
    }, id);
    const esito = [];
    for (const [dx, dy] of [[-20, 0], [0, 20]]) {
      const suo = await p.evaluate((a) => {
        const el = document.elementFromPoint(a.x, a.y);
        const cas = document.getElementById(a.id);
        return !!el && (el === cas || (el.closest('label') || {}).control === cas);
      }, { id: c.id, x: c.x + dx, y: c.y + dy });
      const prima = await p.evaluate((id) => document.getElementById(id).checked, c.id);
      await p.mouse.click(c.x + dx, c.y + dy);
      await p.waitForTimeout(100);
      esito.push(suo && (await p.evaluate((id) => document.getElementById(id).checked, c.id)) !== prima);
    }
    esiti.push([esito.every(Boolean), 'telefono, casella ' + c.id + ' (' + c.lato + ' px) commutata a 20 px dal centro: ' + JSON.stringify(esito)]);
  }
  if (!caselle.length) esiti.push([false, 'telefono: nessuna casella nel pannello']);
  await ctx.close();

  // 5. Aspect ratio in the pill
  ctx = await b.newContext({ viewport: { width: 1000, height: 800 }, locale: 'en-US' });
  const fabbrica = await ctx.newPage();
  const punto = (w, h) => fabbrica.evaluate(([w, h]) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').fillRect(0, 0, w, h); return c.toDataURL('image/png').split(',')[1]; }, [w, h]);
  const fatti = {};
  await ctx.route('https://example.com/**', (r) => {
    const [, w, h, tipo] = r.request().url().match(/(\d+)x(\d+)\.(\w+)$/);
    if (tipo === 'svg') return r.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '"><rect width="9" height="9"/></svg>' });
    return r.fulfill({ contentType: 'image/png', body: fatti[w + 'x' + h] });
  });
  const pillola = (q) => q.evaluate(() => { const b = document.getElementById('dv-info'), r = b.querySelector('.ii-ratio');
    return { testo: b.querySelector('.ii-dim').textContent, visibile: !!r && getComputedStyle(r).display !== 'none', destra: Math.ceil(b.getBoundingClientRect().right) }; });
  for (const [file, atteso] of [['600x400.png', '600×400 (3:2)'], ['400x600.png', '400×600 (2:3)'], ['1366x768.png', '1366×768 (16:9)'],
    ['1920x1088.png', '1920×1088 (16:9)'], ['1170x2532.png', '1170×2532 (6:13)'], ['500x500.png', '500×500 (1:1)'], ['640x360.svg', '640×360 (16:9)'],
    ['1700x1100.png', '1700×1100'], ['2480x3508.png', '2480×3508'], ['1998x1080.png', '1998×1080']]) {
    const [w, h] = file.split('.')[0].split('x');
    fatti[w + 'x' + h] = Buffer.from(await punto(+w, +h), 'base64');
    const q = await ctx.newPage();
    await q.goto('https://example.com/' + file, { waitUntil: 'load' });
    await q.evaluate(SHIM);
    await q.evaluate(script);
    await q.waitForFunction(() => document.querySelector('#dv-info .ii-dim') && document.querySelector('#dv-info .ii-dim').textContent);
    const r = await pillola(q);
    esiti.push([r.testo === atteso && r.visibile === atteso.includes('('), 'pillola di ' + file + ': ' + r.testo]);
    if (file === '1366x768.png') {
      await q.setViewportSize({ width: 260, height: 600 });
      await q.waitForTimeout(150);
      const stretta = await pillola(q);
      await q.setViewportSize({ width: 1000, height: 800 });
      await q.waitForTimeout(150);
      const larga = await pillola(q);
      esiti.push([!stretta.visibile && stretta.destra <= 260 && larga.visibile, 'vista stretta: proporzione tolta, poi di nuovo presente: ' + JSON.stringify([stretta, larga])]);
    }
    await q.close();
  }
  await ctx.close();

  await b.close();
  for (const [ok, t] of esiti) console.log((ok ? 'OK  ' : 'FALLITA ') + t);
  process.exit(esiti.every((e) => e[0]) ? 0 : 1);
})();
