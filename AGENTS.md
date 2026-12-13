# AGENTS.md: le regole di `Roccobot/userscripts`

> **Cos'è questo file.** Quello che ogni agente legge all'avvio in questo repo: Codex lo legge
> da sé, Claude Code lo importa da `CLAUDE.md`. Contiene due blocchi: il
> **nucleo universale**, copiato da `rules/Core.md` di `Roccobot/tools` e da modificare solo là,
> e il **nucleo del repo**, cioè le sue regole in una riga col rimando a `Rules.md`, che ne dà il
> testo completo e il perché.
> ⚠️ **`Rules.md` non si carica da sé, su nessuna piattaforma** (dal 2026-10-10): si legge per
> intero prima di lavorare su una cosa di cui parla, e le righe qui sotto dicono in quale sezione.

<!-- core:begin (generated from rules/Core.md: edit there, never here) -->

# Core.md: cartello d'avvio e salvagente universale

> **Versione**: 3.44
>
> **Cos'è questo file.** L'ingresso snello che ogni agente riceve in `AGENTS.md` tramite
> `core-sync`: indirizza alla fonte unica delle regole in **One AI Memory (OAM)** e conserva solo
> il salvagente non derogabile nel caso raro in cui OAM sia irraggiungibile. Si modifica **qui**
> (`Roccobot/tools/rules/Core.md`), mai negli `AGENTS.md` dei repo, e la sua copia in OAM
> (`regole-condivise/nucleo.md`) si allinea nello stesso giro.

## 📜 Niente cronistoria nei file di regole

- **I file di regole e la documentazione operativa dei progetti dicono come stanno le cose adesso
  e perché, in poche righe.** Niente date di rilascio, storia delle versioni, formule come `fino
  al` o `dalla`, racconto di chi ha chiesto che cosa e quando, sigle di scelte, bug superati, e
  niente versioni di siti, app o script.
- **Un dato che cambia non si scrive: si dice dove si legge** (lo script, la configurazione, il
  manifest). Un valore normativo vive una volta sola, nella fonte che lo stabilisce; i documenti a
  uso interno riportano solo i numeri che servono alla loro funzione.
- **La storia vive in git, in `rules/Changelog.md` e in `docs/Removed.md`**; le copie storiche in
  `archive/` di `tools` si consultano quando servono e restano fuori dalle letture di avvio.

## 🧭 Avvio obbligatorio (One AI Memory)

- L'utente è **Rocco Casadei, a.k.a. Roccobot**: graphic designer e fotografo, con nozioni di
  sviluppo ma non programmatore. In chat gli si dà del **tu**.
