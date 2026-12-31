# Analog™, linee guida

29 dic 2026 · @Diego

## Principi

Analog™ è una stanza buia illuminata da una candela che si consuma a ogni gesto. Ogni scelta di design deve rafforzare questa idea, oppure non entra.

1. **Una stanza sola.** Tutto quello che vedi esiste dentro la stanza o fuori dalla sua porta. Le viste di dettaglio sono la stessa stanza vista più da vicino, mai un’altra app.
2. **La candela è la moneta.** La luce misura quanto hai usato il telefono. I rituali la consumano, l’abitudine la consuma di più. Al buio si va a tentoni. Vedi solo quello che ha una luce sua (luna, schermo del PC, display, lancetta verde della sveglia, corridoio dietro la porta) e il negozio, che non si spegne mai. Il resto risponde ancora al tocco, ma non lo vedi e non leggi le etichette.
3. **L’attrito sta nei rituali, non nell’interfaccia.** Inserire un CD, caricare un floppy, girare la clessidra sono lenti di proposito. Menu, finestre, impostazioni e ritorni seguono le leggi della UX.
4. **Show don’t tell.** Prima un gesto, un suono, una luce. Le parole arrivano solo se servono, e una volta sola.
5. **Oggetti veri.** Ogni oggetto si comporta come quello reale, con i suoi limiti. Un disco sporco salta, una sveglia va caricata, un floppy contiene un’app.
6. **Si usa davvero.** È un launcher quotidiano. Se una cosa è bella ma rende il telefono inutilizzabile, va rivista.
7. **Una tendenza, non la perfezione.** Le regole qui sotto sono la direzione. Quando una scelta va contro una regola, deve esserci un motivo legato al concept.

## Luce e materia

Ogni pixel nasce da tre valori, cioè materiale, luce e bordo. Il colore non si sceglie a mano, lo decide la luce.

- **Formato.** Schermo di 180×390 pixel veri, la stanza è larga 300 e si scorre. Pixel 1x, niente antialias, niente sfumature morbide, niente trasparenze sfumate.
- **Materiali.** Ogni materiale è un colore base con una rampa di 6 gradini. Si parte dal quasi nero della stanza (12, 10, 14), si arriva al colore pieno al gradino 4 e si sale verso un riflesso caldo (255, 236, 200). I materiali nuovi si aggiungono alla tabella MAT, mai come colori sciolti.
- **Dither.** Il passaggio tra due gradini è sempre un dither ordinato Bayer 4×4. Mai rumore casuale, mai gradienti continui.
- **Bordi.** La forma si legge con +1 (pixel chiaro sul bordo che prende luce) e -1 o -2 (linea scura nelle pieghe, sotto le sporgenze, dove due oggetti si toccano). Niente contorni neri spessi.
- **Fonti di luce.** La candela è la luce principale, calda, che cala con la distanza e trema. La finestra dà luce fredda o di giorno. Lo schermo del PC acceso illumina in freddo quello che ha davanti. C’è sempre un minimo di ambiente (0,085), che scende quasi a zero a candela spenta.
- **Ombre.** Gli oggetti fanno ombra se stanno tra la candela e un’altra superficie. Ogni oggetto nuovo va aggiunto agli occlusori, non dipinto con l’ombra già dentro.
- **Emissivi.** Solo fiamma, schermo, LED e LCD hanno colori propri non toccati dalla luce, e devono essere piccoli.
- **Testo.** Il carattere 7 pixel di Analog, crema (246, 236, 210) sul buio, inchiostro (34, 28, 30) sulla carta. Mai altri caratteri dentro lo schermo.

## Viste di dettaglio

Una vista di dettaglio è l’oggetto della stanza visto da vicino, con la stessa luce nello stesso momento. Chi passa dalla stanza al dettaglio deve riconoscere l’oggetto a colpo d’occhio.

