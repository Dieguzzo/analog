# Analog™, contesto per Claude Code

Analog™ è il progetto di Diego Palazzo (Design della comunicazione, Politecnico di Milano) per il compito preliminare di Aalto, Visual Communication Design. È un launcher Android speculativo in pixel art che "rivende l'attrito". Slogan "Analog™, friction sold by the candela". Domanda guida "How much does it cost to feel something?".

Leggi sempre `docs/LINEE_GUIDA.md` prima di toccare grafica, interazione o testi. Il documento vivo è su Claude ("Analog™, linee guida"), qui c'è la copia.

## Come lavorare con Diego

- Rispondi sempre in italiano, con un tono umano e diretto, parole brevi, un passo alla volta.
- Nei messaggi per lui niente due punti per introdurre frasi o elenchi e niente punti esclamativi.
- Se una richiesta va contro le linee guida, diglielo prima e chiedi il permesso. Se conferma, aggiorna prima `docs/LINEE_GUIDA.md` (e chiedigli di aggiornare il documento su Claude), poi il codice.
- A ogni scelta di Diego dai un parere sincero e critico, e chiedi le ragioni se non ti convince.
- Per le scelte visive grosse fai prima delle prove in PNG renderizzate dal prototipo vero, poi lui sceglie.
- Prima di ogni consegna controlla il risultato guardando le schermate, non solo il codice.
- Aggiungi di tua iniziativa note di UX quando ti vengono in mente. Dì sempre quale skill stai usando.
- Chiedi i permessi che servono a velocizzare il lavoro.
- Non fare modifiche distruttive ai suoi file di design, fai copie.
- La nota Obsidian `Carriera/Analog - da implementare.md` è il registro del lavoro. Leggila all'inizio, spunta quello che è fatto, metti in ordine quello che Diego scrive a muzzo in "Appunti al volo", compatta quando serve.
- Dopo ogni cambiamento aggiungi una riga alla nota Obsidian `Carriera/Launcher dell'attrito - progetto Aalto.md` nel vault `ArchivioObs` (in Documenti). Se cambiano piano o scadenze, aggiorna anche `Piano carriera e scadenze.md`.

## Blocco delle funzioni (deciso da Diego il 29 dicembre)

Fino al 12 gennaio 2027 niente funzioni nuove. Analog serve per il video e per il PDF di Aalto, che vanno chiusi il 30 dicembre. Il tempo che resta è per il portfolio.

- Si correggono solo errori che si vedono nel video o nel percorso porta, stanza, candela, CD, clessidra, buio.
- Se Diego chiede una funzione nuova, ricordagli il blocco e chiedigli se vuole davvero toglierlo.
- Eccezione decisa da Diego il 30 dicembre, i CD che si muovono e sbattono nel tiretto (`src/part39.js`). Solo quella.
- I punti 1 e 4 di "Cosa resta da fare" sono sospesi fino al 12 gennaio. Play Protect (punto 9) no, Diego lo vuole risolto subito.

## Scadenze

- 30 dicembre 2026, piano di Diego per registrare il video del prototipo (un paio di minuti) e impaginare il PDF (4-8 pagine).
- 5 gennaio 2027 ore 22:59, chiusura del modulo Aalto. I PDF si caricano fino al 12 gennaio.

## Struttura

- `src/` contiene i pezzi del prototipo (`head.html`, `part1.js` … `part41.js`, `font7.js`, `propic.js`). `src/build.sh` li unisce in un solo HTML.
- `prototipo/index.html` è il prototipo costruito (GitHub Pages lo serve su /prototipo/). L'app Android carica lo stesso file.
- `android/` contiene il launcher Java: `MainActivity` (WebView + ponte `AnalogAndroid`), `NotifService` (notifiche come lettere, chiamate alla porta), `Music` (album veri dal telefono), `Hourglass` (timer della clessidra).
- `.github/workflows/nightly.yml` crea la Nightly a ogni push su main che tocca prototipo/, android/ o .github/. `release.yml` crea la stabile dai tag vX.Y.Z.
- `tests/test_flusso.py` percorre tutte le viste e i rituali. `tests/giro_schermate.py` fa le schermate su cinque misure.
- `docs/REFACTOR.md` è il piano per uniformare il codice.