- **Fonte unica delle regole**: One AI Memory (`https://one-ai-memory.roccobot-b90.workers.dev/mcp`).
  Prima di toccare un repo chiama `memory_context` con `project` uguale al nome del repository,
  leggi la scheda `progetti/<repo>.md` e apri con `memory_read` le note integrali pertinenti
  ([Mappa delle regole](https://one-ai-memory.roccobot-b90.workers.dev/memory/regole-condivise/dove-trovare-le-regole.md),
  guida piattaforme in `avvio-dei-progetti/piattaforme.md`, regole integrali in
  `regole-condivise/universali.md`).
- **Le regole si modificano solo in OAM**: una regola nuova o cambiata va nella sua nota, con
  `memory_edit` e la `version` letta. Fanno eccezione questo nucleo e gli script e le
  configurazioni dei repo. Nei repo dei progetti `Rules.md` è un rimando con i titoli delle
  sezioni; `Rules.md` dell'hub e di `tools` e `rules/Roccobot.md` sono copie generate ogni giorno
  dall'Action `oam-copies` di `tools` e non si toccano: per avere subito una regola in una copia
  si lancia l'Action a mano.
- **Ripiego senza OAM**: se la connessione MCP non è disponibile, usa le copie generate (anche
  via `rules-proxy`) e i file del repo, e segnalalo. Il brief trans-repo vive in
  `Roccobot/tools/.memo/LATEST.md`; un progetto con una nota in `consegne/` di OAM tiene lì la sua
  consegna.
- **Skill**: in `.agents/skills/` (con `.claude/skills` come collegamento); quelle di casa nascono
  in `tools`, quelle di terzi vivono nell'hub.

## ⚖️ Priorità

1. Le istruzioni esplicite dell'utente nella sessione corrente.
2. Le regole del repo in cui si lavora (scheda e note in OAM, più il nucleo del repo sotto).
3. Le regole universali (`regole-condivise/universali.md`).

Un file più specifico vince **dove parla**, e il suo silenzio non è una deroga.

## 🔒 Salvagente non derogabile (vale sempre, anche senza OAM)

- **Segreti solo lato server**: mai password, token o PAT nel sorgente, nel client, nel
  `localStorage`, in base64, nelle note OAM o in chat. `RULES_PASSWORD` e `ONE_AI_MEMORY_TOKEN`
  si leggono a runtime e non si stampano mai.
- **Mai `innerHTML`**: il testo nel DOM si scrive con `textContent` o componendo nodi.
- **Asset dell'utente intoccabili**: ciò che Rocco mette in `res/` e il suo logo personale non si
  toccano; icone e immagini restano originali.
- **Allineamento al remoto prima di toccare un file**: `git -C <repo> fetch origin <principale>`,
  poi a sé `git -C <repo> rev-list --left-right --count origin/<principale>...HEAD`; col primo
  numero sopra zero ci si allinea. Si lavora sul ramo principale (`main`, o `master` nell'hub),
  senza force-push né operazioni distruttive a albero sporco.
- **Conferma esplicita per l'alto impatto**: infrastruttura, segreti, admin, breaking change,
  modifiche strutturali e main release.
- **Fonti alla lettera**: ciò che non è attestato non si scrive, e un'affermazione non è una
  verifica.

## 🗣️ Lingua, caratteri e controlli prima della scrittura

- **Tutto ciò che l'utente legge è in italiano** (chat, descrizioni degli strumenti, domande,
  artefatti, commit e PR), registro preciso e non formale, senza calchi dall'inglese né formule
  colloquiali. Critica prima dell'accordo, fonti citate, niente spoiler.
- **Caratteri vietati**: niente em-dash né en-dash (usa due punti, virgola, parentesi, punto o
  trattino breve `-`), solo apice dritto `'`, niente caporali salvo deroghe registrate, tre punti
  `...`, accenti veri anche maiuscoli (`È`), numeri all'italiana e fuso di Roma.
- **Controlli solo prima della scrittura (mai sulle risposte in chat)**:
  - **Claude Code**: automatico a monte tramite `PreToolUse` (`hooks.py`), incluse le scritture
    MCP di OAM (`memory_write`, `memory_edit`, `memory_append`).
  - **Antigravity e Codex**: routine pre-scrittura con `refcheck.py` (`.memo/scripts/` dell'hub)
    su regole, `--diff`, `--text` e `--oam ai-memory`, più `.githooks/` attivi.
  - **Agenti senza script**: applicano il nucleo anti-errore di questa sezione prima di scrivere.
- **Autonomia e cancello**: **Claude Code** e **Antigravity** hanno la stessa autonomia operativa
  (conferma solo su richieste ambigue, esito incerto, modifiche strutturali/estetiche non ordinate
  e main release); gli altri agenti chiedono prima di modificare. Ogni commit include `Agent: <nome>`
  e il lavoro su più passi si registra prima nel brief o nella consegna OAM.

<!-- core:end -->

## 🧭 Il nucleo di `userscripts`

- **Che cosa c'è qui**: gli userscript per Violentmonkey (`*.user.js`), la pagina d'installazione
  (`index.html`), la pagina delle opzioni di 'Decent Image Viewer' (`DIVOptions.html`) e la sonda
  `ScrollProbe.html`. Il repo è servito da Pages a `https://roccobot.github.io/userscripts/`, e
  ogni script si installa e si aggiorna dal suo URL, scritto in `@updateURL` e `@downloadURL`
  (`Rules.md` § '🧩 Userscript (`/userscripts`)').
- **Pagina d'installazione bilingue**: `index.html` apre nella lingua del browser e nel tema di
  sistema; nel piede, prima del marchio, due pillole cambiano lingua e tema (`L` / `T`) solo per
  la visita, senza memorizzare niente. Eccezione dichiarata alla vecchia 'solo inglese'; gli
  script `hidden` li mostra/nasconde il `•` centrato sotto il piede, non il marchio (`Rules.md`).
- **Ramo principale `main`**; il go-live segue il nucleo universale.
- **Versione SemVer**, con la fonte unica nel `@version` dell'intestazione di ogni script:
  `patch` per i fix e i commenti, `minor` per le funzioni nuove, `major` per un cambio che
  azzera le preferenze salvate (la 3.0.0 di DIV, che ha rinominato le chiavi). Senza
  bump Violentmonkey non scarica l'aggiornamento.
- **Verifica di pubblicazione**: un `curl` sul file pubblicato, confrontando il suo `@version`
  con quello atteso. Dopo **ogni** go-live, anche di una patch, si ridà il link di
  installazione (`https://roccobot.github.io/userscripts/NOME.user.js`).
- **Uno userscript nuovo**: prima di creare il file si chiedono all'utente il **nome del file**
  e il **titolo** (`@name`); negli aggiornamenti restano quelli che ci sono.
- **Intestazione**: icona `Roccobot.png` di questo repo per ogni script, salvo richiesta
  diversa; `@author` sempre `Rocco Casadei, a.k.a. Roccobot`; `@description` in inglese, al
  massimo circa 300 parole, e il dettaglio tecnico va nel `README.md`, mai un changelog nel
  metadato.
- **UI in inglese** per tutti gli script, compresi i messaggi degli oggetti `Error` che
  finiscono in un `alert`, il nome del file salvato e il separatore decimale (il punto). Le
  eccezioni dichiarate sono due: DIV è bilingue, `ScrollProbe.html` è in italiano. Il `README.md`
  resta in italiano e cita le etichette: si allinea nella stessa release.
- **DIV bilingue**: ogni stringa visibile vive nella tabella `TEXTS` e in **tutte e due** le
  lingue, perché `T()` ripiega sull'inglese in silenzio; fuori tabella c'è solo `MENU_ENTRY`,
  in inglese fisso per scelta dell'utente. Il punto finale segue il ruolo della stringa
  (`Rules.md`, la sezione 🌍 su 'Decent Image Viewer' bilingue).
- **Nomi in inglese, testi in italiano**: in DIV variabili, chiavi dell'archivio, valori salvati
  e classi CSS sono inglesi. Una rinomina si fa con un tokenizzatore che tocca solo il codice:
  una sostituzione cieca ha già riscritto la prosa dei commenti.
- **Una preferenza, un posto**: una scorciatoia e il pannello che cambiano la stessa cosa
  scrivono la **stessa chiave**, e lo stato della guardia sui valori delicati si ricava dal
  valore, mai salvato a parte. `DIVOptions.html` è un guscio: il pannello lo disegna lo script,
  la voce di menu si registra prima della guardia sul content-type, e la versione mostrata si
  legge da `GM_info` (`Rules.md` § '⚙️ La pagina delle opzioni (`DIVOptions.html`)').
- **A `document-start` `document.documentElement` può essere `null`**: i moduli che toccano il
  DOM partono dalla guardia `alDocumento(fn)`, mai da un try/catch. Il difetto si vede su un
  solo apparecchio, perché l'avvio lo decide il gestore (`Rules.md` § '⚠️⚠️ Uno userscript a
  `document-start` deve reggere l'assenza di `<html>`').
- **Qwant ha una doppia manutenzione con la lista AdBlock** (`RoccobotFilters.txt` del repo
  `Roccobot/ABP`): lo smart banner e la card dell'inserzionista sono nascosti in tutti e due i
  posti, e chi tocca uno aggiorna l'altro (`Rules.md`, la sezione ⚠️ su Qwant e la barra 'Usa
  l'app').