- **Stesso oggetto.** Forma, proporzioni, colori e dettagli sono quelli della stanza, solo ingranditi e con più risoluzione. Se cambia qualcosa nel dettaglio, si cambia anche nella stanza.
- **Stessa luce.** La candela sta dove sta nella stanza, quindi illumina il dettaglio dallo stesso lato. Se la candela è bassa o spenta, anche il dettaglio si scurisce.
- **Stesso motore.** Il dettaglio si disegna con materiali, rampe, dither e bordi, come la stanza. Niente forme piatte, niente colori pieni fuori rampa.
- **Punto di vista.** Ogni vista ha un solo punto di vista e lo tiene in tutte le sue parti. La musica è vista perfettamente dall’alto, quindi anche il cassetto mostra solo le cime delle pareti e la maniglia, mai una faccia di lato. Dietro c’è la parete o la scrivania della stanza a scala maggiore, non un colore unico.
- **Controlli dentro l’oggetto.** I comandi sono parti fisiche dell’oggetto, come tasti, chiavi, cartellini e manopole. Un comando che non esiste nell’oggetto vero va su carta (cartellino, etichetta), mai come pulsante da computer.
- **Niente cifre digitali dove l’oggetto non le ha.** La clessidra non ha un display. Il tempo si legge dalla sabbia, e il numero sta al massimo su un’etichetta di carta.

| Vista | Cosa la lega alla stanza | Da sistemare |
| --- | --- | --- |
| Porta | Stessa luce calda del corridoio, spioncino | A posto |
| PC | Stesso case beige, tastiera, luce dello schermo, lo stesso postit da lontano e da vicino, uno solo e tranquillo perché non si tocca, nessuno a schermo pieno | A posto. La luce sfuma senza bordo, tocca la parte sinistra e la tastiera, segue quello che c’è sullo schermo. Non trema, ha solo uno scatto breve quando l’immagine cambia |
| Musica | Scrivania e cassetto, Discman | Tasti piccoli, valutare un dettaglio del Discman |
| Sveglia | Stessa cassa nera e luce | Cartellino in basso un po’ piatto |
| Clessidra | Dovrebbe essere la clessidra della stanza | Rifatta come quella della stanza, senza display, minuti su cartellini |
| Bacheca | Luce della candela, al buio la sua lampada | Un volantino per volta, si strappa dalla puntina per vedere il prossimo. Fotocopie su carta colorata, un solo inchiostro nero, prezzo nella stella, strappini della stessa carta attaccati al foglio (stile A, scelto da Diego). Gli stessi volantini nella stanza. Solo offerte che aggiungono attrito e che funzionano davvero |

## Interfaccia

L’interfaccia vera è poca e sempre negli stessi posti. Tutto il resto è un oggetto.

