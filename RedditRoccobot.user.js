// ==UserScript==
// @name         Reddit Roccobot
// @namespace    https://roccobot.github.io/
// @version      1.1.1
// @description  Reddit on the mobile web without the app. On 18+ posts it takes away the panels that send you to the app ('View in app', 'Download the Reddit app to continue') and opens the 18+ veil with Reddit's own web button, for an account that has 18+ content on: the content is the one already in the page, nothing is fetched from elsewhere. On a post page a button saves the GIF or the video in the format the page really plays: a Reddit, RedGIFs or Imgur 'GIF' as its MP4 (a Reddit GIF as GIF only when the page has no MP4), a Reddit video as Reddit's ready MP4 with the sound in it, or without sound when Reddit has no ready file.
// @author       Rocco Casadei, a.k.a. Roccobot
// @icon         https://roccobot.github.io/userscripts/Roccobot.png
// @match        https://www.reddit.com/*
// @match        https://reddit.com/*
// @run-at       document-start
// @noframes
// @grant        GM_xmlhttpRequest
// @grant        GM_registerMenuCommand
// @connect      i.redd.it
// @connect      preview.redd.it
// @connect      cf.preview.redd.it
// @connect      v.redd.it
// @connect      packaged-media.redd.it
// @connect      api.redgifs.com
// @connect      media.redgifs.com
// @connect      i.imgur.com
// @updateURL    https://roccobot.github.io/userscripts/RedditRoccobot.user.js
// @downloadURL  https://roccobot.github.io/userscripts/RedditRoccobot.user.js
// ==/UserScript==

