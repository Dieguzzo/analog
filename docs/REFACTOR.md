# Uniformare il codice

Il prototipo è cresciuto per strati. Ogni richiesta nuova è finita in un `partN.js` che avvolge o ridichiara le funzioni dei pezzi prima. Funziona e i test passano, ma oggi una stessa cosa è definita in più posti e l'ultimo che la ridichiara vince. Questo piano la riporta a una forma sola, senza cambiare niente di quello che si vede.

## Cosa non è uniforme

### Funzioni ridichiarate (vince l'ultima)

| Funzione | Dove |
| --- | --- |
| hintFx | part10, part18, part22 |
| hgUp, renderHourglass | part11, part23, part24 |
| flameFlicker | part3, part19 |
| discCached | part5, part21 |
| questionFx | part9, part18 |
| backRect | part11, part22 |
| drawerFront, drawerBox, underDesk | part17, part21, part25 |
| wrap7 | due volte in part10, avvolta in part26 |

### Funzioni avvolte a strati

| Funzione | Strati |
| --- | --- |
| hintText | 13 (part11, 12, 14, 15, 16, 17, 21, 22, 24, 28) |
| goBack | 4 |
| renderMusic, tapRoom, backVisible, SETROWS, tapSettings, handFx | 3 |
| backTab, orientTick, renderBoard, tapMusic, uiTick | 2 |

### Codice morto o superato

- La vista separata `floppy` (part15) è sostituita dai floppy nella stanza (part16).
- Il vecchio sistema di mani guida `hints()` in part6, ora quasi tutto in `handFx`.
- La linguetta laterale (part11) e le varianti B-G di Indietro (part22). Resta solo la A.
- Soffio nel microfono (`askMic`, `blowDust`), sensore faccia in giù (`orientTick`).
- La prima clessidra (part11) e il primo cassetto (part17).
- I puntini di polvere dentro `discSprite`.

### Altre cose da mettere in ordine

- `const` diventate `var` solo per poterle riassegnare (`backVisible`, `hitBack`, `SETROWS`).
- Coordinate scritte a mano dappertutto. Vanno in costanti di layout per vista.
- Testi italiani sparsi nel codice e tradotti al volo da `T7`. Vanno in una tabella unica IT/EN.
- Chiavi di `localStorage` sparse (`seen`, `candle`, `prem`, `dust`, `floppies`, `lang`, `vol`, impostazioni). Vanno in un modulo di salvataggio unico, con una versione.

## Come la farei

1. **Fotografie di partenza.** Lancia `tests/giro_schermate.py` e salva le schermate come riferimento.
2. **Moduli per argomento, non per data.**
   - `core` per disegno, luce, materiali, input e transizioni.
   - Una cartella `viste` con porta, stanza, musica, Discman, PC, sveglia, clessidra, bacheca e floppy.
   - `sistemi` per candela, suggerimenti, lingue, suoni, salvataggi e ponte Android.
   - `ui` per la fascia in basso, Indietro, le finestre e la mano guida.
3. **Una definizione per funzione.** Ogni funzione vive in un posto solo. Gli strati si fondono nella versione finale.
4. **Togliere il codice morto** elencato sopra.
5. **Dopo ogni modulo** si costruisce, si lanciano `tests/test_flusso.py` e `tests/giro_schermate.py` e si confrontano le schermate pixel per pixel con quelle di partenza. Se cambiano, ci si ferma.
6. **Test in CI.** Aggiungere `tests/test_flusso.py` al workflow Nightly prima della build.