- **Fascia in basso.** Gli ultimi 60 pixel sono della fascia scura a dither, dove stanno i suggerimenti e “‹ Indietro”. Nessuna vista mette contenuti importanti lì sotto. La fascia è alta quanto serve, bassa con il solo Indietro, più alta quando il suggerimento ha due righe. Tra suggerimento e Indietro c’è più spazio che tra le righe del suggerimento.
- **Indietro.** “‹ Indietro” in basso a sinistra, scritto come i suggerimenti, sotto il testo centrato (variante A, scelta da Diego). Si torna indietro anche scorrendo dal bordo sinistro. Nascosto solo dentro le finestre, che hanno la loro X.
- **Suggerimenti.** Centrati, massimo due righe e 150 pixel di larghezza, sempre un verbo e un oggetto (“Tira la maniglia”). Si vedono una volta sola e l’app se li ricorda. Si riattivano da Impostazioni, Suggerimenti.
- **Mano guida.** Una sola mano per volta, che fa il gesto vero sopra l’oggetto vero, solo insieme al suo suggerimento.
- **Finestre del PC.** Stile anni ‘90 con barra del titolo blu, cornice in rilievo e X grande. Si aprono e chiudono con un’animazione di rettangoli, come i sistemi di allora. Una X chiude sempre qualcosa. Chiusa Risorse, sul desktop resta la sua icona. Ogni finestra è grande quanto il suo contenuto, mai uno schermo vuoto. Niente riquadri o finestre disegnate dentro una finestra. Solo testo, con il numero grande.
- **Finestra dell’album.** Uguale a quelle del PC, anche nei gesti. Il titolo è il nome dell’album e la copertina riempie la finestra da bordo a bordo (variante B, scelta da Diego). Si apre tenendo premuta la custodia, si chiude con la X, un solo tasto “Apri la custodia”. È l’unica finestra con un’immagine, la copertina vera in piena qualità, che arriva a quadretti sempre più piccoli.
- **Custodie dei CD.** Una custodia tolta dal cassetto sta sempre sopra a tutto, pareti e bordo del tavolo compresi. Non attraversa niente e torna al suo posto con un movimento, mai di scatto. Se scuoti il telefono le custodie scivolano, sbattono sui lati e restano in disordine. Torna dritta solo quella che prendi in mano.
- **Coperchi e cassetti.** Quello che si apre si richiude con lo stesso gesto al contrario. Il coperchio del lettore gira sulla sua cerniera, mai in dissolvenza. Il cassetto si spinge dalla maniglia, dal resto si sfoglia.
- **Floppy nel PC.** Si resta nella stanza e il floppy lo spinge il dito. L’ombra della fessura cade sulla parte che entra. Il lettore va solo a computer acceso, se è spento il floppy resta dentro e si chiede di premere il tasto. Mentre legge parlano solo lo schermo e la luce del tasto di accensione, niente spie in più. A quella distanza lo schermo non ha mai lettere, solo barrette e finestrelle.
- **Soffio.** Cambia e vibra solo la scritta accanto al microfono, il resto del testo sta fermo. Le lettere non si toccano mai e volano via una volta sola, con la freccina, a disco pulito.
- **Tasto e fessura del PC.** Su una riga sola, allineati al bordo destro dello schermo. La luce sta al centro esatto del suo incasso (variante A, scelta da Diego).
- **Start.** La lista delle app si vede sempre. In ordine alfabetico con la lettera a lato, scorre col dito. Sotto i comandi in tasti, in fondo la ricerca, sotto il pollice (variante B, scelta da Diego).
- **Uscire verso un’app vera.** Da Risorse si apre prima la finestra con un numero vero e il tasto “Apri”, senza attesa finta. Da floppy e Start si va diretti, la scelta è già fatta. Lo schermo si chiude in una riga come un vecchio tubo e al ritorno si riapre. Dopo almeno un minuto dice quanto sei stato fuori, un tocco lo chiude.
- **Avvisi.** Solo quando sono veri. L’attrito che finisce si annuncia con la candela sotto il 20%, una volta per candela.
- **Marchio.** La fiamma è una sola, quella piegata, stessa forma e stessi colori ovunque. Si cambiano solo grandezza e aria attorno, almeno 3 pixel su ogni lato, e sta al centro del suo spazio.
- **Numeri.** Solo quelli veri. Se il telefono non ce li dà, si scrive una frase senza numero.
- **Tocchi.** Area toccabile di almeno 24 pixel di gioco (circa 48 dp), anche se il disegno è più piccolo. Gli oggetti piccoli si usano da vicino, in una vista di dettaglio.
- **Spazi sicuri.** In alto 22 pixel liberi per la fotocamera. Ai lati almeno 6 pixel dal bordo per i testi.
- **Stato sempre visibile.** La candela mostra quanta luce resta. Sul PC è una candela sul piattino vicino all’ora, si accorcia con quella della stanza e la percentuale si legge toccandola, mai accanto all’ora, dove sembrerebbe la batteria, il Discman mostra traccia e tempo. Mai uno stato nascosto.

## Movimento e suono

Il movimento racconta il peso degli oggetti, il suono racconta il materiale.