(function () {
  'use strict';

  const TIMEOUT_MS = 120000;

  // ── Start-up guard: <html> may not exist yet ──
  // At document-start the manager may run the script before <html> is created, so observing
  // document.documentElement would throw and the module would do nothing. Same guard as the
  // other scripts of the repo: run now if <html> is there, otherwise retry on the next frame.
  function alDocumento(fn) {
    if (document.documentElement) { fn(); return; }
    const riprova = () => alDocumento(fn);
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(riprova);
    else setTimeout(riprova, 0);
  }

  // ═══════════════════════════════════════════════════════════════════════
  //  1. The app panels, and the 18+ veil
  // ═══════════════════════════════════════════════════════════════════════
  // Reddit's mobile web puts two app panels over 18+ posts ('xpromo' is Reddit's name for its
  // app promotions), measured on 2026-11-29 and 2026-11-30:
  // - <xpromo-nsfw-blocking-container> wraps the post's <shreddit-blurred-container> (Reddit's
  //   web veil) and, from its shadow root, lays over it 'Mature content ... use the app' with a
  //   slotted 'View in app' link: its children go back in its place, the link aside;
  // - <configured-xpromo-modal> (tracked as 'page_fade_blocking', reason 'nsfw_blocking_blur')
  //   opens an <rpl-bottom-sheet> whose dialog-classname holds 'configured-xpromo': it blurs the
  //   whole page, locks the scroll and asks to download the app. Both go; removed, the page
  //   scrolls again (measured: from 0 to 500 px).
  // Then the veil itself: the owner's account has 18+ content on in Reddit's settings (his
  // choice of 2026-11-30, 'Reddit knows I am an adult'), so the script presses Reddit's own web
  // button 'View NSFW content' in each 18+ veil, the same tap the reader would make. The content
  // is already in the page (slot 'revealed'); nothing is fetched from elsewhere, and a real
  // identity check, should Reddit ever ask for one, is not touched. Spoiler veils stay.
  function togliPannelliApp() {
    for (const p of document.querySelectorAll('xpromo-nsfw-blocking-container')) {
      const genitore = p.parentNode;
      if (!genitore) continue;
      for (const figlio of Array.from(p.childNodes)) {
        if (figlio.nodeType === 1 && figlio.getAttribute('slot') === 'view-in-app-button') continue;
        genitore.insertBefore(figlio, p);
      }
      p.remove();
    }
    for (const m of document.querySelectorAll('configured-xpromo-modal, rpl-bottom-sheet[dialog-classname*="configured-xpromo"]')) m.remove();
  }

  // The veil's button lives in its shadow root, which exists only once Reddit's code has run:
  // a veil without it is tried again at the next change of the page. A veil just pressed waits
  // two seconds before a second try, in case Reddit is still drawing it.
  function apriVeli() {
    for (const c of document.querySelectorAll('shreddit-blurred-container[reason="nsfw"][blurred]')) {
      const tasto = c.shadowRoot && c.shadowRoot.querySelector('button');
      if (!tasto) continue;
      if (Date.now() - (+c.dataset.rbAperto || 0) < 2000) continue;
      c.dataset.rbAperto = String(Date.now());
      tasto.click();
    }
  }

  function moduloPannello() {
    let atteso = false;
    const passa = function () {
      atteso = false;
      try { togliPannelliApp(); apriVeli(); } catch (e) { /* never break the page */ }
    };
    passa();
    try {
      new MutationObserver(function () {
        if (atteso) return;
        atteso = true;
        (typeof requestAnimationFrame === 'function' ? requestAnimationFrame : setTimeout)(passa);
      }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['blurred'] });
    } catch (e) { /* never break the page */ }
  }

  // ═══════════════════════════════════════════════════════════════════════
  //  2. What the post holds, and where its real file is
  // ═══════════════════════════════════════════════════════════════════════
  // The post of a post page is the <shreddit-post> whose permalink is the page's path. Its
  // attributes say the type and the linked file (content-href), measured on 2026-11-29:
  // - post-type "gif" with content-href https://i.redd.it/<id>.gif: the uploaded file is a GIF,
  //   and what the post page plays is the MP4 Reddit makes from it, the player's src
  //   (preview.redd.it/<id>.gif?width=1000&format=mp4&s=...). That MP4 is what the post really
  //   is for the reader, and it is saved (owner's correction of 2026-11-30): on his example it
  //   is H.264 at the GIF's own size, 1000 x 1170 with the same 80 frames, and weighs
  //   1,271,046 bytes against the GIF's 36,770,883. The GIF is the fallback when the page has no
  //   MP4 (measured on 2026-11-30);
  // - domain redgifs.com, content-href https://www.redgifs.com/watch/<id>: the 'GIF' is an MP4;
  // - post-type "video" on v.redd.it: the player's packaged-media-json lists ready MP4 files,
  //   one per height (packaged-media.redd.it/.../m2-res_<h>p.mp4), with the sound in them
  //   (H.264 and AAC, measured with ffprobe on the 1280p file);
  // - an Imgur .gifv is an MP4 under the same name.
  function postDellaPagina() {
    const percorso = decodeURIComponent(location.pathname).replace(/\/+$/, '');
    if (!/\/comments\//.test(percorso)) return null;
    for (const p of document.querySelectorAll('shreddit-post')) {
      const pl = decodeURIComponent(p.getAttribute('permalink') || '').replace(/\/+$/, '');
      if (pl && pl === percorso) return p;
    }
    // A short link (/comments/<id> without the title) still names the post by its id.
    const id = (percorso.match(/\/comments\/([a-z0-9]+)/i) || [])[1];
    return id ? document.querySelector('shreddit-post[id="t3_' + id + '"]') : null;
  }

  // The ready MP4 of a Reddit video: the tallest of packaged-media-json, or null.
  function mp4Pronto(post) {
    const lettore = post.querySelector('shreddit-player[packaged-media-json], shreddit-player-2[packaged-media-json]');
    if (!lettore) return null;
    try {
      const d = JSON.parse(lettore.getAttribute('packaged-media-json'));
      const varianti = (d.playbackMp4s && d.playbackMp4s.permutations) || [];
      let meglio = null;
      for (const v of varianti) {
        const s = v && v.source;
        if (!s || !s.url) continue;
        const h = (s.dimensions && s.dimensions.height) || 0;
        if (!meglio || h > meglio.h) meglio = { url: s.url, h: h };
      }
      return meglio ? meglio.url : null;
    } catch (e) { return null; }
  }

  // The MP4 that the page plays for a Reddit GIF: of the player's src and its <source>s, the
  // widest one marked format=mp4 (the feed plays narrower copies, the post page the widest).
  function mp4DellaGif(post) {
    const lettore = post.querySelector('shreddit-player, shreddit-player-2');
    if (!lettore) return null;
    const indirizzi = [lettore.getAttribute('src') || ''].concat(Array.from(lettore.querySelectorAll('source'), (s) => s.getAttribute('src') || ''));
    let meglio = null;
    for (const u of indirizzi) {
      if (!/[?&]format=mp4(?:&|$)/.test(u)) continue;
      const w = parseInt((u.match(/[?&]width=(\d+)/) || [])[1], 10) || Infinity;
      if (!meglio || w > meglio.w) meglio = { url: u, w: w };
    }
    return meglio ? meglio.url : null;
  }

  // A description of what the post can save, or null: { tipo, etichetta, estensione, ... }.
  function mediaDelPost(post) {
    if (!post) return null;
    const href = post.getAttribute('content-href') || '';
    const tipo = post.getAttribute('post-type') || '';
    const titolo = post.getAttribute('post-title') || '';
    const id = (post.getAttribute('id') || '').replace(/^t3_/, '');
    const base = { titolo: titolo, id: id };

    let m = href.match(/^https?:\/\/(?:www\.)?redgifs\.com\/(?:watch|ifr)\/([a-z0-9]+)/i);
    if (m) return Object.assign(base, { via: 'redgifs', redgifs: m[1].toLowerCase(), etichetta: 'GIF (MP4)', estensione: '.mp4' });

    m = href.match(/^https?:\/\/i\.imgur\.com\/([a-z0-9]+)\.gifv(?:$|[?#])/i);
    if (m) return Object.assign(base, { via: 'diretto', url: 'https://i.imgur.com/' + m[1] + '.mp4', etichetta: 'GIF (MP4)', estensione: '.mp4' });

    if (/^https?:\/\/i\.redd\.it\/[^?#]+\.gif(?:$|[?#])/i.test(href)) {
      const mp4 = mp4DellaGif(post);
      if (mp4) return Object.assign(base, { via: 'diretto', url: mp4, etichetta: 'GIF (MP4)', estensione: '.mp4' });
      return Object.assign(base, { via: 'diretto', url: href, etichetta: 'GIF', estensione: '.gif' });
    }

    const pronto = mp4Pronto(post);
    if (pronto) return Object.assign(base, { via: 'diretto', url: pronto, etichetta: 'video', estensione: '.mp4' });

    m = href.match(/^https?:\/\/v\.redd\.it\/([a-z0-9]+)/i);
    if (m || tipo === 'video') {
      const vid = m ? m[1] : null;
      if (vid) return Object.assign(base, { via: 'dash', vreddit: vid, etichetta: 'video (no sound)', estensione: '.mp4' });
    }
    return null;
  }

  // ═══════════════════════════════════════════════════════════════════════
  //  3. Downloads
  // ═══════════════════════════════════════════════════════════════════════
  function richiesta(url, opzioni) {
    return new Promise(function (resolve, reject) {
      GM_xmlhttpRequest(Object.assign({
        method: 'GET', url: url, timeout: TIMEOUT_MS,
        onload: function (r) {
          if (r.status >= 200 && r.status < 300) resolve(r);
          else reject(new Error('HTTP ' + r.status));
        },
        onerror: function () { reject(new Error('network error')); },
        ontimeout: function () { reject(new Error('timeout')); }
      }, opzioni || {}));
    });
  }

  // RedGIFs: a temporary token from its public API, then the file of the GIF. The token is tied
  // to the address and the browser that asked for it, and the phone keeps both.
  async function urlRedgifs(id) {
    const auth = JSON.parse((await richiesta('https://api.redgifs.com/v2/auth/temporary', { responseType: 'text' })).responseText);
    if (!auth || !auth.token) throw new Error('RedGIFs gave no token');
    const r = await richiesta('https://api.redgifs.com/v2/gifs/' + encodeURIComponent(id), {
      responseType: 'text', headers: { Authorization: 'Bearer ' + auth.token }
    });
    const gif = JSON.parse(r.responseText).gif;
    const url = gif && gif.urls && (gif.urls.hd || gif.urls.sd);
    if (!url) throw new Error('RedGIFs gave no file for ' + id);
    return url;
  }

  // A Reddit video without a ready MP4: the tallest video track of its DASH playlist, which has
  // no sound (the sound is a separate track, and joining them is out of scope).
  async function urlDash(vid) {
    const base = 'https://v.redd.it/' + vid + '/';
    const testo = (await richiesta(base + 'DASHPlaylist.mpd', { responseType: 'text' })).responseText;
    const doc = new DOMParser().parseFromString(testo, 'application/xml');
    let meglio = null;
    for (const rep of doc.getElementsByTagName('Representation')) {
      const set = rep.parentNode;
      const mime = (rep.getAttribute('mimeType') || (set && set.getAttribute('mimeType')) || '') + ' ' + ((set && set.getAttribute('contentType')) || '');
      const h = parseInt(rep.getAttribute('height'), 10) || 0;
      if (!/video/.test(mime) && !h) continue;
      const bu = rep.getElementsByTagName('BaseURL')[0];
      if (!bu || !bu.textContent.trim()) continue;
      if (!meglio || h > meglio.h) meglio = { h: h, url: new URL(bu.textContent.trim(), base).href };
    }
    if (!meglio) throw new Error('no video track in the playlist');
    return meglio.url;
  }

  async function urlDelFile(media) {
    if (media.via === 'redgifs') return urlRedgifs(media.redgifs);
    if (media.via === 'dash') return urlDash(media.vreddit);
    return media.url;
  }

  // ⚠️ Long dashes, curly quotes and the single-character ellipsis are banned everywhere, and
  // text from the page is no exception: post titles carry them, and from there they would end up
  // in the file name. Same rules as pulisci() in ENFRoccobot.user.js.
  function pulisci(s) {
    return (s || '')
      .replace(/[\u2013\u2014]/g, '-')
      .replace(/[\u2018\u2019\u201c\u201d]/g, "'")
      .replace(/\u2026/g, '...')
      .replace(/[\/\\:*?"<>|\x00-\x1f]/g, ' ')
      .replace(/\s+/g, ' ').trim();
  }
  function nomeFile(media) {
    const t = pulisci(media.titolo).slice(0, 150) || ('reddit-' + (media.id || 'post'));
    return t + media.estensione;
  }

  // ═══════════════════════════════════════════════════════════════════════
  //  4. The button
  // ═══════════════════════════════════════════════════════════════════════
  let inCorso = false;
  let mediaCorrente = null;
  // A downloaded file waits for a second tap: a download started after the awaits has lost the
  // user gesture, and mobile browsers drop it in silence. The click on the <a download> runs
  // inside the tap on '💾 Save', so the browser accepts it (Rules.md of the repo, the section on
  // the phone; same as NSFWARoccobot.user.js).
  let salvaInAttesa = null;

  function testoDi(media) { return '⬇️ Download ' + media.etichetta; }

  function preparaSalvataggio(btn, blob, nome) {
    salvaInAttesa = function () {
      salvaInAttesa = null;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = nome; a.rel = 'noopener'; a.style.display = 'none';
      (document.body || document.documentElement).appendChild(a); a.click();
      setTimeout(function () { try { a.remove(); } catch (e) {} }, 1000);
      setTimeout(function () { try { URL.revokeObjectURL(url); } catch (e) {} }, 120000);
      if (btn) {
        btn.textContent = '✅ Saved';
        setTimeout(function () { if (!inCorso && !salvaInAttesa && mediaCorrente) btn.textContent = testoDi(mediaCorrente); }, 4000);
      }
    };
    if (btn) { btn.textContent = '💾 Save'; btn.title = 'Tap to save ' + nome; }
  }

  async function scarica(btn) {
    if (salvaInAttesa) { salvaInAttesa(); return; }
    if (inCorso) return;
    const media = mediaDelPost(postDellaPagina());
    if (!media) { alert('Reddit Roccobot: this post has no GIF or video to save.'); return; }
    inCorso = true;
    try {
      if (btn) btn.textContent = '⬇️ ...';
      const url = await urlDelFile(media);
      const r = await richiesta(url, {
        responseType: 'blob', headers: { Accept: '*/*' },
        onprogress: function (e) {
          if (btn && e.lengthComputable && e.total) btn.textContent = '⬇️ ' + Math.floor(100 * e.loaded / e.total) + '%';
        }
      });
      const blob = r.response;
      if (!blob || !blob.size) throw new Error('empty file');
      preparaSalvataggio(btn, blob, nomeFile(media));
      if (!btn) salvaInAttesa(); // no button to tap: try at once (menu command)
    } catch (e) {
      if (btn) btn.textContent = '⚠️ Error';
      alert('Reddit Roccobot: download error.\n' + (e && e.message ? e.message : e));
      setTimeout(function () { if (!inCorso && !salvaInAttesa && mediaCorrente && btn) btn.textContent = testoDi(mediaCorrente); }, 4000);
    } finally {
      inCorso = false;
    }
  }

  // The button lives in the browser's top layer (a manual popover), as the last child of <html>:
  // no z-index, transform or filter of the site can cover it or pin it to the end of the page
  // (the PHRoccobot.user.js pill, measured on 2026-11-02). On a phone it sits at the bottom left
  // and is at least 44 px tall (Rules.md of the repo, the section on the phone).
  function creaPulsante() {
    const b = document.createElement('button');
    b.id = 'rb-reddit-dl';
    b.type = 'button';
    const touch = matchMedia('(pointer: coarse)').matches;
    const st = {
      'position': 'fixed', 'bottom': BASSO, 'top': 'auto',
      [touch ? 'left' : 'right']: '16px', [touch ? 'right' : 'left']: 'auto', 'z-index': '2147483647',
      'display': 'block', 'visibility': 'visible', 'opacity': '0.94',
      'min-width': '200px', 'box-sizing': 'border-box', 'text-align': 'center', 'white-space': 'nowrap',
      'height': 'auto', 'margin': '0', 'padding': touch ? '15px 16px' : '10px 16px',
      'border': 'none', 'border-radius': '999px', 'background': '#d93a00', 'color': '#fff',
      'font': '700 14px/1 system-ui, -apple-system, sans-serif', 'cursor': 'pointer',
      'box-shadow': '0 4px 14px rgba(0,0,0,.4)', 'text-transform': 'none', 'letter-spacing': 'normal'
    };
    for (const k in st) b.style.setProperty(k, st[k], 'important');
    b.addEventListener('click', function () { scarica(b); });
    b.setAttribute('popover', 'manual');
    return b;
  }
  // The button keeps clear of what the site pins to the bottom of the screen (a bar, a panel):
  // on 2026-11-30 it sat over the button of Reddit's app panel. At its usual place it looks at
  // what lies under its line, and if that belongs to a fixed or sticky layer anchored to the
  // bottom and lower than half the screen, it moves just above it. A full-screen layer is not a
  // bar, and is left out, or the button would leave the screen.
  const BASSO = 'calc(16px + env(safe-area-inset-bottom, 0px))';
  function strato(el) {
    for (let n = el; n && n !== document.documentElement && n !== document.body;) {
      const pos = getComputedStyle(n).position;
      if (pos === 'fixed' || pos === 'sticky') return n;
      n = n.parentElement || (n.getRootNode && n.getRootNode().host) || null;
    }
    return null;
  }
  function scostaDaiFissi(b) {
    b.style.setProperty('bottom', BASSO, 'important');
    const r = b.getBoundingClientRect();
    if (!r.height || typeof document.elementsFromPoint !== 'function') return;
    const h = window.innerHeight;
    let cima = Infinity;
    for (const x of [r.left + 4, r.left + r.width / 2, r.right - 4]) {
      for (const y of [r.top + 2, r.top + r.height / 2, r.bottom - 2]) {
        for (const el of document.elementsFromPoint(x, y)) {
          if (el === b || b.contains(el)) continue;
          const s = strato(el);
          if (!s) continue;
          const q = s.getBoundingClientRect();
          if (q.height > 0 && q.height < h / 2 && q.bottom >= h - 4) cima = Math.min(cima, q.top);
        }
      }
    }
    if (cima !== Infinity) b.style.setProperty('bottom', Math.ceil(h - cima + 8) + 'px', 'important');
  }

  function mostraInCima(b) {
    try {
      if (typeof b.showPopover === 'function' && !b.matches(':popover-open')) b.showPopover();
    } catch (e) { /* not in the document, or popovers unsupported: the fixed button stays */ }
  }

  // Reddit moves between pages without reloading: the button follows the page's post, and goes
  // away where there is nothing to save. A download in progress or waiting for its tap keeps it.
  function aggiornaPulsante() {
    try {
      let b = document.getElementById('rb-reddit-dl');
      if (inCorso || salvaInAttesa) { if (b) mostraInCima(b); return; }
      const media = mediaDelPost(postDellaPagina());
      mediaCorrente = media;
      if (!media) { if (b) b.remove(); return; }
      if (!b) { b = creaPulsante(); document.documentElement.appendChild(b); }
      const testo = testoDi(media);
      if (b.textContent !== testo && !/^(✅|⚠️)/.test(b.textContent)) b.textContent = testo;
      b.title = 'Save the ' + media.etichetta + ' of this post';
      mostraInCima(b);
      scostaDaiFissi(b);
    } catch (e) { /* never break the page */ }
  }

  function moduloPulsante() {
    let atteso = false;
    const programma = function () {
      if (atteso) return;
      atteso = true;
      setTimeout(function () { atteso = false; aggiornaPulsante(); }, 250);
    };
    aggiornaPulsante();
    try { new MutationObserver(programma).observe(document.documentElement, { subtree: true, childList: true }); } catch (e) {}
    window.addEventListener('popstate', programma);
    window.addEventListener('load', programma);
  }

  if (typeof GM_registerMenuCommand !== 'undefined') {
    GM_registerMenuCommand('Download the GIF or video of this post', function () { scarica(document.getElementById('rb-reddit-dl')); });
  }

  alDocumento(moduloPannello);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', moduloPulsante);
  else moduloPulsante();
})();
