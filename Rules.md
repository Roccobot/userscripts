# Rules.md: userscript (`userscripts/`)

> **Cos'è questo file.** Il testo completo delle regole degli **userscript** per Violentmonkey
> ospitati su GitHub Pages; le regole trasversali vivono nell'**hub**, il repo
> `Roccobot/roccobot.github.io`. Vale per **tutti gli agenti**: il nucleo, cioè ogni regola in
> una riga, vive in `AGENTS.md`, e questo file ne dà il perché. Dal 2026-10-10 nessun agente lo
> carica da sé, Claude Code compreso: si legge per intero prima di lavorare su una cosa di cui
> parla.
> ⚠️ **Fino al 2026-09-27 questo testo era il `CLAUDE.md` del repo**: una nota che nomina il
> `CLAUDE.md` degli userscript per una di queste sezioni parla di questo file.

## 🧩 Userscript (`/userscripts`)

- Progetto a sé: script per Violentmonkey, sul computer e sul telefono, ospitati su GitHub
  Pages, installabili e aggiornabili dal loro URL. ⚠️ **I testi nominano solo Violentmonkey**
  (scelta `Gestore-02` dell'utente, 2026-11-13): il `README.md`, queste regole, `AGENTS.md`
  e le `@description`. Violentmonkey non applica `@connect`, quindi le voci `@connect` che
  mancano o abbondano (il `*` di PH e di ENF, nessuna in DIV) non cambiano niente e restano
  come sono.
- **Prima di generare un NUOVO userscript, chiedere sempre all'utente** il
  **nome del file** `.js` e il **titolo** (`@name`) da assegnare. Non deciderli
  in autonomia: attendere la risposta prima di creare il file. (Vale per i nuovi
  script; per gli aggiornamenti di script esistenti si mantengono nome e titolo.)
- **La pagina d'installazione è `index.html`**, servita a <https://roccobot.github.io/userscripts/>
  (richiesta dell'utente del 2026-11-02: *una paginetta come uno store di estensioni, così so
  sempre dove andare per installarle*). Ogni script ha una scheda col tasto `Install`; l'elenco
  vive **solo** in `SCRIPTS`, in testa al suo script, e la versione la legge la pagina dal
  `@version` del file, quindi un aggiornamento non la tocca. ⚠️ **Uno script nuovo entra in
  `SCRIPTS`** nello stesso commit, con nome, sito, una frase su che cosa fa e la sezione del
  `README.md`; uno script tolto ne esce. ⚠️ **La pagina è bilingue** (italiano e inglese; decisione
  del 2026-11-05: eccezione dichiarata rispetto alla vecchia 'solo inglese'): all'apertura segue
  la lingua del browser (`navigator.language` che comincia per `it` → italiano, altrimenti
  inglese) e il tema di sistema (`prefers-color-scheme`); nel piede, **prima** del marchio, due
  pillole compatte cambiano lingua e tema (tasti `L` e `T`, non mentre si digita in un campo).
  ⚠️ **Niente memoria**: il cambio vale solo per la visita; al ricaricamento tornano lingua del
  browser e tema di sistema (niente `localStorage`, `sessionStorage`, cookie né parametro URL).
  I testi vivono in doppia copia con `lang="it"` / `lang="en"`; i colori usano i token del design
  system (`fondo`, `superficie`, `testo`, `testo-secondario`, `linea`, `contorno`, `accento`,
  `testo-accento`, `contenuto-su-accento`). Lega con lo spazio unificatore le parole corte
  (liste IT e EN) alla successiva e l'ultima parola alla precedente (prova sulle righe vere a
  390 px e sul desktop). Disposizione (istruzioni del 2026-11-05): in testa il marchio
  `Roccobot.png` (intero, **senza arrotondamenti né maschere**) e il titolo, alti uguali e
  centrati; sotto, centrata, la sola frase `Collezione di userscript per Violentmonkey.` (EN `A
  collection of userscripts for Violentmonkey.`) col link a <https://violentmonkey.github.io/>;
  nel piede, centrati in un solo blocco, le pillole di lingua e tema e il marchio piccolo (solo
  segno, non un tasto), senza altre righe. L'hub non la ospita perché là non vivono progetti.
  - ⚠️ **I quattro script per adulti (PH, ENF, NSFWA e Fapopedia) non compaiono sulla pagina** (sua
    richiesta del 2026-11-05: *non voglio che appaiano in una pagina pubblica*): in `SCRIPTS` hanno
    `hidden: true`, e li mostra un singolo `•` centrato qualche riga sotto il piede, come un
    tasto on-off (un secondo tocco li toglie; istruzione del 2026-11-05, al posto del marchio). Il
    `•` ha il colore del testo secondario, niente aspetto da link, zona di tocco di 44 px; non si salva niente, quindi a ogni ricaricamento la pagina torna com'è
    per tutti; le schede si costruiscono al primo tocco, e prima i loro file non sono nemmeno
    richiesti. Uno script nuovo per adulti nasce con `hidden: true`.
  - ⚠️ **È discrezione, non protezione**: i file `.user.js`, il `README.md` e la pagina su GitHub
    restano pubblici, e il nome dei quattro script compare nel sorgente della pagina.
  - **La pagina non si indicizza** (`noindex`, scelta `Motori-01` dell'utente, 2026-11-13), come le
    pagine di servizio dell'hub, e resta fuori dalla mappa del dominio. Dallo stesso giro (`Vaglio`):
    il font ha un ripiego misurato su Archivo (`Archivo ripiego`, Arial con `size-adjust`), così
    l'arrivo del font non sposta la pagina (lo spostamento era 0,096 a 390 px); una lista di siti
    prende tutta la larghezza della scheda, perché accanto al tasto il primo sito andava a capo da
    solo; le versioni si leggono dalla testa del file (`Range`); il `•` porta il fuoco sul primo
    `Installa` nuovo; `Dettagli` ha una zona di tocco di 44 px. La prova è
    `tests/index-page.cjs`, che vuole la rete verso Google Fonts.
- **Icona di DEFAULT per ogni userscript (istruzione dell'utente, 2026-07-26):
  sempre la stessa, `Roccobot.png` alla radice di questo repo.** Va messa nell'intestazione di
  ogni script, nuovo o esistente, senza chiedere:

  ```js
  // @icon https://roccobot.github.io/userscripts/Roccobot.png
  ```

  Si usa l'indirizzo di Pages dal 2026-09-27: fino a quel giorno era il raw di GitHub della
  cartella `userscripts/` dell'hub, che col trasloco del progetto nel suo repo risponde 404, e
  tutti gli script hanno avuto un bump di patch per includere l'indirizzo nuovo. Un'icona diversa
  solo se l'utente la chiede.
- **Intestazione: `@author` e lingua** (applicazione delle regole universali, sezione
  'Codice e artefatti generati' di `Roccobot.md`, dal 2026-07-29):
  - `@author` è sempre **`Rocco Casadei, a.k.a. Roccobot`**, mai il solo 'Roccobot'
    (allineati tutti e 7 gli script, con bump di patch, il 2026-07-29);
  - `@description` e i **commenti nel codice** si scrivono in **inglese**. Le sette
    descrizioni sono state **tradotte e accorciate** il 2026-07-29 (richiesta
    dell'utente: 'già che ci siamo rendiamole più brevi e schematiche'), quindi la
    non-retroattività della regola universale oggi riguarda solo i **commenti**, che
    restano in italiano finché non si riscrive quella parte.
  - **Descrizione: massimo ~300 parole, limite morbido** (regola universale
    dell'utente, 2026-07-29). Le descrizioni crescono a ogni versione, quindi il conto si fa
    sui file quando serve e non si scrive qui: il numero scritto il 2026-07-29 era superato al
    giro di verifica del 2026-11-13, quando nessuna sforava ancora. ⚠️ Il dettaglio tecnico va
    nel `README.md` di `userscripts/`, non nel metadato: la vecchia descrizione di DIV
    era di **743 parole** e ripeteva la storia versione per versione ('dalla 2.10',
    'dalla 2.12'...), cioè un changelog travestito da descrizione, mentre il README
    documenta già tutto in una sezione di 249 righe.
  - `@name` resta quello deciso dall'utente, in qualunque lingua.
  - **Anche la UI è in inglese** (decisione dell'utente, 2026-07-29): pulsanti,
    tooltip, voci del menu contestuale, avvisi, `alert` e comandi del menu del
    gestore. Vale per tutti e 7. Da qui in avanti uno script nuovo nasce con la
    UI in inglese, come vuole `Roccobot.md`, sezione '🏗️ Sviluppo software'.
    - ⚠️ **I messaggi degli oggetti `Error` fanno parte della UI**, non sono
      diagnostica interna: in ENF il testo dell'errore finisce dentro l'`alert`
      ('download failed' + il messaggio), quindi va tradotto anche lui. Un censimento
      che guardi solo `textContent` e `title` **li salta**: nella passata del
      2026-07-29 ne sono emersi 7 solo con una scansione delle stringhe letterali che
      contengono parole italiane.
    - ⚠️ **Con la UI in inglese il separatore decimale diventa il punto.** In DIV la
      funzione si chiamava `numIt` e metteva la virgola italiana ('21,0 × 29,7 cm'):
      in un pannello inglese era mezza traduzione. Rinominata `num`, senza il
      `replace`. Vale anche per i pesi ('1.4 MB').
    - ⚠️ **Il nome del file salvato è UI**: il fallback di DIV era `immagine`, ora
      `image`.
    - ⚠️ **Il `README.md` cita le etichette in 8 punti** (`⬇️ Download set (ZIP)`,
      le voci del menu contestuale, ecc.): allineato nella stessa release, altrimenti
      la documentazione mente. Il file resta in **italiano** (è già mono-lingua, vedi
      la regola universale sulla lingua della documentazione): cambiano solo i nomi
      citati, non la prosa.
- **Versione: bump SemVer a ogni commit che tocca lo script** (`patch` per i fix e le
  correzioni di commenti, `minor` per le funzioni nuove). Senza bump Violentmonkey non
  scarica l'aggiornamento, quindi il link di installazione sarebbe inutile.
- **Link di installazione a fine lavoro / dopo OGNI go-live (regola rafforzata
  dall'utente, 2026-07-16).** Ogni volta che crei o **aggiorni** uno userscript,
  **dopo il go-live** ri-invia **sempre** nel messaggio finale il link da cui
  installarlo/aggiornarlo (es.
  <https://roccobot.github.io/userscripts/NOME.user.js>). Vale per **qualsiasi**
  aggiornamento, anche minore/patch: dopo ogni pubblicazione l'URL va ripetuto,
  senza eccezioni.
- **Le prove di `tests/` girano da sole su GitHub** (`.github/workflows/tests.yml`, dal
  2026-11-13, card `Lima` del giro `Vaglio`): a ogni push su `main` e a ogni PR che tocca uno
  script, una pagina o una prova, tutte le prove in Chromium con Playwright 1.63.0, la versione dei
  container delle sessioni. Il repo è pubblico, quindi i minuti Linux sono gratuiti (circa due a
  corsa). In una sessione si lanciano lo stesso prima del push, dalla radice: `node tests/<file>`.
  Una prova nuova entra in `tests/` e il flusso la prende da sé.

## 📱 Sul telefono: `pointer: coarse`, pillole a sinistra, bersagli da 44 px

Dal 2026-11-01 (`Tascabile`, richiesta dell'utente: i browser Android basati su Chromium con
Manifest V2 installano Violentmonkey) ogni script deve funzionare anche sul telefono.

⚠️⚠️ **OGNI LAVORO SU UNO USERSCRIPT CONSIDERA LA SUA CONTROPARTE MOBILE** (regola dell'utente,
2026-11-02). Fino a poco tempo fa uno userscript sul telefono era impensabile, e gli script sono
nati per il desktop; ora i browser per smartphone li eseguono, e l'utente li usa. Quindi uno
script nuovo, o una funzione nuova o cambiata, si pensa e si prova anche per il telefono:
- **le pagine mobili del sito**, che spesso sono altre: indirizzi o sottodomini propri, una
  struttura diversa, o risultati organizzati in un altro modo (il caso di Qwant, dove le immagini
  sul telefono sono diventate un carosello, nella 2.22.0);
- **i gesti del tocco** al posto di mouse, tastiera e passaggio del puntatore: tocco singolo,
  pressione lunga, pizzico e trascinamento (le voci di DIV e di NSFWA qui sotto); una funzione
  che esiste solo con una scorciatoia o al passaggio del mouse ha bisogno di un'altra via;
- **i testi più corti** dove lo spazio è poco, come le descrizioni del pannello di DIV (3.2.4),
  proposti all'utente e approvati da lui come ogni testo nuovo;
- **lo schermo stretto e i bersagli grandi**: niente scorrimento orizzontale, e le misure delle
  voci qui sotto.

Dove la controparte mobile non serve (uno script che vale solo per un sito che sul telefono non
si usa), lo si dice nella proposta, e decide l'utente.

⚠️⚠️ **UN FILE CHE LO SCRIPT HA SCARICATO SI SALVA DENTRO UN TOCCO DELL'UTENTE, MAI DOPO UN
`await`** (regola dell'utente del 2026-11-07, data con NSFWA 1.2.4: *applica e aggiungi alle
regole di progetto*). Il browser accetta il clic su `<a download>` solo mentre gestisce un gesto
dell'utente; uno scaricamento di rete o la costruzione di uno ZIP consumano quel gesto, e sul
telefono il clic che arriva dopo non produce nessun file, senza errori. Quindi, a file pronto in
memoria, il tasto diventa **`💾 Save`** e il clic parte dentro il tocco successivo (`attendiTocco`
in ENF, `preparaSalvataggio` in NSFWA). Le sole altre vie ammesse: la finestra 'Salva'
(`showSaveFilePicker`) aperta al primo clic, prima di ogni `await`, dove il browser la offre (ENF
1.6.4); il clic diretto quando il file è già in pagina e non serve nessuna attesa (il salvataggio
di DIV).
- ⚠️⚠️ **Una pagina servita con `Content-Security-Policy: sandbox` senza `allow-downloads` rifiuta
  OGNI scaricamento avviato da lei** (card `Sabbiera`, segnalazione dell'utente del 2026-11-22 su un
  file di `raw.githubusercontent.com`, che ha quell'intestazione). Il clic su `<a download>` verso la
  pagina stessa diventa una navigazione, cioè un ricaricamento, e quello verso un blob non fa niente;
  misurato in Chromium. Una pagina così ha un'origine opaca (`self.origin` vale `'null'`), e i file
  locali pure, ma su questi il clic funziona.
  - **Dalla 3.2.7 DIV lì scarica con `GM_download`** (scelta `Sabbiera-01`), che salva con l'API di
    download del browser, fuori dalla pagina, solo se in Violentmonkey è attiva `Use browser download
    API`; l'utente l'ha attiva (`Opzione-01`). Con l'opzione spenta Violentmonkey salva col suo clic
    nella pagina, che la `sandbox` ferma, e non restituisce errori (letto nel sorgente di
    Violentmonkey, [la funzione `download`](https://github.com/violentmonkey/violentmonkey/blob/master/src/injected/content/requests.js)): DIV non può accorgersene.
  - **Scartata**, per ora: la scheda di salvataggio sulla pagina delle opzioni (`Sabbiera-02`), che
    non dipende da Violentmonkey ma costa più codice e un secondo tocco. Si riprende se l'opzione non
    basta, per esempio su un telefono dove manca.
  - **Resta fuori** il pannello di esportazione degli SVG (`saveFile`), che salva un blob: su un SVG
    servito da `raw.githubusercontent.com` il PNG e l'SVG ripulito non arrivano. `GM_download` non
    aiuta, perché un blob della pagina non lo legge l'estensione.
  - **La prova** è il caso 1b di `tests/div.cjs`, con la pagina servita come quelle di GitHub più
    `allow-scripts`, perché il banco inietta lo script nella pagina e Violentmonkey no; il caso 1c
    tiene il clic diretto sui file locali. Uno script nuovo che salva un file segue la regola, e la prova modella il blocco come
`tests/enf-save.cjs` e `tests/nsfwa-save.cjs`: il clic vale solo con `window.event.isTrusted`,
perché Chromium senza finestra scarica comunque.
- **Dove vale oggi**: ENF dalla 1.6.6, NSFWA dalla 1.2.4, Fapopedia dalla 1.3.3 (sua scelta
  `Tocco-01`, prova `tests/fapopedia-save.cjs`), Reddit dalla 1.0.0 (prova `tests/reddit.cjs`). PH salva con `GM_download`, che passa dal gestore
  degli script e non dal clic della pagina: non è misurato sul telefono.
- ⚠️ **Un salvataggio in attesa non si cancella da solo**: Fapopedia riscrive il testo del tasto a
  ogni cambio della pagina (`tick`), e senza la guardia su `salvaInAttesa` il tasto tornava al
  testo di partenza e il tocco successivo ricominciava gli scaricamenti. La prova cambia la pagina
  prima del tocco, e senza la guardia fallisce.
- ⚠️ **L'etichetta `💾 Save` è un testo nuovo di interfaccia**, da validare nel collaudo.

- **La versione mobile la decide il tocco, non la larghezza** (scelta Rilevo-01): vale quando
  il puntatore principale è un dito, `matchMedia('(pointer: coarse)')` in JS e
  `@media (pointer:coarse)` nei fogli di stile, anche col telefono in orizzontale. La sola
  disposizione del pannello di DIV guarda anche la larghezza (`max-width:34rem`), perché su un
  tablet i campi stanno bene accanto al testo.
- **Le pillole di scaricamento vanno in basso a sinistra** (scelta Pillola-01) e sono alte
  almeno **44 px**; il margine in basso somma `env(safe-area-inset-bottom)`. Sul desktop restano
  in basso a destra, com'erano. Uno script nuovo con una pillola segue la stessa regola.
- ⚠️ **Niente margine per la barra degli indirizzi: le pillole stanno a 16 px dal fondo** (scelta
  Pillola-01 dell'utente, 2026-11-02). Dalla 1.12.0 di PH le quattro pillole sommavano al margine
  `100lvh - 100dvh`, l'altezza della barra quando è visibile, per la pillola che l'utente vedeva solo
  scorrendo fino in fondo. La causa era un'altra, la posizione nell'albero (voci qui sotto), e su
  Quetta, che tiene già gli elementi fissi sopra la barra, la pillola saliva due volte. Tolto in
  PH 1.12.3, ENF 1.6.2, Fapopedia 1.3.2 e NSFWA 1.2.2; non si rimette senza una misura sul
  telefono.
- **Dalla 1.12.1 la pillola di PH vive nel livello più alto del browser** (un `popover` manuale,
  aperto con `showPopover()`): là nessuno `z-index` del sito la copre, e nessun `transform`,
  `filter` o `contain` su un antenato trasforma `position: fixed` in 'fissa in fondo alla
  pagina', che è il modo in cui una pillola compare solo scorrendo fino in fondo. Misurato nel
  telefono emulato con le due trappole messe a mano (`transform` sul `body` e una barra in basso
  con lo `z-index` massimo, aggiunta dopo): la 1.12.0 finiva a 8.541 px dall'alto, fuori dalla
  finestra; la 1.12.1 è in basso a sinistra e in primo piano. Gli stili in linea scavalcano quelli
  del `popover` (`inset`, `margin`, bordo, colori), e una pillola che il sito toglie e rimette si
  riapre a ogni passata. Se l'utente conferma che basta, lo stesso livello passa alle altre tre
  pillole.
- **Dalla 1.12.2 la pillola di PH è l'ultimo figlio di `<html>`, fuori dal `<body>`** (con la 1.12.1
  l'utente la vedeva ancora come prima, 2026-11-02): il livello più alto esiste solo da Chromium
  114, e un browser più vecchio ricade sulla pillola fissa normale. Fuori dal `<body>` nessuno
  stile del `<body>` la ancora alla fine della pagina, e venendo per ultima nell'albero è disegnata
  sopra ogni elemento con lo stesso `z-index`. Misurato togliendo `showPopover` nel Pixel 7
  emulato, con le due trappole: la 1.12.1 a 8.582 px dall'alto, fuori dalla finestra; la 1.12.2
  dentro e in primo piano, con e senza `popover`.
- **Ogni comando toccabile misura almeno 44 px** (voci del menu e tondi della pillola di DIV,
  caselle, tasti e campi dei pannelli); i tasti delle scorciatoie nel menu di DIV si nascondono,
  perché sul telefono non c'è una tastiera.
- **DIV: sul telefono il pannello delle opzioni mostra solo le voci che il dito raggiunge** (3.2.2,
  scelta Telefono-01 dell'utente, 2026-11-02): le righe marcate `desk` in `PANEL` (modo di trackpad e
  mouse, verso della rotella, le due sensibilità del trackpad, che il pizzico non usa, e lo
  spostamento del testo informativo) non compaiono, e le descrizioni marcate `keyHint`, che
  nominano solo un tasto, nemmeno. I valori salvati restano. Una voce nuova che agisce solo con
  rotella, trackpad o tastiera prende `desk`.
- **DIV: le tendine delle opzioni sono allineate a destra, come i campi numerici** (3.2.3, sua
  richiesta del 2026-11-02). Il valore della tendina chiusa segue `text-align-last`; l'elenco aperto
  lo disegna il sistema, tranne nei browser con la tendina personalizzabile (`appearance:
  base-select`, Chromium 135 e successivi), dove diventa un elemento della pagina: lì le scelte
  sono a destra, l'elenco cresce verso sinistra dal bordo destro della tendina, e il ribaltamento
  lo apre sopra quando sotto non c'è spazio. Vale solo col mouse (`pointer: fine`): sul telefono
  resta il selettore del sistema. ⚠️ La tendina personalizzabile manda a capo il testo, quindi
  vuole `white-space: nowrap`, e mostra un triangolo: la V è disegnata con due bordi.
- **DIV: il menu dell'immagine si apre con la pressione lunga**, che Chrome per Android consegna
  come evento `contextmenu`; l'utente lo ha visto funzionare sul suo telefono. ⚠️ Il banco non lo
  riproduce: il tocco lungo simulato con `Input.dispatchTouchEvent` non genera `contextmenu` in
  Chromium senza finestra, quindi la prova apre il menu con l'evento.
- ⚠️ **DIV lavora su una COPIA dell'`<img>` della pagina d'immagine del browser** (dalla 3.2.1,
  2026-11-02): la pagina d'immagine di Chrome tiene il suo elemento e ne riscrive tutto lo stile
  quando vuole, e sul telefono lo fa quando le dita si alzano dopo un pizzico. Era il difetto
  segnalato dall'utente (*lo zoom sembra aggiornarsi sul momento ma poi torna quello iniziale*):
  misurato nel Pixel 7 emulato, la pillola diceva 333% e l'immagine tornava a 1.200 px, la sua
  misura. La copia, messa al posto dell'originale, è fuori dalla sua portata; la misura reale si
  legge dall'originale, già caricato. Il pizzico si prova con due tocchi CDP
  (`Input.dispatchTouchEvent`), leggendo la larghezza dell'immagine dopo che le dita si alzano.
- **Pagina delle opzioni: una tendina non si allarga oltre la sua riga** (3.2.1): la larghezza
  propria di un `select` è quella della sua scelta più lunga, e non si restringe sotto di lei; con
  la riga spinta a destra, `Trackpad e mouse` usciva dal bordo sinistro. Sul telefono le tendine
  hanno `flex: 1 1 0`, `min-width: 0` e `width: 100%`, e il banco controlla che ogni tendina resti
  dentro la sua riga.
- **NSFWA: le immagini di un album vivono su DUE host, e il tasto dello ZIP li cerca tutti e due**
  (1.2.3, segnalazione dell'utente del 2026-11-07: *niente tasto Download*). Su una parte degli
  album le miniature sono passate da imx.to a pixhost (`//t3.pixhost.cc/thumbs/...`, file pieno
  `//img3.pixhost.cc/images/...`, 9 KB contro 2,3 MB, misurato quel giorno), e la 1.2.2 cercava
  solo imx.to, quindi su quegli album il tasto non compariva. Un host nuovo entra in
  `pienaRisoluzione` e in `@connect`; la prova è `tests/nsfwa-album.cjs`, vista fallire sulla 1.2.2.
- **NSFWA: sul telefono le esche si tolgono al `pointerdown` del dito**, perché il browser sceglie
  il bersaglio della pressione lunga quando il dito si appoggia, prima del `contextmenu`.
- ⚠️⚠️ **NSFWA: sulla pagina foto lo script non tocca mai la foto né i suoi contenitori** (1.2.6,
  segnalazione dell'utente del 2026-11-20: `Apri immagine in una nuova scheda` apriva un SVG vuoto
  grande quanto la foto, mentre con lo script spento si apriva la foto). Il sito non mette più
  l'esca, e il difetto lo faceva lo script: spegneva i clic su ogni elemento con `magnif` nella
  classe, quindi anche su `<html class="magnifying">` e sul contenitore `.magnify`, e Vivaldi in
  quel caso apre l'SVG. Lo ha mostrato una riga lanciata dall'utente nella console del suo browser,
  che diceva `HTML pe=none`. Dalla 1.2.6 si nasconde la sola lente (scelta `Foto-02` dell'utente), e le difese
  agiscono solo su un'esca vera, mai su `#zoom` o su chi la contiene; la prova è
  `tests/nsfwa-photo.cjs`, che sulla 1.2.5 trova `<html>` e il contenitore coi clic spenti.
  - **Dalla 1.2.7 la lente si TOGLIE dalla pagina, non si nasconde**: un nodo fuori dalla pagina
    non si può mostrare, quale che sia lo stile che vince, mentre la sola regola
    `.magnify-lens{display:none!important}` cede a una regola più forte del sito. Il plugin della
    lente tiene il suo riferimento e lo anima staccato, senza errori (misurato sulla pagina vera).
    La prova ha un caso con una regola della pagina che rimostra la lente, che sulla 1.2.6 fallisce.
    - ⚠️ **La 1.2.7 è nata da una segnalazione sbagliata**: la lente visibile con la 1.2.6 era lo
      script disattivato in Violentmonkey dopo l'aggiornamento (l'utente, lo stesso giorno). Il
      cambio resta perché è più robusto e provato; prima di correggere un difetto riferito dopo un
      aggiornamento, si chiede se lo script è acceso.
  - ⚠️ **Il container non vede quello che vede Vivaldi**: l'indirizzo che il menu del tasto destro
    apre lo sceglie il browser, e Chromium automatico non lo espone. La misura decisiva l'ha data
    l'utente con lo script spento.
- ⚠️ **Il banco con Playwright inganna con le schermate a pagina intera**: `fullPage: true`
  ridimensiona la finestra e perde l'emulazione del tocco, quindi la schermata mostra la
  disposizione del desktop mentre le misure dicono quella del telefono. Si fotografa la finestra
  e si scorre.
- ⚠️ **LotRWiki non si è potuta misurare sul telefono**: dal container Fandom risponde con la
  verifica di Cloudflare. Lo script è solo CSS e non disegna niente, quindi non ha comandi da
  adattare; se la versione mobile della wiki lascia in pagina qualcosa da togliere, serve una
  schermata dell'utente.

## 🌍 'Decent Image Viewer' è BILINGUE, ed è una deroga dichiarata

Dalla 2.21 la UI di `DIVRoccobot.user.js` è **italiana o inglese**, scelta dall'utente o
dedotta dal browser (richiesta esplicita dell'utente, 2026-08-17: 'puoi aggiungere una
variabile lingua'). È una **deroga dichiarata** alla regola 'anche la UI è in inglese' scritta
qui sopra, che **resta in vigore per gli altri sei script**: non è caduta, ha un'eccezione.

- **Le stringhe sono tutte in una tabella sola** (`TEXTS`, in testa allo script), inglese e
  italiano affiancati riga per riga. ⚠️ Il motivo della forma affiancata è che una traduzione
  mancante si vede **leggendo la tabella**, non aprendo la pagina: sparse nel codice, le due
  lingue divergerebbero in silenzio.
- ⚠️ **Chi aggiunge una stringa visibile la aggiunge in TUTTE E DUE le lingue.** `T()` ripiega
  sull'inglese se la chiave italiana manca, quindi il difetto non si schianta: produce un
  pannello mezzo tradotto, che è peggio, perché sembra una scelta.
- **Niente terza via e niente lingua parziale**: 'auto' guarda `navigator.language` e sceglie
  italiano se comincia per `it`, inglese in ogni altro caso.
- ⚠️ **Il punto finale segue il RUOLO della stringa, non l'orecchio** (rilievo dell'utente,
  2026-08-17: 'qui manca un punto finale, occhio alla coerenza'). Lo hanno i **tooltip**, le
  **descrizioni** e i **messaggi di errore**; non lo hanno gli **elementi di interfaccia**:
  etichette, pulsanti, voci di menu, avvisi a scomparsa, `aria-label` e le righe di **stato**,
  che sono frammenti e non frasi ('Niente da ripulire', 'Al massimo 480 DPI per questa
  immagine'). ⚠️ Gli errori sono entrati nella famiglia col punto **dopo**, riscrivendoli
  l'utente stesso ('L'immagine è troppo grande per il browser.'): la regola è stata corretta
  invece di piegare le sue frasi, perché una frase compiuta col punto è coerente e uno stato
  frammentario senza punto pure. Il criterio è il
  ruolo perché si **verifica a macchina** (una passata sulla tabella, chiave per chiave); con
  'è una frase compiuta?' si va a sentimento, ed erano rimasti senza punto **tre tooltip su
  cinque** in tutte e due le lingue. La regola è scritta accanto alla tabella `TEXTS`, che è
  dove serve leggerla.
- ⚠️⚠️ **UNA sola stringa è fuori dalla tabella: la voce di menu del gestore**, in inglese
  fisso (`MENU_ENTRY`), per scelta dell'utente (2026-08-17: *anche gli userscript multilingua
  usano sempre l'inglese per le impostazioni, preferisco la coerenza*). ⚠️ Non era un difetto
  da correggere: quella voce **era** già localizzata e seguiva la lingua del browser, misurato
  su cinque combinazioni di lingua. È una scelta di convenzione, e ha una logica sua: quel menu
  appartiene al **gestore**, non allo script, ed è in mezzo alle voci delle altre estensioni.
  - ⚠️ **Il pannello che apre resta bilingue**, titolo della scheda compreso, perché quello è
    interfaccia dello script. La chiave che serviva al menu è stata **rinominata** `oOptions`
    invece di lasciarla chiamare `menuOpzioni`: ha cambiato mestiere, e un nome che mente su
    chi la usa manda fuori strada chi legge.
  - ⚠️ **Prima di dare per buona una richiesta di questo tipo, verificare che cosa fa già il
    codice**: qui la domanda dell'utente ('lasciala in inglese, a meno che non si possa
    localizzare') aveva come risposta 'si può, e lo fa'. Averlo misurato invece di modificare
    subito ha portato a una decisione informata, e la modifica è arrivata dopo, per un motivo
    diverso da quello supposto.
- ⚠️ **Il grassetto nelle descrizioni si fa col marcatore `*X*`**, non con `innerHTML`: la
  stringa si spezza sugli asterischi e i pezzi dispari diventano `<strong>`. Serve per i tasti
  citati (`*A*`, `*I*`, `*N*`), che l'utente vuole in evidenza (2026-08-17). ⚠️ Nei **tooltip
  non si può fare**, perché un attributo `title` non contiene markup: là i tasti restano nudi,
  e non è una svista.
- ⚠️⚠️ **Casella NEGATA**: quando l'etichetta dice il contrario della chiave ('Inverti
  scorrimento' contro `dv-wheel-up-in`), la casella mostra e scrive il valore **rovesciato**, e
  la chiave resta **una**. L'alternativa, cioè una seconda chiave col senso invertito, è
  esattamente il difetto che il tasto `I` aveva fino alla 2.21.2: due fonti di verità per la
  stessa cosa.
- ⚠️⚠️ **GUARDIA sui valori delicati** (le due sensibilità e lo spostamento del testo): una
  casella che blocca il campo, per richiesta dell'utente (2026-08-17: *è un valore che voglio
  esporre ma va toccato con attenzione*). Due polarità perché due indoli: **Predefinito**
  spuntato dice 'sto usando il valore di fabbrica', **Modifica ⚠️** spuntato dice 'so quello
  che faccio'.
  - ⚠️ **Lo stato della casella NON si salva: si RICAVA dal valore** (spuntata quando il valore
    è quello di fabbrica). Salvarlo darebbe due fonti di verità per la stessa cosa, e alla
    riapertura la casella potrebbe dichiarare 'Predefinito' con dentro un valore ritoccato:
    lo stesso difetto del tasto `I`, in un'altra forma. Provato in laboratorio riaprendo la
    pagina con un valore ritoccato: la guardia si presenta aperta, non chiusa.
  - **Rimettendo la guardia il valore torna quello di fabbrica**, e viene salvato: senza,
    l'etichetta 'Predefinito' direbbe il falso su un campo che mostra 0,04.
- ⚠️⚠️ **NOMI in inglese, TESTI in italiano: le due cose non si mescolano** (istruzione
  dell'utente, 2026-08-17: *voglio tutte le variabili, le chiavi e i valori in inglese*). Dalla
  3.0.0 sono inglesi le variabili, le funzioni, le chiavi dell'archivio (`dv-bg-type`,
  `dv-bg-theme`, `dv-navigator`), i valori salvati (`checker`, `solid`, `auto`, `light`,
  `dark`, `scroll`, `never`), le chiavi della tabella dei testi e i nomi di classe CSS. In
  italiano restano i **testi** e i **commenti**, questi ultimi per la non-retroattività già
  scritta nelle regole universali.
  - ⚠️⚠️ **Rinominare dentro i COMMENTI è un errore, e l'ho commesso**: `passo`, `serve`,
    `tutti`, `avvio`, `peso` sono parole italiane comuni prima di essere nomi di variabile, e
    una passata cieca aveva prodotto prose come *il step della rotella* e *needed*. La
    sostituzione va fatta con un tokenizzatore che tocchi **solo il codice**; i pochi commenti
    che citano davvero un nome si aggiornano a mano, uno per uno.
  - ⚠️ **Le chiavi rinominate azzerano le preferenze salvate**, e per questo la 3.0.0 è un
    major: chi aggiorna riparte dai predefiniti. Non è stata scritta nessuna migrazione perché
    l'utente ha dichiarato che avrebbe reinstallato da zero.
  - **Il presidio è una prova sui PREDEFINITI a installazione pulita**, da rifare a ogni
    rinomina: archivio vuoto, tutte e quattordici le voci lette dal DOM e confrontate con
    quelle attese, più la verifica che aprire il pannello **non scriva nulla** nell'archivio.
    Senza quest'ultima un default sbagliato si fossilizzerebbe al primo accesso, e da lì in poi
    la prova lo troverebbe 'giusto' perché salvato.
- ⚠️ **Il separatore decimale resta il punto** anche in italiano ('21.0 × 29.7 cm'), come la
  nota qui sopra prescrive per la UI inglese. Non è una svista: il numero lo compone `num()`,
  una funzione sola, e farla dipendere dalla lingua rimetterebbe in piedi il `numIt` che era
  stato tolto apposta.

### 🔎 'Ricerca immagine' e il menu del tasto destro

Nata con la **3.1.0**, insieme al rinomino di `Salva immagine...` in **`Scarica`** (richiesta
dell'utente, 2026-08-25). ⚠️ Nella **3.1.1**, sempre su richiesta dell'utente, la voce ha
cambiato nome (era `Cerca simili`) e ha scavalcato lo scaricamento: l'ordine di oggi è **prima
`Ricerca immagine`, poi `Scarica`**, e le note che dicono il contrario sono superate. La voce
consegna l'immagine a un motore di ricerca per immagini.

- ⚠️⚠️ **La ricerca inversa la fa il MOTORE, non il browser**: gli si passa un **indirizzo
  pubblico** e va a scaricarsi lui l'immagine. Da qui discende tutto il resto: su un file
  locale (`file://`, `data:`, `blob:`) l'indirizzo della pagina non gli dice niente, e
  l'unica via vera è **copiare l'immagine e aprire la pagina del motore**, dove si incolla.
  Lo si **dice a schermo**: un motore aperto sul niente sembra un difetto dello script.
- ⚠️⚠️ **Sul file locale le due azioni si ostacolano a vicenda**, ed è un conflitto misurato
  in laboratorio, non una precauzione: scrivere negli appunti **consuma l'attivazione** del
  clic, quindi la finestra aperta dopo viene **bloccata**; ma aprendo prima la finestra il
  documento **perde il fuoco**, e gli appunti vogliono una pagina a fuoco. La via d'uscita è
  **`GM_openInTab`** (già fra i grant), che appartiene al gestore e da quell'attivazione non
  dipende: si copia, **poi** si apre. Dove mancasse si torna a `window.open` chiamato per
  primo, e allora la copia può non riuscire: lo dice l'avviso, che propone di trascinare il
  file nella pagina appena aperta.
- ⚠️ **Un motore solo nel menu, la scelta nelle OPZIONI** (`dv-similar`, fra Google Lens,
  Yandex, Bing e TinEye). Un sottomenu con quattro voci avrebbe gonfiato un menu che è
  volutamente minimale, ed è l'utente stesso ad averne fissato l'elenco voce per voce.
- ⚠️ **Gli avvisi a scomparsa erano rimasti in inglese fisso** (`Image copied`, `URL copied`,
  `Copy failed`), fuori dalla tabella `TEXTS`, in uno script bilingue dalla 2.21: sanati nella
  stessa release, perché la regola dice che **ogni** stringa visibile vive in tabella e in
  tutte e due le lingue. Erano invisibili al censimento perché un avviso non si legge nel
  DOM a riposo: compare per due secondi e sparisce.

## ⚙️ La pagina delle opzioni (`DIVOptions.html`)

Voce **Options** nel menu del gestore, che apre
<https://roccobot.github.io/userscripts/DIVOptions.html>. Modello dichiarato dall'utente: la
pagina `options.html` di 'Image Max URL'.

- ⚠️⚠️ **La pagina è un GUSCIO: il pannello lo disegna lo userscript**, e non è una scelta di
  stile. Le impostazioni vivono in `GM_getValue`, cioè nell'archivio dello script, dove una
  pagina web non arriva in nessun modo: l'unico che può leggerle e scriverle è lo script
  stesso, che quella pagina la matcha già (`@match https://*/*`) e vi inietta il pannello.
  Chi apre l'indirizzo senza lo script vede l'avviso del guscio, ed è il comportamento giusto.
- ⚠️ **La voce di menu si registra PRIMA della guardia sul content-type.** Il menu del gestore
  appartiene alla scheda in cui si è: registrandolo dopo la guardia comparirebbe solo mentre
  si guarda un'immagine, cioè quasi mai quando serve.
- ⚠️ **Il pannello aspetta il DOM**, come l'avvio del visualizzatore. `@run-at document-idle`
  vale per i gestori che lo rispettano, ma un gestore può partire prima: misurato in laboratorio,
  iniettando a `document-start` la pagina restava all'avviso 'script non installato', cioè il
  difetto peggiore, perché fa sembrare rotta l'installazione.
- **Le opzioni sono una tabella sola** (`OPTS`), che è insieme il default, i limiti e ciò che
  il pannello disegna. ⚠️ Le chiavi delle cinque preferenze che esistevano già sono rimaste
  **identiche**, quindi chi aggiorna ritrova le sue scelte senza migrazione.
- ⚠️⚠️ **UNA preferenza, UN posto: se una scorciatoia e un pannello cambiano la stessa cosa,
  devono scrivere la stessa chiave.** Nella 2.21.0 il tasto `I` scriveva una chiave sua
  (`dv-wheel-invert`) che il pannello non mostrava, e il verso effettivo era la combinazione
  delle due: la casella 'La rotella in su ingrandisce' **mentiva** dopo ogni tocco di `I`.
  Corretto nella 2.21.2, dove `I` scrive `dv-wheel-up-in`, la voce del pannello.
  - ⚠️ **Il difetto era nascosto dietro un ragionamento che sembrava buono**: due chiavi
    separate per non mettere due interruttori nel pannello. La conclusione era giusta (un
    interruttore solo) ma il mezzo sbagliato: bastava che il tasto scrivesse quella voce.
  - ⚠️ **L'ha trovato una DOMANDA dell'utente**, non una prova: 'quando commutati con la
    scorciatoia, questi valori sono temporanei o restano memorizzati?'. I tasti `A` e `N`
    erano già coerenti, quindi il difetto riguardava uno solo dei tre e nessuna prova lo
    guardava. Dal 2026-08-17 il banco legge **quali chiavi vengono scritte** dai tre tasti,
    che è la misura che l'avrebbe visto.
- **Che cosa NON si è esposto, e perché**: passo della rotella, tappe tonde dello zoom, salti
  minimi e soglie dei gesti. Sono valori misurati sui gesti reali dell'utente, e accanto a
  ciascuno il commento dice da quale misura viene e che cosa è stato scartato. In un campo di
  un pannello quella motivazione si perde e resta un numero da girare a caso.
- ⚠️ **La versione mostrata in cima si LEGGE da `GM_info`**, non si riscrive: due numeri
  scritti a mano nello stesso file divergono al primo bump distratto.
- ⚠️⚠️ **Lo sfondo a tinta piatta vuole `!important`, e non è pigrizia.** Su una
  pagina-immagine il browser scrive un `background-color` **inline** sul `body` (Chromium
  mette `rgb(14,14,14)`), e un foglio iniettato perde contro l'inline a prescindere dalla
  specificità. La **scacchiera non se n'era mai accorta** perché copre il fondo con gradienti
  opachi; la tinta piatta invece spariva del tutto e la pagina restava del colore del browser.
  Misurato: senza quelle due dichiarazioni il `body` resta a `rgb(14,14,14)` in tutte e tre le
  tinte. ⚠️ Il difetto lo ha trovato il **banco di prova**, non la lettura del codice: a occhio
  la regola CSS sembrava giusta.
- **Lo sfondo si calcola in UNA funzione sola** (`cssSfondo(passo)`), usata due volte: dietro
  all'immagine e dentro il riquadro del navigatore, che è la stessa immagine in piccolo. Due
  copie divergerebbero, e si vedrebbe subito: il navigatore mostrerebbe una trasparenza che la
  pagina non ha più.
- ⚠️⚠️ **Lo sfondo sono DUE opzioni, non una: tipo e tema** (istruzione dell'utente,
  2026-08-17, dopo che una prima versione le aveva fuse). La fusione sembrava un'economia e
  invece era un errore di analisi: sono **assi indipendenti**, e unirli costringeva a
  scegliere fra la trasparenza e il colore, facendo sparire per forza la **scacchiera
  chiara**. Separati danno sei combinazioni e nessuna si perde. Il predefinito è scacchiera +
  automatico, ed è la scacchiera perché è l'unica che rende **visibile la trasparenza**, che su
  una pagina-immagine è un'informazione e non un vezzo.
  - ⚠️ **Cambia il predefinito rispetto alla 2.20**, dove la scacchiera era sempre scura: con
    'automatico' chi ha il browser in tema chiaro adesso vede la **scacchiera chiara**. Non è
    una regressione, è l'effetto voluto del nuovo default.
  - **I quattro colori non sono inventati**: sono le due coppie della scacchiera storica
    (`#DDD`/`#EEE` e `#333`/`#222`), e le tinte unite prendono il chiaro dell'una e lo scuro
    dell'altra.
- ⚠️ **Il banco di prova con Playwright inganna due volte**, e vale saperlo prima di
  ricostruirlo: `addInitScript` parte a `document-start` (niente `<head>`, quindi
  `GM_addStyle` esplode, e per provare il visualizzatore lo script va iniettato **dopo** il
  caricamento); e un archivio simulato con un oggetto nudo si **ricrea vuoto** a ogni
  ricaricamento, quindi le prove su lingua e ripristino misurano il banco invece dello script.
  Va appoggiato a `localStorage`.

## ⚠️⚠️ Uno userscript a `document-start` deve reggere l'assenza di `<html>`

⚠️⚠️ **A `document-start` `document.documentElement` PUÒ ESSERE `null`, e chi lo tocca
senza guardia ferma l'intero script.** Misurato il 2026-09-15 su `QwantRoccobot.user.js`,
iniettandolo a documento vuoto sulla pagina vera: la prima riga del modulo di pulizia
(`document.documentElement.classList`) dava *Cannot read properties of null*, e siccome i
moduli sono IIFE dentro una IIFE sola, quell'errore portava via **anche i moduli dopo**.
Lo `<style>` non entrava affatto, quindi la barra 'Usa l'app' restava in pagina insieme a
tutto il resto che la pulizia toglie.

- ⚠️ **Il sintomo non dice la causa, ed è la ragione per cui questa nota esiste**: si vede
  una cosa sola non nascosta (il banner), e si va a cercare il difetto nel suo selettore,
  che invece è giusto. A dirlo è stata la spia sullo `<style>`, cioè contare se la regola
  fosse in pagina, non guardarla.
- ⚠️⚠️ **Quanto presto parta lo script lo decide il GESTORE, e non è uguale dappertutto**:
  con `documentElement` già in scena lo stesso script funziona, ed è il caso in cui gira il
  desktop. Quindi un difetto di questa famiglia si vede **solo su un apparecchio**, e
  chiunque provi sul proprio non lo riproduce.
- **Il rimedio è una guardia sola**, `alDocumento(fn)` in testa allo script: chiama subito
  se `<html>` c'è, altrimenti riprova al fotogramma dopo. I moduli che toccano il DOM
  partono di lì. ⚠️ **Non si mette un try/catch al suo posto**: quello nasconderebbe
  l'errore lasciando il modulo a metà, mentre qui il lavoro va fatto, solo più tardi di un
  fotogramma.
- **La prova è `tests/document-start.cjs`**: fa partire i sei script che girano a
  `document-start` con `document.documentElement` nullo (lo controlla, o la prova non
  misurerebbe niente) e legge il lavoro di ciascuno a pagina caricata. Dal 2026-11-13 partono
  dalla guardia anche LotRWiki (1.0.5), il modulo foto di NSFWA (1.2.5) e la pulizia di PH
  (1.12.4), che senza restavano senza stile o a metà (giro `Vaglio`, Userscript-01, -02, -08).
- **La controprova è il confronto fra le due corse**: a documento vuoto, prima lo `<style>`
  era 0 e il banner alto 67 pixel, dopo lo `<style>` è 1 e il banner è a 0.

## ⚠️ Qwant: la barra 'Usa l'app' vive in DUE posti, ed è voluto

Il selettore che nasconde lo smart banner di Qwant (`div:has(> div > a[href*="utm_medium=smartbanner"])`)
è **sia** in `QwantRoccobot.user.js` (dentro `NASCONDI_PROMO`) **sia** come regola cosmetica
in `ABP/RoccobotFilters.txt`. È una duplicazione **dichiarata**, non una dimenticanza:

- lo **userscript** copre chi ha un gestore di userscript (desktop, e su Android l'app AdGuard,
  che li esegue: lo ha accertato l'utente il 2026-08-17);
- la **lista** copre chi ha solo un blocker senza userscript.

⚠️ Chi tocca uno dei due **aggiorni anche l'altro**, o divergeranno in silenzio: qui la fonte
unica non è possibile, perché i due meccanismi non si leggono a vicenda. Il criterio con cui
è stato scelto il selettore (l'URL invece delle classi, che in Qwant sono hashate; e il
livello del contenitore misurato risalendo il DOM) vive nel `Rules.md` del repo `Roccobot/ABP`,
per non scriverlo due volte.

⚠️⚠️ **E DALLA `2.18.0` I BERSAGLI SONO DUE PER OGNI VIA, PIÙ UN RAMO IN JS.** Il selettore
di prima dipende dalla **profondità**: vuole esattamente un livello fra il wrapper e il link.
Adesso accanto a lui c'è `div:has(> a[href*="utm_medium=smartbanner"])`, che prende il banner
stesso, e nello userscript c'è `nascondiSmartBanner()`, che **misura** quanto salire invece di
saperlo. Sono tre vie per una cosa sola, e ognuna copre quello che le altre non coprono.

- **Il conto che regge la seconda regola**: nascondendo l'uno o l'altro dei due bersagli, lo
  spazio residuo è **zero** in tutte e tre le pagine mobili (iniziale, web, immagini). Quindi
  nessuna delle due lascia la striscia vuota che il banner occupava (92 pixel sul banco a
  412 di larghezza, 67 sulla pagina viva).
- ⚠️ **Il ramo JS non è ridondanza del CSS**, e il criterio che li distingue è preciso: il CSS
  arriva senza sfarfallio ma vuole `:has()` con un combinatore iniziale; il ramo JS gira dal
  `MutationObserver`, quindi prende anche un banner rimesso in scena dopo, e la profondità la
  ricava salendo finché l'antenato contiene solo il testo del banner.
- **La controprova è in tre corse**: con tutto acceso il banner è a 0; togliendo la regola CSS
  resta 0 (lavora il ramo JS); togliendo anche la chiamata al ramo JS torna a **67**. Senza
  quella terza corsa le prime due non misurerebbero niente.
- ⚠️ **Il banco è Playwright con Chromium, in emulazione telefono, sulla pagina VERA**: la
  pagina salvata su disco serve a misurare la struttura, ma non dice se lo script parte, ed è
  proprio là che viveva il difetto della guardia di avvio, qui sopra.

⚠️⚠️ **E DALLA `2.19.0` LA DOPPIA MANUTENZIONE VALE ANCHE PER LA CARD DELL'INSERZIONISTA**
(sua segnalazione, 2026-09-21, con schermata: *su mobile hanno iniziato ad apparire queste
pubblicità*). È un riquadro che si apre sopra i risultati, con la firma del venditore, il
titolo, l'immagine e un tasto, e vive nei due posti di sempre: lo userscript e la lista.

- **L'appiglio sono i `data-testid` dei suoi pezzi**, che Qwant tiene stabili mentre le classi
  della card sono hashate: il criterio, i due selettori e la forma dichiarata dal componente
  vivono nel `Rules.md` del repo `Roccobot/ABP`, per non scriverli due volte.
- **La terza via è `nascondiAnnuncioInserzionista()`, e MISURA invece di sapere**: sale dal
  titolo finché l'antenato contiene soltanto il testo dei pezzi marcati, e si ferma appena ne
  aggiunge dell'altro. È il freno dello smart banner detto con un conto invece che con un
  confronto: un antenato che comprende anche un risultato contiene decine di caratteri in più,
  quindi non viene mai nascosto.
- **La controprova è in quattro corse**, su una pagina di prova che riproduce l'albero
  ricostruito dal componente: con tutto acceso le due forme della card valgono **0**; col solo
  CSS **0**; col solo ramo JS **0**; senza niente **213** pixel l'una. Le due vie bastano
  quindi ognuna da sola, ed è quello che le quattro corse servono a dire.
  - ⚠️ **La prova include una terza forma, con la card e un risultato nello STESSO
    contenitore**: là il risultato resta alto **86** pixel in tutte e quattro le corse, ed è la
    misura che dice che la salita non si porta via la lista.
- ⚠️⚠️ **MA L'ANNUNCIO VERO NON SI È VISTO, e va detto invece di darlo per provato**: dal
  container di una sessione Qwant risponde **403** a ogni ricerca (è il suo anti-bot) e la
  regione è Stati Uniti, quindi nessun annuncio arriva. La conferma la dà il telefono.
- **Quello che invece si è misurato sulla pagina viva vale**, ed è la non-regressione: lo
  script si inietta a documento vuoto **senza errori**, lo `<style>` entra, e la barra 'Usa
  l'app' resta a **0** contro i 67 pixel che occupa senza.

⚠️⚠️ **E DALLA `2.19.2` LA SALITA HA UN CONFINE, E LA NAVIGAZIONE UNA GUARDIA PER URL**
(sua segnalazione, 2026-10-09: *la ricerca resta sulla pagina di verifica, che verifica in
loop; poi si sblocca, ma la pagina resta bianca*; con lo script spento Qwant funziona).

- **La pagina bianca**: il conto del testo non bastava. Mentre i risultati non sono ancora
  arrivati, i loro contenitori sono **vuoti** e passano il conto, e un pezzo marcato dentro un
  altro veniva contato due volte, allargando il margine. Nascosto un contenitore dell'app, i
  risultati arrivati dopo restavano nascosti, perché il titolo marcato non si rivaluta. Adesso
  `#root`, `main`, `#main-content`, `containerWeb` e `sectionWeb`, e ciò che li contiene, non
  si nascondono mai, e ogni pezzo si conta una volta sola.
- **La verifica in loop**: Qwant scrive l'URL della ricerca con gli stessi valori in un altro
  ordine, e il modulo dei parametri fissi confrontava il testo dell'URL, non i valori: ogni
  ricerca diventava due richieste dei risultati a mezzo secondo l'una dall'altra, con la
  prima interrotta, anche a verifica DataDome in corso. Adesso si confrontano i valori, non si
  naviga mai con `ddChallengeContainer` in pagina, i parametri sconosciuti restano, e ogni URL
  di destinazione si forza al massimo una volta per sessione (`sessionStorage`, chiave
  `qr-fp:<url>`), al posto della guardia a tempo di 2 secondi.
- **La controprova è il banco Playwright con le pagine servite all'indirizzo vero** (tre casi,
  la versione vecchia contro la nuova): risultati arrivati dopo l'annuncio, invisibili prima e
  visibili dopo; ricerca con i valori giusti in un altro ordine, due documenti caricati prima e
  uno dopo; verifica in pagina, due documenti prima e uno dopo.
- ⚠️ **La verifica vera non si è vista dal container**: Qwant risponde **403** a ogni
  ricerca, con lo script e senza. La conferma la dà l'utente.

⚠️⚠️ **E DALLA `2.21.0` LA PRIMA RICERCA DALLA HOME CHIEDE I RISULTATI UNA VOLTA SOLA** (sua
richiesta, 2026-10-10: *falla, 2.21.0*). Prima Qwant apriva i risultati coi suoi parametri
(`locale=en_US`, `safesearch=1`) e il modulo dei parametri fissi ricaricava coi suoi, cioè due
richieste all'API per una ricerca. Adesso, dalla home, Invio, il tasto di ricerca e un suggerimento
vanno direttamente all'indirizzo completo (`dallaHome`, nel modulo 0).

- **Il banco misura le richieste a `api.qwant.com/v3/search/`, non le pagine**: il passaggio di Qwant
  ai risultati non ricarica la pagina, quindi contando i soli caricamenti vecchio e nuovo sembravano
  uguali. Con le richieste: 2 contro 1 in tutti e quattro i modi (Invio, tasto, clic su un
  suggerimento, frecce e Invio). La home di Qwant dal container risponde, la ricerca no (DataDome).
- ⚠️⚠️ **Invio non invia il modulo**: Qwant ascolta il tasto sul campo, e un gestore su `submit` non
  scatta mai (misurato). Si prende il `keydown` in fase di cattura sul modulo.
- ⚠️⚠️ **Qwant sceglie un suggerimento alla pressione del puntatore**, prima di `mousedown`: si
  prendono `pointerdown`, `mousedown` e `click`, e dopo la partenza gli eventi successivi si
  **bloccano**. Lasciato passare, il `click` arrivava a Qwant e la sua ricerca correva sopra la
  nostra (misurato: due pagine e due richieste).
- ⚠️ **La guardia della partenza è a tempo (due secondi), non un booleano**: Indietro può restituire
  la home dalla cache del browser, e un booleano rimasto acceso bloccherebbe ogni ricerca dopo.
- ⚠️ **I gestori vivono sul modulo e sulla lista dei suggerimenti, mai su `window` o `document`**:
  i listener globali sono quelli che nella `2.6` facevano scattare l'anti-bot (README, 'Come
  funziona'). La lista è fuori dal modulo, e si aggancia quando compare.
- **Se Qwant cambia gli agganci** (`form[data-testid="mainSearchBar"]`, `#search-suggestions`,
  `[role="option"]` con la parola in `aria-label`, `#submit-button`), resta il ricaricamento di
  prima: niente si rompe.

⚠️⚠️ **E DALLA `2.22.0` SUL TELEFONO LE IMMAGINI SONO UN CAROSELLO** (`Carosello`, sua richiesta
del 2026-11-02: un carosello orizzontale o verticale, con larghezza × altezza in un angolo, che si
sfoglia, e solo il tocco singolo apre il link diretto).

- **È un riquadro sopra la pagina, non la griglia di Qwant trasformata**: la griglia resta com'è
  sotto, e il carosello prende le voci da ciò che il modulo immagini già sa (la miniatura in pagina
  e il suo originale). Nessuna richiesta a Qwant, per la stessa ragione dei 403 qui sopra.
- **Il verso lo sceglie lui col tasto del carosello**, orizzontale di serie, ricordato nel
  `localStorage` di Qwant (`qr-carosello`): lui aveva chiesto se farne un'opzione, e un tasto sul
  telefono si usa, una costante nello script no.
- **I risultati successivi**: vicino alla fine la pagina sotto il carosello scorre fino in fondo,
  come farebbe il dito, e Qwant carica i nuovi, che entrano nel carosello dall'osservatore.
- **Le misure nell'angolo**: prima quelle dei dati del risultato (`width`, `height`), poi quelle
  vere dell'originale appena caricato. Un originale si carica solo vicino all'immagine a schermo,
  senza `Referer`; se il suo sito lo rifiuta, restano la miniatura e le misure dichiarate.
- ⚠️ **L'osservatore del modulo immagini partiva prima di `<html>`, e non partiva più**: a
  `document-start` `document.documentElement` può essere `null`, e osservare `null` va in errore,
  catturato in silenzio. La griglia era letta una volta sola, prima di esistere, e nessun link era
  riscritto (misurato nel banco il 2026-11-02, con lo script iniettato a `document-start`).
  Dalla 2.22.0 osservatore, letture e carosello partono dalla guardia `alDocumento`.
- **Il banco** è una pagina costruita a mano servita all'indirizzo vero di Qwant, che dal
  container risponde 403: dodici risultati con dati come quelli di Qwant, dodici in più quando la
  pagina arriva in fondo, originali dispari rifiutati. Misura conto, misure nell'angolo, immagine
  dentro la sua diapositiva, tocco singolo, cambio di verso, chiusura, ricarica; e sul desktop
  nessun carosello. La prova vera, sui dati veri di Qwant, la dà il telefono dell'utente.

## 📥 ENF Roccobot: il picker, e il sito che è stato tolto

**Com'è fatto** (dalla 1.2.0, con javguru rimossa nella 1.3.0). Il tasto apre un **picker** quando la pagina ha più di un
video: elenco nell'**ordine del documento**, anteprima, numero del post, autore, mirino che
porta al player, caselle di selezione e scaricamento **in fila**. Il numero del post entra nel
nome del file. Copre `enf-cmnf.cc`, `enfhub.com` e `xhamster.com`.

- ⚠️⚠️ **L'ordine del picker NON è quello di `fonti()`**, ed è la ragione per cui esiste una
  funzione a sé (`videoDellaPagina()`): in `fonti()` le sorgenti arrivano prima dalla spia di
  rete, cioè nell'ordine in cui il player le ha chieste, che su un thread non è l'ordine in cui
  si leggono. Le due convivono: `fonti()` risponde a 'che cosa si può scaricare',
  `videoDellaPagina()` a 'che cosa vedo, e dove'.
- ⚠️ **Il numero del post nel NOME del file non è un vezzo**: con dieci video dello stesso
  thread, `Titolo (7).ts` non dice più niente il giorno dopo, `Titolo [p3145].ts` si ritrova. È
  l'unico dato che lega il file alla pagina da cui viene.
- ⚠️ **Il markup dei forum non è uno**: XenForo marca il post con `data-content="post-N"`,
  altri con un id (`p3145`, `post-3145`) o con `data-post-id`. Si provano tutti in cascata, e se
  nessuno risponde la voce resta **senza numero**, che è meglio di un numero sbagliato.
- ⚠️⚠️ **La coda scarica UNO ALLA VOLTA, e non è pigrizia**: il motore ha uno stato solo
  (`inCorso`, la mano di GM per l'annullamento, il tasto come barra di avanzamento) e due
  scaricamenti insieme se lo calpesterebbero, col secondo che annulla la mano del primo. Gli
  errori si riassumono **una volta sola** alla fine: sette video andati male sarebbero sette
  finestre da chiudere.
- ⚠️⚠️ **javguru.fit: PROVATO E RIMOSSO nella 1.3.0. Non riproporlo senza un fatto nuovo.**
  Là il video non è nella pagina: c'è un iframe di `upload18` col suo jwplayer, e quel player
  **non chiede mai un indirizzo in chiaro**. La misura, che è il motivo per cui la questione è
  chiusa: la pagina dell'iframe dichiara `workerDomains: ["helvid.com"]` con una chiave di
  cifratura, carica un blob **WebAssembly** dove la risoluzione del flusso è compilata, e monta
  **due guardie anti-DevTools** (`disable-devtool` più un `player-devtool-guard`). Quindi la
  spia di rete non ha nulla da annotare, e farlo funzionare vorrebbe dire **aggirare quella
  protezione**, che è una cosa diversa dallo scaricare un file servito in chiaro: non si fa.
  - **Che cosa farebbe cambiare la risposta**: una scheda 'server' di javguru che usi un player
    normale (MP4 o HLS in chiaro). Quel caso il rilevamento generico lo copre **da sé**, senza
    codice nuovo: basterebbe rimettere il `@match`.
  - ⚠️ **Con javguru è caduto anche il ponte coi frame**, che era nato per lei: `@noframes` è
    tornato. Era codice che nessun sito coperto poteva più attivare, e in più faceva girare lo
    script dentro **ogni** iframe delle pagine coperte, comprese le pubblicità (dettagli in
    `docs/Removed.md` § '🎞️ javguru.fit e il ponte coi frame').
  - ⚠️ **Il tasto non ha uno stato 'not available'**, e non va rimesso: a un sito dove lo
    script non può fare nulla si risponde **non facendo comparire lo script**, non spiegando a
    schermo perché non c'è niente da prendere. Lo stato rispondeva alla domanda giusta ('il
    tasto non compare, è rotto?'), ma quella è la risposta migliore (dettagli in
    `docs/Removed.md` § '🚫 Lo stato `not available` del tasto').
- ⚠️⚠️ **Su xhamster si usano gli mp4 FIRMATI del CDN, NON i link di download del sito, e la
  1.3.0 aveva l'ordine rovesciato.** Correzione del 2026-08-17 su segnalazione dell'utente, che
  vedeva un `403` a schermo. La misura che decide: `movies/<id>/download/<q>` risponde **403 con
  una pagina HTML** in ogni combinazione provata (nudo, con Referer e `Sec-Fetch-Dest`, coi
  cookie di sessione, sia su `ita.` sia su `xhamster.com`), perché vuole la sessione di un
  utente **registrato**; l'mp4 del CDN invece risponde **302 verso `ahcdn.com` e poi 206
  `video/mp4`**, perfino senza nessuna intestazione.
  - ⚠️ **La firma legata all'IP non è un problema, ed era il mio argomento sbagliato**: il
    token contiene l'indirizzo di chi ha aperto la pagina, che è esattamente il browser dove lo
    script gira. Da un'altra macchina darebbe 403, ma quel caso non esiste.
  - **Lezione di metodo**: la 1.3.0 preferiva il link del sito per un motivo plausibile ('è la
    via che la pagina offre, quindi la più stabile'), scritto **senza provarlo**. Bastava una
    richiesta per sapere.
- ⚠️⚠️ **La risoluzione NON si chiede: si prende la più alta** (istruzione dell'utente,
  2026-08-17: *va scelta sempre e automaticamente la versione a risoluzione maggiore*). Il
  picker su xhamster compare in **un solo caso**, quello in cui è davvero una scelta: **stessa
  risoluzione, codec diversi** (H.264 contro AV1 o H.265), dove non esiste un migliore
  universale. Il codec si legge dal nome del file (`1080p.av1.mp4`) e finisce nell'etichetta e
  nel nome del file salvato.
  - ⚠️ **Quando l'estrattore del sito risponde, gli altri rilevatori si spengono.** Senza
    questo, la spia di rete aggiungeva la variante che il player stava riproducendo
    (`144p.av1.mp4.m3u8`, la più bassa) e il picker mostrava **due voci per un video solo**: è
    il difetto che l'utente ha visto in una schermata.
  - ⚠️ **`av1` è uscito dal filtro dello spazzatura**: alla stessa risoluzione è un'alternativa
    legittima, non rumore. Le varianti basse non arrivano più perché vale la regola qui sopra.
- ⚠️ **xhamster si forza in INGLESE, senza il sottodominio di lingua** (richiesta dell'utente,
  2026-08-17), e il salto si fa a `document-start`: più tardi si vedrebbe un lampo di pagina
  localizzata. ⚠️ Si usa `location.replace` e non `location.href`, o l'indirizzo `ita.` resta
  nella cronologia e il tasto Indietro ci ricade rimbalzando di nuovo qui. Esclusi `www` e `m`,
  che non sono lingue.
  - ⚠️⚠️ **UN SOLO TENTATIVO, con una guardia, perché la 1.4.0 finiva in CICLO INFINITO**
    (misurato dall'utente il 2026-08-18: *qualsiasi pagina si ricarica da sola e non si apre
    mai*). La causa non era il salto in sé: xhamster instrada per **geografia**, quindi da un
    indirizzo italiano rimanda a `ita.` la pagina che avevamo appena portato su `xhamster.com`,
    e i due si rincorrono. La marca del tentativo vive in `sessionStorage` con una finestra di
    30 secondi: se il sito ci riporta indietro si smette e si lavora sulla pagina localizzata,
    che funziona benissimo.
    - **`sessionStorage` è PER ORIGINE, e qui è un vantaggio**: la marca la scrive `ita.` e la
      rilegge `ita.` quando il sito ci riporta là, che è il momento in cui serve. Un cookie di
      dominio funzionerebbe, ma sopravvivrebbe alla scheda, e il giorno dopo il tentativo va
      rifatto.
    - **Provato e scartato**: il parametro `language=en` che compare nella pagina **non** è un
      interruttore del sito (è dentro l'URL di un banner pubblicitario), e il server non mette
      **nessun** cookie di lingua, verificato sulle intestazioni con `Accept-Language` sia
      italiano sia inglese. La lingua **è** il sottodominio: non c'è modo di fissarla senza
      cambiare indirizzo, quindi la guardia non è un ripiego, è l'unica difesa possibile.
    - ⚠️ **Trappola del banco**: il rimbalzo si simula lato **pagina**, non con un 302, perché
      una rotta di Playwright che risponde `302` non viene seguita e la prova finisce su un
      errore di rete, misurando il banco invece dello script.
- ⚠️ **A pagina ferma lo script non rilegge la pagina** (dalla 1.6.7, giro `Vaglio`,
  Userscript-13): le tre scansioni del testo serializzato (xhamster, enfhub, testo grezzo) leggono
  una sola serializzazione, tenuta finché non cambiano l'indirizzo o il numero di `<video>`,
  `<source>` e `<script>`, e l'intervallo di 1,5 s, a tasto in pagina, guarda solo l'indirizzo.
  Prima ogni giro serializzava tutto il documento, circa 84 ms con la CPU rallentata di quattro
  volte. La prova è `tests/enf-idle.cjs`, che conta le serializzazioni.
- ⚠️ **Non tutto ciò che finisce in `.mp4` è il video**: la scansione del testo grezzo pesca le
  **anteprime animate** delle miniature (`...t.mp4`, sei secondi senza audio) e i **modelli** con
  segnaposto al posto della qualità (`_TPL_.h264.mp4`), che come file non esistono. Misurato
  sulla pagina vera: senza il filtro il picker mostrava **tre voci per un video solo**, e la
  prima buona era la seconda. Quando un estrattore specifico del sito ha risposto, la scansione
  grezza si **salta**.
- **Come si provano queste cose senza il sito in mano**: banco Playwright che serve le pagine
  **vere salvate** ai loro **indirizzi reali** (`ctx.route`), perché lo script si riconosce dal
  `location.hostname` e da un file locale la prova misurerebbe il banco. Il player dentro
  l'iframe si simula con una paginetta che chiede un `.m3u8` dopo qualche decimo di secondo.
  ⚠️ Una rotta jolly che serve l'HTML a **qualunque** richiesta di quel dominio fa comparire un
  `Unexpected token '<'`: è il banco, non lo script, e si distingue caricando la pagina da sola.
  ⚠️ E un HLS **non passa da `GM_download`** ma da `GM_xmlhttpRequest`: un banco che guarda solo
  il primo dà per non trovato un video che è stato trovato.
- ⚠️⚠️ **Da Violentmonkey 2.45+, se è attiva `Use browser download API`, `GM_download` sull'MP4
  remoto non può mandare `Sec-Fetch-Dest: video`** (l'API `browser.downloads` non le espone). Il
  CDN risponde 403; il ripiego in memoria poi salvava col click su un `<a download>` *dopo* gli
  `await`, gesto che Chrome ignora: il tasto andava a **Done** e il file non partiva (segnalato
  sull'anteprima aperta, 2026-11-05). La **1.6.3** scaricava bene in memoria ma il salvataggio del
  blob falliva ancora allo stesso modo (progresso sì, file in Downloads no). Dalla **1.6.4** il
  dialogo di salvataggio (`showSaveFilePicker`) si apre *al click*, prima di ogni `await` di rete;
  dopo il fetch il blob si scrive su quel `FileSystemFileHandle` con `createWritable`, senza
  bisogno di gesto. Su Firefox, senza picker, resta il ripiego `<a download>` sul blob.
- ⚠️⚠️ **Dalla 1.6.6, dove la finestra 'Salva' non c'è, il salvataggio chiede un SECONDO TOCCO**
  (richiesta dell'utente del 2026-11-07, `Revisione-04`: *mi pare che il salvataggio funzioni solo
  da desktop*). Sul telefono `showSaveFilePicker` non esiste, quindi la 1.6.4 e la 1.6.5 ripiegavano
  sul clic su `<a download>` lanciato dallo script dopo lo scaricamento, cioè lo stesso clic senza
  gesto che sul desktop dava `Done` senza file. Ora, a file in memoria, il tasto diventa
  **`💾 Save`** e il clic parte dentro quel tocco (`attendiTocco`); vale per il telefono, Firefox e
  un Chromium desktop la cui finestra non si è aperta, e per lo ZIP delle foto. Tolta la via di
  `GM_download` (remota e sul blob), che finiva sullo stesso clic tardivo. ⚠️ Non misurato sul
  telefono vero: in Chromium senza finestra un clic tardivo scarica comunque, quindi la causa sul
  telefono è un'ipotesi coerente coi sintomi. ⚠️ Il video sta tutto in memoria prima del tocco:
  un file molto grande sul telefono resta da provare.
  - **La prova è `tests/enf-save.cjs`** (`node tests/enf-save.cjs` dalla radice, `Revisione-03`):
    lo script vero sulla pagina servita all'indirizzo di `enf-cmnf.cc`, coi `GM_*` simulati, in
    tre casi (telefono, desktop con e senza la finestra 'Salva'). Il blocco del browser è
    modellato: un clic su `<a download>` vale solo dentro il gestore di un evento vero, perché
    Chromium senza finestra non lo applica. Vista fallire sulla 1.6.5 (`Done` senza file in due
    casi su tre).

### 🖼️ Le foto in uno ZIP

Nato con la **1.5.0**: secondo tasto, **sopra** a quello dei video, che impacchetta in un solo archivio le immagini
a piena risoluzione del post. Nasce perché su un post di sole foto il tasto dei video non
compare e la pagina non offre niente: si salvava a mano, una per una.

- ⚠️⚠️ **La 'risoluzione piena' è una MISURA, non l'indirizzo che la pagina mostra**: WordPress
  tiene l'originale accanto alle sue copie ridotte, e la pagina spesso mostra una copia.
  Misurato il 2026-08-25 sul post campione: `girlfriend-nude-baseball20-min-774x1024.jpg` pesa
  **84701** byte, lo stesso file senza il suffisso `-WxH` ne pesa **196055**. Quindi si chiede
  prima il nome nudo, e **la richiesta stessa è la prova** che esiste: una HEAD di verifica
  raddoppierebbe le richieste per sapere quello che il download scopre comunque.
  - ⚠️ **Se il nome nudo non c'è si ripiega su quello che la pagina mostra**, e questo ordine
    di candidati (nudo, poi il più largo dello `srcset`, poi il `src` del tag) è ciò che evita
    il difetto peggiore: perdere un'immagine per essere stati ambiziosi.
- ⚠️ **Le immagini di `cdn.enf-cmnf.cc` NON hanno il vincolo dei video**: rispondono **200
  senza alcuna intestazione**, Range compreso (misurato il 2026-08-25). Il 403 che pretende
  `Referer` + `Sec-Fetch-Dest: video` riguarda i soli MP4, e chi legge quella nota non la
  estenda alle foto.
- ⚠️⚠️ **Lo ZIP se lo scrive lo script, con le voci STORED**, e non è artigianato per il
  gusto: JPEG e PNG sono già compressi, quindi il deflate vale qualche punto percentuale,
  mentre una libreria presa con `@require` da un CDN girerebbe su **ogni** pagina coperta dallo
  script. Stored significa un CRC32, tre intestazioni e un `Blob` che i pixel non li copia.
  ⚠️ È zip32: sopra i **4 GiB** il tasto lo dichiara invece di produrre un archivio che si
  rompe solo all'apertura, e il **bit 11** del flag (nomi UTF-8) c'è perché senza di lui un
  titolo accentato esce storto su Windows, che è il difetto che nessuno vede provando.
- ⚠️ **Niente picker per le foto, ed è una decisione**: un post di foto è **una** galleria
  raccontata in ordine, quindi 'tutte' è la risposta in ogni caso da cui la richiesta è nata.
  Il **conteggio è sull'etichetta** prima del clic (`🖼 10 images (ZIP)`), che è il modo di
  non far trovare sorprese senza chiedere niente.
- ⚠️ I file dentro l'archivio sono **numerati** (`01 - IMG_3266.jpg`): senza il numero una
  cartella ordinata per nome rimescola le foto secondo il nome con cui l'autore le ha
  caricate, e l'ordine del racconto si perde.
- ⚠️ **Solo `enf-cmnf.cc`**: enfhub e xhamster sono piattaforme video, dove ogni immagine a
  schermo è la miniatura di qualcos'altro, e il tasto prometterebbe una galleria inesistente.
  **Che cosa farebbe cambiare la risposta**: un post di foto su uno dei due, con le immagini
  nel corpo della pagina.
- ⚠️ **I due tasti sono in una colonna flex, non a coordinate fisse**: con due `position:
  fixed` il tasto delle immagini resterebbe sospeso a mezz'aria ogni volta che quello dei
  video è nascosto, cioè sempre, su un post di foto. Il picker dei video si ancora
  **misurando** l'altezza della colonna, invece del vecchio `64px`, che con due tasti gli
  cadeva sopra.
- ⚠️ **Il writer ha tre copie, in ENF, NSFWA e Fapopedia**, perché ogni script è un file solo:
  dal 2026-11-13 sono lo stesso codice (prima gli altri due scrivevano la data `1980-00-00` e
  copiavano i byte in un array unico), e `tests/zip-writer-copies.cjs` le tiene uguali. Chi
  corregge una copia corregge le tre.
- ⚠️ **`pulisci()` normalizza anche i caratteri vietati** (trattini lunghi, apici curvi,
  ellissi): il titolo dei post ne è pieno, e da lì finivano nel nome di **ogni** file salvato,
  video compresi. È l'applicazione della regola universale 'un carattere vietato ricevuto in
  input si normalizza', che qui aveva una falla in silenzio.

## 🧡 Reddit Roccobot: niente pannelli dell'app, il velo 18+ aperto col tasto di Reddit

Nato il 2026-11-29 (voce `Cortina`, richiesta dell'utente: *deve semplicemente lasciarmi la libertà
di non usare l'app*), per il web mobile di Reddit.

- ⚠️⚠️ **Il confine, sua scelta**: lo script toglie i pannelli che rimandano all'app e apre il velo
  18+ col tasto web di Reddit, e **non** va a prendere contenuti che Reddit non manda alla pagina, né
  finge una verifica con documento o selfie se Reddit un giorno la chiedesse.
  - **Dalla 1.1.0 il velo si apre da sé** (sua scelta del 2026-11-30: *l'ho già attivato nelle
    Impostazioni e Reddit sa benissimo che sono maggiorenne*): lo script preme in ogni velo 18+
    (`shreddit-blurred-container[reason="nsfw"]`) il tasto della sua ombra, 'Visualizza contenuti
    18+', lo stesso tocco del lettore. Il contenuto è già nella pagina (slot `revealed`). I veli
    `spoiler` restano. Nella 1.0.0 il tocco restava all'utente (sua prima scelta del 2026-11-29).
  - **I due pannelli dell'app**, misurati il 2026-11-29 e il 2026-11-30 (`xpromo` è il nome che
    Reddit dà alle sue promozioni dell'app):
    - `<xpromo-nsfw-blocking-container>` avvolge il velo del post e, dalla sua ombra, gli mette sopra
      'Contenuto per adulti ... usa l'app' con un link `slot="view-in-app-button"`: lo script rimette
      i suoi figli al loro posto, tranne quel link;
    - `<configured-xpromo-modal>` (tracciato come `page_fade_blocking`, motivo `nsfw_blocking_blur`)
      apre, scorrendo, un `<rpl-bottom-sheet>` con `configured-xpromo` nel `dialog-classname`, che
      sfoca tutta la pagina, ne blocca lo scorrimento e chiede di scaricare l'app (la schermata
      dell'utente del 2026-11-30, dove copriva anche il pulsante dello script): lo script toglie
      tutti e due, e la pagina torna a scorrere (misurato: da 0 a 500 px).
  - **Che cosa farebbe cambiare il lavoro**: se Reddit legasse il contenuto a una verifica vera
    (documento, selfie) e non lo mandasse più alla pagina, lo script non ha niente da aprire e non
    si cerca un'altra strada.
- **Il formato vero è quello che la pagina riproduce** (sua scelta, precisata il 2026-11-30): un
  post `gif` di `i.redd.it` si salva come l'MP4 che la pagina del post riproduce, la copia più larga
  fra la `src` del lettore e le sue `<source>` (`preview.redd.it/<id>.gif?width=1000&format=mp4&s=...`);
  la GIF caricata (`image/gif`) solo se la pagina non ha un MP4. RedGIFs e Imgur `.gifv` sono MP4.
  - **Perché**: fino alla 1.1.0 si salvava la GIF caricata, e l'utente ha segnalato sul suo post
    d'esempio una GIF da 37 MB al posto di un MP4 da 1,2 MB. Misurato quel giorno: MP4 H.264 da
    1.271.046 byte e GIF da 36.770.883, tutti e due 1000 x 1170 con gli stessi 80 fotogrammi in
    4 secondi, quindi l'MP4 non perde niente. Il lettore del feed riproduce copie più strette
    (`width=252`, `563`, `640`), per questo si prende la più larga e il pulsante vive sulla pagina
    del post.
- **I video di Reddit si salvano col file pronto più alto di `packaged-media-json`** del lettore
  (`packaged-media.redd.it/.../m2-res_<altezza>p.mp4`), che contiene già l'audio (misurato con
  `ffprobe` sul 1280p: H.264 più AAC). Senza quel file, la traccia video più alta della
  `DASHPlaylist.mpd`, **senza audio** e con l'etichetta `video (no sound)`: unire le due tracce è
  escluso per scelta dell'utente (*togli la parte più onerosa*).
- **RedGIFs**: l'API pubblica dà un permesso temporaneo (`/v2/auth/temporary`) legato all'indirizzo
  e al browser che lo chiedono, poi `/v2/gifs/<id>` dà l'MP4. Il nome del file su
  `media.redgifs.com` ha le maiuscole (`NuttyDapperWoodstorks.mp4`, in minuscolo risponde 403), e
  Reddit lo dà solo in minuscolo, quindi serve l'API. ⚠️ **Dal container la via non si prova**: il
  proxy cambia indirizzo fra le due chiamate e la seconda risponde 401; la conferma è del telefono.
- **Il pulsante** vive solo sulla pagina di un post con una GIF o un video, segue la navigazione di
  Reddit senza ricaricamento e salva al secondo tocco (§ '📱 Sul telefono').
  - **Dalla 1.1.0 si sposta sopra quello che il sito fissa in fondo allo schermo** (una barra, un
    pannello): guarda che cosa c'è sotto la sua riga e, se è uno strato `fixed` o `sticky` attaccato
    al fondo e più basso di metà schermo, sale 8 px sopra di lui; via lo strato, torna a 16 px. Uno
    strato a tutto schermo resta escluso, o il pulsante uscirebbe dallo schermo. È diverso dal
    margine per la barra degli indirizzi, che resta escluso (`Pillola-01`).
- ⚠️ **Trappole del banco**: dal container il client HTTP di Playwright (`ctx.request`) non passa
  dal proxy e riceve `403 Blocked by egress policy` da `i.redd.it`, mentre `curl` passa; le pagine
  di Reddit, aperte nel browser automatico, superano la verifica anti-bot, che a `curl` risponde
  con una pagina di attesa. `tests/reddit.cjs` serve pagine fatte come quelle vere, con
  `charset=utf-8`: senza, il trattino del titolo arriva storpiato e la prova del nome fallisce.

## 🔬 La sonda dello scorrimento (`ScrollProbe.html`)

Pagina di diagnostica di questa cartella, pubblicata come le altre
(<https://roccobot.github.io/userscripts/ScrollProbe.html>) e apribile anche da disco:
misura come un dispositivo di puntamento manda gli eventi di scorrimento e dichiara come
'Decent Image Viewer' li interpreta. Nata il 2026-07-31 per un difetto del Magic Mouse 2 che
senza misure non era diagnosticabile: quali numeri manda un dispositivo lo sa **solo chi ce
l'ha in mano**.

- ⚠️⚠️ **RIPETE la logica di decisione dello userscript, quindi ha una fonte di verità
  duplicata per necessità**: se non copiasse quel codice non potrebbe dire che cosa fa il
  visualizzatore, che è tutto il suo scopo. Il presidio è che la pagina **dichiara in testa
  al suo codice la `@version` a cui è allineata**: chi tocca il blocco 'ROTELLA NUDA' di
  `DIVRoccobot.user.js` aggiorna anche lei e quel numero. Non aggiornarla è peggio che non
  averla, perché una sonda che mente si crede.
- **Dalla 3.2.6 lo script tratta l'evento solo orizzontale come la sonda** (scelta `Rotella-01`
  dell'utente, 2026-11-13): un evento con `deltaY` a zero esce prima di `decideGesture`, quindi non
  rinnova il gesto e non insegna 'dito'. Prima lo script lo faceva entrare nella macchina a stati,
  e la sonda no: i due potevano leggere in modo diverso gli eventi dei 400-800 ms seguenti. Firme e
  soglie non sono cambiate; la prova è il caso 3 di `tests/div.cjs`.
- ⚠️ **La UI è in ITALIANO ma il NOME DEL FILE è in inglese**, per istruzione esplicita
  dell'utente (2026-07-31): 'UI in italiano, ma nomi file di default in inglese'. La UI in
  italiano è una **deroga dichiarata** a `Roccobot.md` § '🏗️ Sviluppo software' (progetti
  semplici: solo inglese), che vale per questo file e non si estende agli userscript, la cui
  UI resta in inglese; il nome in inglese è invece la regola generale, registrata là.
  - ⚠️ Il file è nato `SondaRotella.html` e ha vissuto poche ore con quel nome: **l'URL
    vecchio ora dà 404**, e se un giorno ricompare in un appunto o in un segnalibro, quello
    è il motivo.
- ⚠️ **Non è uno userscript**, quindi non ha `@version` propria né bump SemVer: il numero
  che mostra in testa è quello **dello script che rispecchia**, e si muove con lui.