- **Lento dove è rituale.** Clessidra, caricamento del floppy, accensione del PC e cassetto hanno il loro tempo vero. Le transizioni tra viste restano sotto il mezzo secondo.
- **Mai un tocco perso.** Se un’animazione è in corso e tocchi, l’animazione finisce subito e il tocco vale.
- **Inerzia e attrito.** Scorrimenti con inerzia, oggetti che si fermano con un piccolo rimbalzo. Niente movimenti lineari.
- **Movimento ridotto.** Con l’opzione attiva spariscono tremolii, pioggia sul vetro e oscillazioni, restano gli stati.
- **Suoni sintetizzati.** Ogni gesto ha un suono del suo materiale, cioè legno, plastica morbida, carta, vetro, metallo. Suoni brevi, bassi di volume, mai musicali tranne il disco.
- **Vibrazione.** Solo per i contatti fisici, come un CD che entra, un cassetto che si chiude o un tasto premuto, e sempre breve.
- **Ambiente.** Stanza, pioggia secondo l’intensità, vento, ronzio del PC e ticchettio della sveglia. Il volume segue la vicinanza della vista.

## Testi e voce

Poche parole, concrete, con un tono umano. L’app parla come un oggetto di casa, lo spacciatore parla come un provocatore.

- **Lingua.** Inglese di base, segue la lingua del telefono, si cambia dalle impostazioni. Ogni testo esiste in inglese e in italiano.
- **Suggerimenti.** Verbo all’imperativo e oggetto, al massimo due righe. “Tira la maniglia”, non “Puoi aprire il cassetto tirando la maniglia”. Di solito si vedono una volta. Il disco sporco e il floppy in mano invece dicono ogni volta cosa puoi fare.
- **Stati.** Frasi brevi che dicono cosa succede, per esempio “Il disco salta, è sporco”. Niente codici o gergo tecnico, tranne quello che l’oggetto mostrerebbe davvero (ERR sul Discman, NO CD).
- **Prezzi.** Scritti “2,99 euro” o “2,99 al mese”. Il simbolo dell’euro si usa solo nei testi degli altri, come le notifiche.
- **Testi degli altri.** Nomi e messaggi si scrivono come sono, mai tradotti. Le faccine diventano kaomoji, le altre emoji icone piccole a un solo inchiostro. Mai un punto interrogativo al posto di un segno.
- **Niente punti esclamativi.** Il tono resta calmo, l’ironia sta nei contenuti.
- **Lo spacciatore.** È la guida che racconta il mondo di Analog in modo indiretto, come Leshy in Inscryption. Ogni battuta è una provocazione sul contesto (la scrivania piccola, una cosa alla volta, la luce che costa), mai un commento sull’utente. Battute diverse a ogni visita.
- **La domanda.** “How much does it cost to feel something?” resta in inglese in tutte le lingue, è il titolo del progetto.

## Leggi UX e attrito

Le leggi valgono per tutto quello che serve a orientarsi. Il rituale può rompere una legge solo se è lui il messaggio.

| Legge | Come la applichiamo | Dove vince l’attrito |
| --- | --- | --- |
| Fitts | Tocchi di almeno 24 pixel, Indietro e ricerca sotto il pollice | Maniglie e chiavi piccole come quelle vere, ma con area toccabile grande |
| Hick | Poche scelte per vista, al massimo 6 cose toccabili insieme | Il cassetto dei CD si sfoglia uno per volta |
| Jakob | Indietro, scorrimento dal bordo, finestre con la X come le conosci | Le app si aprono dai floppy, non da una griglia |
| Feedback | Ogni tocco ha suono, movimento o luce entro 100 ms | Il risultato può arrivare dopo, il riscontro no |
| Doherty | Le viste rispondono subito, niente attese morte | Caricare un floppy o accendere il PC prende il suo tempo |
| Prevenzione errori | Cancellare un floppy chiede di tenere premuto | Un disco sporco va pulito prima di suonare |
| Riconoscere, non ricordare | Gli oggetti mostrano cosa fanno, i suggerimenti si rivedono dalle impostazioni | Dopo la prima volta non ti spiega più niente |
| Coerenza | Stesse regole di luce, testo e gesti in ogni vista | Nessuna |

