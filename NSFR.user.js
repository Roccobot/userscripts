// ==UserScript==
// @name         NSFR - Not Safe From Roccobot
// @namespace    https://roccobot.github.io/
// @version      1.1.0
// @description  Reddit and X on the mobile web without their apps. Both: the panels and buttons that send you to the app go, and the 18+ veils open with the site's own web button, for an account that is allowed to see them: the content is the one already in the page, nothing is fetched from elsewhere, and an age check is never touched. X: a tap on a post, a photo or a tab opens it on the web instead of the app, and what needs an account (like, follow, reply) goes to X's web login. On a post page of either site, a button saves the GIF or the video in the format the page really plays.
// @author       Rocco Casadei, a.k.a. Roccobot
// @icon         https://roccobot.github.io/userscripts/Roccobot.png
// @match        https://www.reddit.com/*
// @match        https://reddit.com/*
// @match        https://x.com/*
// @match        https://www.x.com/*
// @match        https://m.x.com/*
// @match        https://mobile.x.com/*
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
// @connect      video.twimg.com
// @updateURL    https://roccobot.github.io/userscripts/NSFR.user.js
// @downloadURL  https://roccobot.github.io/userscripts/NSFR.user.js
// ==/UserScript==

(function () {
  'use strict';

  const TIMEOUT_MS = 120000;
  const TIMEOUT_FILE_MS = 900000; // the file itself: a long video on a phone network
  const SU_X = /(^|\.)x\.com$/.test(location.hostname);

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
  //  1. Reddit: the app panels, and the 18+ veil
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
  //  2. Reddit: what the post holds, and where its real file is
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
    const t = pulisci(media.titolo).slice(0, 150) || ((SU_X ? 'x-' : 'reddit-') + (media.id || 'post'));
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

  function mediaDellaPagina() { return SU_X ? mediaSuX() : mediaDelPost(postDellaPagina()); }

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
    const media = mediaDellaPagina();
    if (!media) { alert('NSFR: this post has no GIF or video to save.'); return; }
    inCorso = true;
    try {
      if (btn) btn.textContent = '⬇️ ...';
      const url = await urlDelFile(media);
      const r = await richiesta(url, {
        responseType: 'blob', timeout: TIMEOUT_FILE_MS, headers: { Accept: '*/*' },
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
      alert('NSFR: download error.\n' + (e && e.message ? e.message : e));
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
    b.id = 'rb-nsfr-dl';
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
    // X closes its full-screen viewer at any press outside it, and the button is outside.
    for (const tipo of ['pointerdown', 'mousedown', 'touchstart', 'click']) {
      b.addEventListener(tipo, function (e) { e.stopPropagation(); }, { passive: true });
    }
    b.setAttribute('popover', 'manual');
    return b;
  }
  // The button keeps clear of what the site pins to the bottom of the screen (a bar, a panel):
  // on 2026-11-30 it sat over the button of Reddit's app panel. At its usual place it looks at
  // what lies under its line, and if that belongs to a fixed or sticky layer anchored to the
  // bottom and lower than half the screen, it moves just above it. A full-screen layer is not a
  // bar: there the button moves above the commands under it (a viewer's playback controls), one
  // row at a time and never past half the screen.
  const BASSO = 'calc(16px + env(safe-area-inset-bottom, 0px))';
  function strato(el) {
    for (let n = el; n && n !== document.documentElement && n !== document.body;) {
      const pos = getComputedStyle(n).position;
      if (pos === 'fixed' || pos === 'sticky') return n;
      n = n.parentElement || (n.getRootNode && n.getRootNode().host) || null;
    }
    return null;
  }
  const COMANDI = 'a,button,input,select,textarea,video,audio,[data-press-control],[role="button"],[role="link"],[role="slider"]';
  function scostaDaiFissi(b) {
    b.style.setProperty('bottom', BASSO, 'important');
    if (typeof document.elementsFromPoint !== 'function') return;
    const h = window.innerHeight;
    for (let giro = 0; giro < 4; giro++) {
      const r = b.getBoundingClientRect();
      if (!r.height) return;
      let cima = Infinity;
      for (const x of [r.left + 4, r.left + r.width / 2, r.right - 4]) {
        for (const y of [r.top + 2, r.top + r.height / 2, r.bottom - 2]) {
          for (const el of document.elementsFromPoint(x, y)) {
            if (el === b || b.contains(el)) continue;
            const s = strato(el);
            if (!s) continue;
            const q = s.getBoundingClientRect();
            if (q.height <= 0) continue;
            if (q.height < h / 2) {
              if (q.bottom >= h - 4) cima = Math.min(cima, q.top);
              continue;
            }
            const comando = el.closest(COMANDI);
            const c = comando && s.contains(comando) && comando.getBoundingClientRect();
            if (c && c.height > 0 && c.height < 100) cima = Math.min(cima, c.top);
          }
        }
      }
      if (cima === Infinity || cima < h / 2) return;
      b.style.setProperty('bottom', Math.ceil(h - cima + 8) + 'px', 'important');
    }
  }

  function mostraInCima(b) {
    try {
      if (typeof b.showPopover === 'function' && !b.matches(':popover-open')) b.showPopover();
    } catch (e) { /* not in the document, or popovers unsupported: the fixed button stays */ }
  }

  // Both sites move between pages without reloading: the button follows the page's post, and goes
  // away where there is nothing to save. A download in progress or waiting for its tap keeps it.
  function aggiornaPulsante() {
    try {
      let b = document.getElementById('rb-nsfr-dl');
      if (inCorso || salvaInAttesa) { if (b) mostraInCima(b); return; }
      const media = mediaDellaPagina();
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
    // On X a post can hold more than one video: the button follows the one on the screen.
    if (SU_X) window.addEventListener('scroll', programma, { capture: true, passive: true });
  }

  // ═══════════════════════════════════════════════════════════════════════
  //  5. X: the app panels, the links to the app, the 18+ veil, and the file of a video
  // ═══════════════════════════════════════════════════════════════════════
  // On a phone without a login, X's web page sends nearly everything to the app: a window over
  // profiles and posts, 'Open app' buttons, and the links of posts, photos, tabs, likes and
  // follows. All of them are addresses with launch_app_store=true, whose ct names the action.
  // - Windows and buttons are hidden with CSS. They are not removed: React owns those nodes, and
  //   the window left open also keeps X from drawing the second one, which has no close button.
  // - A tap on any other of those links opens the same address on the web, or X's web login for
  //   an action that needs an account.
  // - A tap on the text of a post touches no link: X's code changes the page by itself. The
  //   script stops that change of page (Navigation API) and opens the web address; where the
  //   browser has no such API, the tap itself is read, with the rule X uses for it.
  // ⚠️ The age check (/i/age_verification) uses the same kind of address and is left alone: X
  // runs it in its app only, and the script never skips it nor pretends that it was passed.
  const APP = 'a[href*="launch_app_store=true"]:not([href*="age_verification"])';
  const CSS_X =
    '[role="dialog"]:has(' + APP + '[data-slot="xds-button"]),' +
    APP + '[data-slot="xds-button"],' +
    'a[data-slot="xds-button"][href*="play.google.com/store/apps/details?id=com.twitter.android"],' +
    'a[href*="utm_medium%3Dx-lite-download"]' +
    '{display:none!important}';
  const SERVE_ACCESSO = /^engagement_(?:follow|like|reply|retweet|bookmark|post)$/;

  // The web address of a link to the app, or null when the link is not one (or is the age check).
  function indirizzoWeb(href) {
    let u;
    try { u = new URL(href, location.href); } catch (e) { return null; }
    if (!/(^|\.)x\.com$/.test(u.hostname) || u.searchParams.get('launch_app_store') !== 'true') return null;
    if (/age_verification/.test(u.href)) return null;
    const azione = u.searchParams.get('ct') || '';
    u.searchParams.delete('launch_app_store');
    u.searchParams.delete('ct');
    const percorso = u.pathname + u.search + u.hash;
    if (SERVE_ACCESSO.test(azione)) {
      return 'https://x.com/i/jf/onboarding/web?mode=login&redirect_after_login=' + encodeURIComponent(percorso);
    }
    return 'https://x.com' + percorso;
  }

  function toccoSuX(e) {
    const t = e.target;
    if (!t || !t.closest) return;
    let a = t.closest('a[href*="launch_app_store"]');
    if (!a && !window.navigation && !t.closest(COMANDI) && String(getSelection()) === '') {
      const post = t.closest('[role="article"]');
      a = post && post.querySelector('a[href*="ct=engagement_view_post"]');
    }
    const web = a && indirizzoWeb(a.href);
    if (!web) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    location.assign(web);
  }

  function cambioPaginaX(e) {
    const web = e.cancelable && indirizzoWeb(e.destination.url);
    if (!web) return;
    e.preventDefault();
    setTimeout(function () { location.assign(web); }, 0);
  }

  // X draws the covered media under a blur, in an inert <div>, next to a dark layer with its own
  // 'Show' button: the script presses that one. With the age check pending there is no blurred
  // media and 'Show' is a link to the check, not a button, so nothing matches. A media opened
  // once is left alone, or X's 'Hide' button would do nothing.
  const veliX = new WeakMap();
  function apriVeliX() {
    for (const sfocato of document.querySelectorAll('div.blur-2xl[inert]')) {
      const visto = veliX.get(sfocato);
      if (visto && (visto.aperto || Date.now() - visto.quando < 2000)) continue;
      let n = sfocato, tasto = null;
      for (let i = 0; i < 3 && n && !tasto; i++, n = n.parentElement) {
        const velo = n.nextElementSibling;
        if (velo && /(?:^|\s)bg-black\/55(?:\s|$)/.test(velo.className)) tasto = velo.querySelector('button');
      }
      if (!tasto) continue;
      tasto.click();
      const stato = { quando: Date.now(), aperto: false };
      veliX.set(sfocato, stato);
      setTimeout(function () {
        stato.aperto = !sfocato.hasAttribute('inert');
        if (!stato.aperto) setTimeout(apriVeliX, 1500);
      }, 600);
    }
    // The warning over a whole 18+ profile: its button sits next to the link to the setting for
    // sensitive media, which X shows only there and only to a logged-in account.
    if (/^\/settings(\/|$)/.test(location.pathname)) return;
    for (const l of document.querySelectorAll('main a[href="/settings/content_you_see"]')) {
      const tasto = l.parentElement && l.parentElement.querySelector(':scope > button');
      if (!tasto || Date.now() - (+tasto.dataset.rbAperto || 0) < 2000) continue;
      tasto.dataset.rbAperto = String(Date.now());
      tasto.click();
    }
  }

  // X plays a video in pieces, picture and sound apart, but hands its player the ready MP4s too
  // (media.video_info.variants, one per quality, with the sound in them), and plays a GIF as an
  // MP4 without sound. The player's data is in the properties React keeps on the <video>'s parent:
  // - hostKey is '<post>:<media>' and mediaPermalink ends with /status/<post>/video/<n>: they say
  //   which post the video belongs to, so the videos of the replies are left out;
  // - progressiveSrc is the MP4 X itself would play; the variants are not always there.
  // Nothing is asked of X: the address is the one the page already has.
  function proprieta(el) {
    const tutte = [];
    let n = null;
    for (let e = el; e && !n; e = e.parentElement) {
      const chiave = Object.keys(e).find((k) => k.startsWith('__reactFiber$'));
      if (chiave) n = e[chiave];
    }
    for (let i = 0; n && i < 30; i++, n = n.return) {
      // React keeps two copies of each node and the element may point to the older one.
      for (const c of [n, n.alternate]) if (c && c.memoizedProps && typeof c.memoizedProps === 'object') tutte.push(c.memoizedProps);
    }
    return tutte;
  }

  // The video a <video> element plays, if it belongs to the post with this id, or null.
  function videoDelPost(el, id) {
    let url = null, banda = -1, gif = false, numero = 0, autore = '';
    for (const p of proprieta(el)) {
      const indirizzo = String(p.mediaPermalink || '').match(/\/([^/]+)\/status\/(\d+)\/(?:video|photo)\/(\d+)/);
      const suo = p.hostKey ? String(p.hostKey).split(':')[0] === id : !!indirizzo && indirizzo[2] === id;
      if (!suo) continue;
      if (indirizzo) { autore = indirizzo[1]; numero = +indirizzo[3]; }
      if (p.content && p.content.contentType === 'gif') gif = true;
      const barra = p.controlBarTopContent && p.controlBarTopContent.props;
      const info = barra && barra.media && barra.media.video_info;
      for (const v of (info && info.variants) || []) {
        if (v && v.content_type === 'video/mp4' && v.url && (+v.bitrate || 0) > banda) { banda = +v.bitrate || 0; url = v.url; }
      }
      if (!url && /\.mp4(?:$|\?)/.test(p.progressiveSrc || '')) url = p.progressiveSrc;
    }
    if (!url || !/^https:\/\/video\.twimg\.com\//.test(url)) return null;
    return { el: el, url: url, gif: gif || /\/tweet_video\//.test(url), numero: numero, autore: autore };
  }

  // The name of the file: the author and the text of the post, without the links in it.
  function titoloSuX(el, id, autore) {
    let post = el.closest('article');
    if (!post) {
      const l = document.querySelector('article a[href*="/status/' + id + '"]');
      post = l && l.closest('article');
    }
    const testo = post && post.querySelector('div[lang]');
    if (!testo) return autore ? autore + ' - ' + id : '';
    const copia = testo.cloneNode(true);
    for (const a of copia.querySelectorAll('a[href^="https://t.co/"]')) a.remove();
    const parole = pulisci(copia.textContent);
    const corto = Array.from(parole).slice(0, 80).join('').trim();
    return (autore ? autore + ' - ' : '') + (corto || id);
  }

  // Of the videos of the page's post: the one the address names (/video/2), or the one that shows
  // the most on the screen.
  function mediaSuX() {
    const id = (location.pathname.match(/\/status\/(\d+)/) || [])[1];
    if (!id) return null;
    const video = Array.from(document.querySelectorAll('video'), (v) => videoDelPost(v, id)).filter(Boolean);
    if (!video.length) return null;
    const voluto = +(location.pathname.match(/\/status\/\d+\/(?:video|photo)\/(\d+)/) || [])[1] || 0;
    const inVista = function (v) {
      const r = v.el.getBoundingClientRect();
      const w = Math.min(r.right, innerWidth) - Math.max(r.left, 0);
      const h = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0);
      return w > 0 && h > 0 ? w * h : 0;
    };
    const scelto = (voluto && video.find((v) => v.numero === voluto)) ||
      video.reduce((a, b) => (inVista(b) > inVista(a) ? b : a));
    const quale = new Set(video.map((v) => v.url)).size > 1 && scelto.numero ? ' ' + scelto.numero : '';
    return {
      via: 'diretto', url: scelto.url, id: id, titolo: titoloSuX(scelto.el, id, scelto.autore) + quale,
      etichetta: (scelto.gif ? 'GIF (MP4)' : 'video') + quale, estensione: '.mp4'
    };
  }

  function moduloX() {
    // An address that came from outside with the app flag in it: X's code would open the app.
    const pulito = indirizzoWeb(location.href);
    if (pulito) try { history.replaceState(history.state, '', new URL(pulito).pathname + new URL(pulito).search + location.hash); } catch (e) { /* another host: the page stays as it is */ }
    window.addEventListener('click', toccoSuX, true);
    if (window.navigation) window.navigation.addEventListener('navigate', cambioPaginaX);
    // A constructed stylesheet adds no node to the page: X's React takes over the whole document
    // at start-up, and an element it does not know in <html> could make it draw everything again.
    let stile = null;
    try {
      const foglio = new CSSStyleSheet();
      foglio.replaceSync(CSS_X);
      document.adoptedStyleSheets = document.adoptedStyleSheets.concat(foglio);
    } catch (e) {
      stile = document.createElement('style');
      stile.textContent = CSS_X;
    }
    let atteso = false;
    const passa = function () {
      atteso = false;
      try {
        if (stile && !stile.isConnected) document.documentElement.appendChild(stile);
        apriVeliX();
      } catch (e) { /* never break the page */ }
    };
    passa();
    try {
      new MutationObserver(function () {
        if (atteso) return;
        atteso = true;
        (typeof requestAnimationFrame === 'function' ? requestAnimationFrame : setTimeout)(passa);
      }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['inert'] });
    } catch (e) { /* never break the page */ }
  }

  if (typeof GM_registerMenuCommand !== 'undefined') {
    GM_registerMenuCommand('Download the GIF or video of this post', function () { scarica(document.getElementById('rb-nsfr-dl')); });
  }

  alDocumento(SU_X ? moduloX : moduloPannello);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', moduloPulsante);
  else moduloPulsante();
})();
