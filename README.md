# NutriNext

PWA per il diario alimentare personale, progettata per Safari su iPhone e utilizzabile offline dopo il primo caricamento.

## Funzioni attuali
- Diario alimentare per data, con colazione, spuntini, pranzo, cena e altri pasti.
- Ricerca alimenti nel catalogo locale internazionale e ricerca prodotti confezionati su Open Food Facts quando online.
- Calcolo proporzionale di calorie, proteine, carboidrati e grassi in base ai grammi.
- Monitoraggio opzionale di fibre, zuccheri totali, grassi saturi, sale, calcio, ferro, potassio, sodio, vitamine C/D/B12 e magnesio quando la fonte fornisce i dati.
- Creazione di ricette personalizzate da ingredienti locali e Open Food Facts, con peso finale dopo cottura.
- Modifica rapida delle quantità degli alimenti già registrati.
- Navigazione giorno per giorno e riepilogo della settimana.
- Storico e statistiche su 7 giorni, 30 giorni e 12 mesi.
- Profilo personale e stima di metabolismo basale e fabbisogno energetico con Mifflin-St Jeor.
- Obiettivo calorico stimato in base all'obiettivo dichiarato.
- Monitoraggio peso corporeo e idratazione.
- Esportazione e importazione backup JSON.
- Dati personali conservati nel browser.

## Fabbisogno energetico
La stima utilizza Mifflin-St Jeor e un moltiplicatore di attività scelto dall'utente. È una stima orientativa per adulti, non una misurazione clinica né una prescrizione. Il target automatico non viene calcolato per profili con età inferiore a 18 anni.

## Catalogo alimentare
Il catalogo locale comprende CoFID 2021 e Ciqual 2025 ANSES. Le voci Ciqual mantengono i nomi originali francesi, i valori per 100 g e i campi mancanti come null. I valori possono differire in base a varietà, preparazione e marca. I prodotti confezionati possono essere cercati online tramite Open Food Facts.

## Backup e privacy
I dati del diario, profilo, peso e idratazione sono salvati in localStorage sul dispositivo. Esportare periodicamente il backup JSON. Cancellare i dati del sito nel browser può eliminare il diario.

## GitHub Pages
Settings → Pages → Deploy from a branch → main → /(root).


## Fonti e limiti nutrizionali (audit 2027-01)
- I riferimenti per la popolazione italiana sono i LARN V revisione SINU; i DRV EFSA sono utilizzati come riferimento europeo. I valori di riferimento per popolazioni sane non sono prescrizioni individuali.
- La formula Mifflin-St Jeor è una stima predittiva del metabolismo a riposo, non una misurazione. Il coefficiente di attività è una selezione dell'utente e introduce ulteriore incertezza.
- Il catalogo locale contiene CoFID-UK, 4 voci da etichette commerciali e 3.006 alimenti Ciqual 2025 ANSES importati da una conversione pubblica del dataset ufficiale. Le voci Ciqual conservano il nome francese e i valori per 100 g; i campi non numerici restano null.
- La conversione usata dichiara come sorgente il file XLSX ANSES Ciqual 2025. Non è stato possibile confrontare automaticamente ogni cella con il pacchetto ufficiale originale; consultare NUTRITION_EVIDENCE.md per i dettagli e i limiti.
- I nutrienti aggiuntivi sono acquisiti solo quando disponibili nella scheda Open Food Facts. I campi mancanti restano null e non vengono interpretati come zero.
- Gli zuccheri totali non sono equivalenti agli zuccheri liberi; il diario non stima gli zuccheri liberi.
- I riferimenti OMS per adulti comprendono almeno 25 g/die di fibre, meno di 5 g/die di sale e meno del 10% dell'energia da grassi saturi. Sono riferimenti di salute pubblica, non soglie diagnostiche o prescrizioni individuali.
- I dati nutrizionali degli alimenti variano per varietà, marca, lavorazione e cottura. I valori per 100 g devono essere interpretati insieme allo stato dell'alimento.


## Registro delle evidenze
Consultare [NUTRITION_EVIDENCE.md](./NUTRITION_EVIDENCE.md) per fonti, gerarchia delle evidenze, limiti dei calcoli e audit del catalogo alimentare.


## Installazione su Android e iPhone

NutriNext è una Progressive Web App (PWA), non richiede un'app Android separata.
- **Android con Chrome:** aprire `https://lycanius-ancient.github.io/Nutrinext/`, attendere il caricamento, aprire il menu `⋮` e scegliere `Installa app` oppure `Aggiungi a schermata Home`. La dicitura dipende dalla versione del browser e dal dispositivo.
- **Samsung Internet:** aprire il menu e usare `Aggiungi pagina a` / `Schermata Home`, se disponibile.
- **iPhone:** aprire in Safari, toccare Condividi e scegliere `Aggiungi alla schermata Home`.

Dopo la prima apertura online, il service worker mette in cache i file essenziali per l'avvio offline. Le ricerche Open Food Facts richiedono invece una connessione. I dati personali restano nel browser del singolo dispositivo: **non esiste sincronizzazione tra dispositivi**. Ogni installazione è un profilo indipendente. Per trasferirli usare Esporta backup su un dispositivo e Importa backup sull'altro.