## Tecnica

Un solo file HTML costruito a pezzi, un’app Android che lo ospita, un test che gira prima di ogni consegna.

- **Struttura.** I pezzi stanno in src/ (part1.js, part2.js, …) e build.sh li unisce in prototipo/index.html. Le modifiche nuove vanno in un pezzo nuovo che avvolge le funzioni vecchie, senza riscriverle.
- **Android.** WebView a schermo intero dentro un launcher Java. Il ponte AnalogAndroid dà app, notifiche, musica, sveglia, timer, posizione e aggiornamenti.
- **Rilasci.** Ogni push su main crea la Nightly. Un tag vX.Y.Z crea la versione stabile. La chiave di firma sta solo nei Secrets di GitHub, mai nel repository.
- **Una sola app.** Esiste una sola versione di Analog, uguale per tutti. Mai una seconda versione per qualcuno.
- **Musica vera.** Le canzoni e le copertine vere restano sul telefono, mai nel repository pubblico.
- **Salvataggi.** Candela, abitudini del giorno, suggerimenti visti, acquisti (scadono dopo un mese), polvere dei dischi, impostazioni e floppy restano salvati.
- **Economia della candela.** Una candela al giorno, nuova ogni mattina dalle 5. Dura circa 3 ore di schermo più i rituali. Ogni rituale costa 0,012 più 0,003 per ogni ripetizione nella giornata, fino a 0,036.
- **Prestazioni.** Disegno a 60 fotogrammi al secondo solo mentre tocchi o mentre qualcosa si muove, altrimenti meno.
- **Test.** test5.py percorre tutte le viste e i rituali principali. Deve passare prima di ogni push.

## Checklist prima di ogni consegna

Ogni modifica passa questi controlli prima di arrivare sul telefono.

- [ ] La cosa nuova usa materiali, rampe, dither e bordi, e prende la luce della candela
- [ ] Nel dettaglio l’oggetto è riconoscibile come quello della stanza
- [ ] Niente contenuti importanti nella fascia in basso o sotto la fotocamera
- [ ] Ogni tocco ha un riscontro entro 100 ms e un’area di almeno 24 pixel
- [ ] Suggerimento breve, una volta sola, con la mano sul gesto vero
- [ ] Testo in italiano e in inglese
- [ ] Al buio si vede solo ciò che ha luce sua, e lettere, chiamate, sveglia e app dal PC restano usabili
- [ ] Provato su S22, telefono corto e tablet
- [ ] test5.py passa, nessun errore in console
- [ ] CHANGELOG, nota Obsidian e prototipo aggiornati

## Gesti col telefono

Un gesto col telefono vale solo nella vista del suo oggetto e solo se è un movimento intero e voluto. Mai un gesto che può succedere per sbaglio, come appoggiare il telefono a faccia in giù.

- **Clessidra.** Mezzo giro del telefono, 180 gradi, oppure mezzo cerchio col dito attorno alla clessidra. All’andata è ferma sullo schermo e gira con la mano, al ritorno resta dritta mentre il telefono le gira attorno. Il ritorno non conta come un altro giro. Da ferma non si muove con il sensore. Un tocco la fa solo oscillare.
- **Sveglia.** Suona finché la copri con la mano o premi il tasto in alto, al massimo un minuto. La mano deve arrivare mentre suona, un telefono già in tasca o a faccia in giù non la ferma.
- **Soffio.** Solo davanti a un CD sporco. Il permesso del microfono si chiede lì, con il motivo scritto, mai all’avvio. Il microfono si spegne appena il disco è pulito, non si registra niente. Il dito funziona sempre.
- **Un solo timer.** Girarla di nuovo sostituisce il timer di prima, non ne aggiunge un altro.

## Come cambiano queste linee guida

Quando una richiesta va contro una di queste regole, Claude lo dice prima e chiede il permesso a Diego. Se Diego conferma, si cambia la regola qui, poi il prototipo.