## Comandi

```bash
(cd src && bash build.sh) && cp src/analog.html prototipo/index.html   # costruisce il prototipo
python tests/test_flusso.py                                     # deve stampare "errors []" e nessun FAIL
python tests/giro_schermate.py                                  # schermate in tests/shots/
```

I test usano Playwright (`pip install playwright` e `playwright install chromium`). Su Windows esegui gli script bash da Git Bash.

## Provare sul telefono

1. **Il giro di sempre.** Push su main, la Nightly si costruisce in circa 4 minuti, poi sul telefono si aggiorna dalle Impostazioni di Analog (Cerca aggiornamenti).
2. **Più veloce, senza cavo.** Sul telefono Opzioni sviluppatore, Debug wireless, Associa con codice. Sul PC `adb pair IP:PORTA CODICE`, poi `adb connect IP:PORTA`. Da lì si installa con `adb install -r app.apk`, si fanno schermate con `adb exec-out screencap -p > shot.png` e si leggono gli errori con `adb logcat`. Con `scrcpy` vedi e usi lo schermo del telefono dal PC.
3. **Firma.** Un APK installato sopra la Nightly deve avere la stessa firma. La chiave sta solo nei Secrets di GitHub e nel file privato di Diego `analog_chiave_firma.txt`. Non va mai nel repository.

## Regole fisse

- Niente canzoni o copertine vere nel repository pubblico.
- La chiave di firma non si committa mai.
- Esiste una sola versione dell'app, uguale per tutti.
- Ogni push passa prima da `tests/test_flusso.py`.
- Aggiorna `CHANGELOG.md` (Keep a Changelog, in inglese).

## Cosa resta da fare

1. Uniformare il codice seguendo `docs/REFACTOR.md`, senza cambiare niente di visibile (confronto delle schermate prima e dopo).
2. Rifinire quello che va nel PDF e nel video: entrata dalla porta, stanza, candela, CD (la parte più forte), sveglia, clessidra.
3. Fatto. Luce del PC, bacheca in stile fotocopia e passaggio alle app vere (30 dicembre).
4. Lo spacciatore lo illustra Diego, poi si anima.
5. Fatto. Testi Android in due lingue (`Lang.java`).
6. Il negozio vende solo più attrito, mai meno, e solo cose che funzionano davvero. Niente "Mamma" finché non esiste.
7. Da provare sul telefono: mano sulla sveglia, soffio sui CD, mezzo giro della clessidra, squittio (`src/part36.js` e `src/part24.js`), copertina grande degli album veri (`Music.cover`). In locale si simulano nei test (`sensori`).
8. Fatto. Finestra dell'album (`src/part37.js`), scelta la B.
    Il floppy si legge solo a computer acceso (`FL.ins.st` va da `come` a `wait`, `push`, `off` se il PC è spento, `read`).
    Scelti il 30 dicembre: CD che restano in disordine e sfoglio che parte da solo (`src/part39.js`), finestra di aggiornamento col marchio accanto al testo (`src/part40.js`), candela nella barra col fumetto (`src/part41.js`), un solo postit storto sull'angolo (`NOTES` in `src/part35.js`).
    Il disegno del marchio (la fiamma piegata, scelta da Diego il 31 dicembre, `flameMark`, `ic_flame.xml`) si cambia solo se lo chiede Diego, altrimenti si lavora su grandezza, centro e aria. Da provare sul telefono icona nuova e icona della notifica (`ic_stat.xml`).
9. Play Protect. Una sola versione dell'app, mai due (deciso da Diego il 30 dicembre). Diego si registra come sviluppatore, poi si fa ricorso a Play Protect.
10. Diario d'uso. Le reazioni di chi prova Analog vanno nella nota Obsidian `Carriera/Analog - diario d'uso.md`. È materiale per il PDF.