- **ENF Roccobot**: javguru è stato provato e rimosso nella 1.3.0, perché farlo funzionare vuol
  dire aggirare una protezione, e non si ripropone senza un fatto nuovo; su xhamster si usano
  gli mp4 firmati del CDN, si prende sempre la risoluzione più alta, e il salto all'inglese fa
  **un solo tentativo** con la guardia in `sessionStorage` (la 1.4.0 finiva in un ciclo
  infinito); la coda scarica un video alla volta (`Rules.md` § '📥 ENF Roccobot: il picker, e
  il sito che è stato tolto').
- **Reddit Roccobot toglie i pannelli che rimandano all'app e apre il velo 18+ col tasto web di
  Reddit**, mai prendendo contenuti che Reddit non manda alla pagina né fingendo una verifica con
  documento; i video si salvano dal file pronto con l'audio, o senza audio, mai unendo le tracce
  (`Rules.md` § '🧡 Reddit Roccobot').
- **`ScrollProbe.html` ripete la logica della rotella di DIV**: chi tocca il blocco 'ROTELLA
  NUDA' di `DIVRoccobot.user.js` aggiorna anche la sonda e la `@version` che dichiara in testa
  (`Rules.md` § '🔬 La sonda dello scorrimento (`ScrollProbe.html`)').
- **Ogni lavoro considera la controparte mobile**, perché ora i browser per smartphone eseguono gli
  userscript: le pagine mobili del sito, i gesti del tocco, i testi più corti, lo schermo stretto
  (`Rules.md` § '📱 Sul telefono: `pointer: coarse`, pillole a sinistra, bersagli da 44 px').
- **Sul telefono** (Violentmonkey su Android): la versione mobile la decide `pointer: coarse`, le
  pillole di scaricamento vanno in basso a sinistra, ogni comando toccabile misura almeno 44 px
  (`Rules.md` § '📱 Sul telefono: `pointer: coarse`, pillole a sinistra, bersagli da 44 px').
- **Un file scaricato dallo script si salva dentro un tocco dell'utente, mai dopo un `await`**: a
  file pronto il tasto diventa `💾 Save` e il clic su `<a download>` parte in quel tocco, o la
  finestra 'Salva' si apre al primo clic; la prova lo modella con `window.event.isTrusted`
  (`Rules.md` § '📱 Sul telefono: `pointer: coarse`, pillole a sinistra, bersagli da 44 px').
- **Le trappole del banco Playwright**: `addInitScript` parte prima che ci sia `<head>`, un archivio
  simulato va appoggiato a `localStorage`, le pagine vere si servono ai loro indirizzi reali
  (`ctx.route`), e un HLS passa da `GM_xmlhttpRequest`, non da `GM_download`.
- **Da concordare prima**: uno userscript nuovo (nome e titolo), e ogni modifica che fa perdere
  a chi aggiorna le preferenze salvate.
