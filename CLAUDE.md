# Analog™, contesto per Claude Code

Analog™ è il progetto di Diego Palazzo (Design della comunicazione, Politecnico di Milano) per il compito preliminare di Aalto, Visual Communication Design. È un launcher Android speculativo in pixel art che "rivende l'attrito". Slogan "Analog™, friction sold by the candela". Domanda guida "How much does it cost to feel something?".

Leggi sempre `docs/LINEE_GUIDA.md` prima di toccare grafica, interazione o testi. Il documento vivo è su Claude ("Analog™, linee guida"), qui c'è la copia.

## Come lavorare con Diego

- Rispondi sempre in italiano, con un tono umano e diretto, parole brevi, un passo alla volta.
- Nei messaggi per lui niente due punti per introdurre frasi o elenchi e niente punti esclamativi.
- Se una richiesta va contro le linee guida, diglielo prima e chiedi il permesso. Se conferma, aggiorna prima `docs/LINEE_GUIDA.md` (e chiedigli di aggiornare il documento su Claude), poi il codice.
- Per le scelte visive grosse fai prima delle prove in PNG renderizzate dal prototipo vero, poi lui sceglie.
- Prima di ogni consegna controlla il risultato guardando le schermate, non solo il codice.
- Aggiungi di tua iniziativa note di UX quando ti vengono in mente. Dì sempre quale skill stai usando.
- Chiedi i permessi che servono a velocizzare il lavoro.
- Non fare modifiche distruttive ai suoi file di design, fai copie.
- Dopo ogni cambiamento aggiungi una riga alla nota Obsidian `Carriera/Launcher dell'attrito - progetto Aalto.md` nel vault `ArchivioObs` (in Documenti). Se cambiano piano o scadenze, aggiorna anche `Piano carriera e scadenze.md`.

## Blocco delle funzioni (deciso da Diego il 29 dicembre)

Fino al 12 gennaio 2027 niente funzioni nuove. Analog serve per il video e per il PDF di Aalto, che vanno chiusi il 30 dicembre. Il tempo che resta è per il portfolio.

- Si correggono solo errori che si vedono nel video o nel percorso porta, stanza, candela, CD, clessidra, buio.
- Se Diego chiede una funzione nuova, ricordagli il blocco e chiedigli se vuole davvero toglierlo.
- I punti 1, 3, 4, 6, 7, 8 e 9 di "Cosa resta da fare" sono sospesi fino al 12 gennaio.

## Scadenze

- 30 dicembre 2026, piano di Diego per registrare il video del prototipo (un paio di minuti) e impaginare il PDF (4-8 pagine).
- 5 gennaio 2027 ore 22:59, chiusura del modulo Aalto. I PDF si caricano fino al 12 gennaio.

## Struttura

- `src/` contiene i pezzi del prototipo (`head.html`, `part1.js` … `part33.js`, `font7.js`, `propic.js`). `src/build.sh` li unisce in un solo HTML.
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
- Ogni push passa prima da `tests/test_flusso.py`.
- Aggiorna `CHANGELOG.md` (Keep a Changelog, in inglese).

## Cosa resta da fare

1. Uniformare il codice seguendo `docs/REFACTOR.md`, senza cambiare niente di visibile (confronto delle schermate prima e dopo).
2. Rifinire quello che va nel PDF e nel video: entrata dalla porta, stanza, candela, CD (la parte più forte), sveglia, clessidra.
3. Desktop del PC: per ora resta la finestra Risorse aperta. Le aperture delle finestre avranno l'animazione a rettangoli.
4. Lo spacciatore lo illustra Diego, poi si anima.
5. Tradurre i due testi rimasti in italiano nel codice Android (notifica della clessidra, finestra "Masterizza").
6. Il negozio vende solo più attrito, mai meno (decisione del 29 dicembre, è l'intento originale). Le offerte che tolgono attrito vanno tolte o ripensate, per esempio "Avvio rapido", "Niente polvere", "Ricarica senza cavo" e "Tutto incluso, zero attrito". Proporre a Diego le nuove offerte in PNG prima di cambiarle.
7. Sveglia, si spegne coprendo il sensore di prossimità, come una sveglia vera.
8. Polvere dei CD, oltre al dito torna il soffio nel microfono. Deve essere affidabile sul telefono, con il permesso chiesto bene e la polvere che vola via mentre soffi.
9. Suono dello strofinio, un dito sul vetro o sulla plastica liscia, uno squittio breve che cambia con la velocità. Non il fruscio di un panno.
10. Diario d'uso. Le reazioni di chi prova Analog vanno nella nota Obsidian `Carriera/Analog - diario d'uso.md`. È materiale per il PDF.
