# NutriNext - registro delle evidenze nutrizionali

Ultima revisione: 1 gennaio 2027  
Ambito iniziale: adulti sani, non in gravidanza/allattamento e senza condizioni cliniche che richiedano un piano dietetico personalizzato.

## Gerarchia delle fonti

1. **LARN V revisione (SINU)**: riferimento nazionale italiano per assunzioni di riferimento, energia, macro e micronutrienti.
2. **EFSA Dietary Reference Values (DRV)**: riferimento europeo per PRI, AR, AI, intervalli di riferimento e UL.
3. **OMS**: obiettivi di salute pubblica e riduzione dei rischi.
4. **Revisioni sistematiche e meta-analisi**: da usare per domande specifiche, distinguendo la popolazione studiata.
5. **Studi singoli**: non devono da soli determinare i target automatici.

I DRV EFSA descrivono valori di riferimento per popolazioni sane e non sono automaticamente prescrizioni individuali. Distinguere PRI, AR, AI, RI e UL: l'UL è un limite superiore tollerabile per l'assunzione abituale, non un obiettivo da raggiungere.

## Evidenze utilizzate in questa prima fase

### Fabbisogno energetico
- Mifflin-St Jeor è una formula predittiva del metabolismo a riposo, non una misurazione.
- L'attuale calcolo usa anche un coefficiente di attività scelto dall'utente. Il TDEE risultante è quindi una stima a doppia incertezza.
- Il peso corporeo, l'attività reale, la composizione corporea e le condizioni individuali possono produrre errori rilevanti.
- Decisione: mostrare sempre il valore come stima, non come misura clinica. Non automatizzare deficit aggressivi o soglie minime non validate.

### Proteine
- EFSA ha stabilito un PRI per adulti sani pari a 0,83 g/kg/die.
- La posizione ISSN riguarda persone sane che si allenano: riporta un intervallo di 1,4-2,0 g/kg/die per la maggior parte degli individui che fanno esercizio.
- La meta-analisi di Morton et al. (49 studi, 1.863 partecipanti) ha osservato un plateau medio dei benefici aggiuntivi sulla massa magra intorno a 1,62 g/kg/die durante allenamento contro resistenza. Il risultato non è un fabbisogno universale.
- Decisione: non assegnare 1,2-1,8 g/kg in base al solo moltiplicatore di attività. Serve distinguere sedentarietà, allenamento contro resistenza e altri sport, e non applicare target sportivi in automatico a tutti.

### Carboidrati, grassi e fibre
- EFSA definisce intervalli di riferimento per i macronutrienti; i LARN V sono il riferimento italiano da consultare per i valori nazionali dettagliati.
- L'OMS 2026 indica che i carboidrati dovrebbero provenire soprattutto da cereali integrali, legumi, frutta e verdura; per gli adulti indica almeno 25 g/die di fibre naturalmente presenti negli alimenti.
- L'OMS indica che l'assunzione di grassi saturi non dovrebbe superare il 10% dell'energia totale. La qualità dei grassi è importante, non solo il totale.
- Decisione: non trattare un singolo 30% di grassi o i carboidrati "a completamento" come prescrizioni universali. I target individuali richiedono un criterio coerente con i LARN e il profilo.

### Zuccheri
- L'OMS raccomanda di limitare gli zuccheri liberi a meno del 10% dell'energia totale, con possibili benefici ulteriori sotto il 5%.
- Gli zuccheri liberi non coincidono con gli zuccheri totali riportati in molte banche dati e sulle etichette.
- Decisione: l'app può mostrare zuccheri totali se disponibili, ma non deve etichettarli come zuccheri liberi né confrontarli direttamente con il limite OMS.

### Sale e sodio
- L'OMS indica per gli adulti meno di 5 g/die di sale, equivalenti a meno di 2 g/die di sodio.
- Il sale aggiunto in cucina o a tavola non è necessariamente presente nei dati dell'alimento.
- Decisione: il totale giornaliero da database può essere incompleto e non va presentato come assunzione totale certa.

### Micronutrienti e limiti superiori
- I LARN V e i DRV EFSA sono i riferimenti per i valori di assunzione.
- Gli UL EFSA indicano il livello massimo di assunzione abituale che non dovrebbe comportare rischio per la popolazione generale; non sono target nutrizionali.
- Non mostrare diagnosi di carenza o tossicità sulla base del solo diario. Per micronutrienti servono copertura dati adeguata e valutazione delle fonti, inclusi integratori e alimenti fortificati.

## Audit del catalogo alimentare attuale

- Il file `food-catalog.json` contiene 2.633 record attribuiti a **CoFID-UK**.
- I campi attuali sono: id, nome, alias, kcal, proteine, carboidrati, grassi e fonte.
- Non sono presenti, nel catalogo locale attuale, fibre, zuccheri, grassi saturi, sale, vitamine o minerali.
- Il catalogo CREA è una banca dati separata. Il fatto che sia una fonte autorevole non autorizza a chiamare "CREA" dati provenienti da CoFID-UK o da record locali non verificati.
- I dati Open Food Facts sono collaborativi e la completezza varia da prodotto a prodotto. I valori mancanti devono restare sconosciuti, non essere convertiti in zero.
- La composizione dipende da varietà, marca, stato crudo/cotto, parte edibile e preparazione.

## Funzionalità introdotte in questa release
- Supporto opzionale per fibre, zuccheri totali, grassi saturi e sale provenienti da Open Food Facts quando dichiarati.
- Le somme mostrano la copertura dei dati; valori assenti non sono conteggiati come zero.
- La conversione sodio -> sale usa il fattore 2,5 soltanto quando il campo sale non è disponibile.
- Il diario dichiara che zuccheri totali e zuccheri liberi sono misure diverse.

## Cosa non è ancora validato
- L'attuale algoritmo di ripartizione automatica dei macro resta una stima provvisoria: non va considerato prescrizione clinica.
- Il coefficiente di attività e gli aggiustamenti calorici fissi di -300/+250 kcal non sono una misura individuale né una garanzia di perdita/aumento di peso.
- Non è ancora integrato un catalogo completo di micronutrienti.
- Non è ancora verificata la corrispondenza record-per-record del catalogo locale con le tabelle CREA.

## Fonti principali

- SINU, LARN V revisione: https://sinu.it/Larn/
- SINU, Tabelle riassuntive LARN V revisione: https://sinu.it/wp-content/uploads/2025/07/Tabelle-riassuntive_online.pdf
- EFSA, Dietary Reference Values: https://www.efsa.europa.eu/en/topics/topic/dietary-reference-values
- EFSA, Summary report of DRVs: https://www.efsa.europa.eu/sites/default/files/2017_09_DRVs_summary_report.pdf
- WHO, Healthy diet (26 gennaio 2026): https://www.who.int/en/news-room/fact-sheets/detail/healthy-diet
- ISSN, Protein and exercise (2017): https://pmc.ncbi.nlm.nih.gov/articles/PMC5477153/
- Morton et al., meta-analisi su proteine e allenamento contro resistenza (2018): https://bjsm.bmj.com/content/52/6/376
- CREA, Tabella di composizione degli alimenti: https://www.crea.gov.it/-/tabella-di-composizione-degli-alimenti
- CREA, descrizione delle tabelle e variabilità dei dati: https://creafuturo.crea.gov.it/10525/

## Avvertenza
NutriNext è un diario e uno strumento educativo di monitoraggio. Non è un dispositivo medico, non diagnostica carenze o patologie e non sostituisce la valutazione di un medico o dietista. I target automatici non sono adatti a minori, gravidanza/allattamento o condizioni cliniche senza supervisione professionale.


## Espansione del catalogo: fonti verificate
- **CoFID 2021**: il file Excel ufficiale comprende fogli separati per prossimali, minerali/inorganici, vitamine e frazioni vitaminiche, oltre a profili di acidi grassi. La versione attuale dell'app contiene solo una selezione ridotta di campi macro e deve essere arricchita con importazione strutturata del workbook, mantenendo codici, unità, valori traccia e indicatori di dato non disponibile.
- **Ciqual 2025 (ANSES)**: 3.484 alimenti e 74 componenti; i formati Excel e XML includono più componenti rispetto al catalogo app attuale. L'XML è preferibile per mantenere anche le informazioni sulle fonti dei singoli valori.
- **CREA**: la banca dati italiana pubblicata su AlimentiNUTrizione descrive circa 900 alimenti e oltre 120 componenti, non tutti presenti per ogni alimento. La pagina espone consultazione web e richiama il rispetto della proprietà intellettuale e l'attribuzione della fonte.

Queste fonti non sono ancora state importate integralmente nel catalogo dell'app. Prima dell'importazione vanno mantenuti identificativi originali, unità, note metodologiche e condizioni di riutilizzo; non si devono riempire i valori mancanti con zero o medie inventate.


## Alimenti regionali rumeni e piatti composti (release 2027-01-01)
- Inserite tre voci di cozonac con valori per 100 g trascritti da specifiche dichiarazioni nutrizionali commerciali: Panero, Mămuca e La Casa Pane. Non sono un valore universale del cozonac fatto in casa: ricetta, ripieno e marca cambiano la composizione.
- La voce di polenta CoFID è ricercabile anche con il termine rumeno "mămăligă", ma viene mostrata come voce affine CoFID, non come analisi specifica di una ricetta tradizionale rumena.
- Le voci CoFID "Doner kebabs, meat only" e "Doner kebab in pitta bread with salad" sono ricercabili anche tramite alias italiani.
- Per kebab in piadina, kebab con solo carne, sarmale, mici, ciorbe e altri piatti preparati dall'utente, il builder di ricette somma i nutrienti degli ingredienti effettivamente selezionati e delle quantità dichiarate.
- Le ricette personali sono salvate nel browser locale. I nutrienti opzionali (fibre, zuccheri, grassi saturi, sale) sono mostrati come sconosciuti se anche un ingrediente non ha il relativo dato; non vengono inventati.
- Il builder non può correggere automaticamente rese di cottura, evaporazione o perdita di grasso. Per risultati più accurati, inserire il peso finale cotto della ricetta e usare ingredienti pesati nello stato coerente con il dato di composizione.


## Gestione ricette e diario - release v18
- Le ricette personali possono specificare il peso finale dopo cottura; i nutrienti per 100 g sono calcolati dividendo i nutrienti totali degli ingredienti per il peso finale dichiarato.
- Se il peso finale non viene inserito, il sistema usa la somma dei pesi degli ingredienti. Questo non corregge la perdita o l'assorbimento d'acqua durante la cottura.
- La modifica rapida di una voce del diario consente di correggere la quantità in grammi e scala proporzionalmente i nutrienti già registrati. Per le voci storiche non ricostruisce l'alimento originale se la banca dati è cambiata.
- Queste funzioni non sostituiscono il controllo della resa reale della ricetta e della parte edibile.


## Micronutrienti da Open Food Facts - release v19
- Il diario può acquisire calcio, ferro, potassio, sodio, vitamina C, vitamina D, vitamina B12 e magnesio dai record Open Food Facts quando i campi sono presenti.
- Unità: mg per calcio, ferro, potassio, sodio, vitamina C e magnesio; µg per vitamina D e B12.
- I valori mancanti restano null e la copertura viene mostrata come numero di alimenti con dato su alimenti registrati.
- Questa è una funzione di tracciamento dei dati disponibili, non un confronto con PRI/AI individuali. Il catalogo CoFID locale attuale non è ancora stato arricchito con l'intero profilo dei micronutrienti.


## Provenienza delle voci locali generiche
- Le voci storiche incorporate direttamente in `app.js` che in precedenza erano etichettate "RIF" o "CREA" senza un collegamento verificabile ora sono esplicitamente marcate come riferimenti generici con fonte puntuale non verificata.
- Non sono considerate dati CREA e non devono essere usate come riferimento scientifico primario.
- Il catalogo `food-catalog.json` contiene 2.633 record CoFID-UK e quattro record aggiuntivi documentati; non contiene ancora l'importazione completa di Ciqual o CREA.


## Importazione Ciqual 2025

- Fonte dichiarata: Anses, *Table de composition nutritionnelle des aliments Ciqual 2025*, DOI https://doi.org/10.57745/RDMHWY, licence ouverte Etalab 2.0.
- Acquisizione: copia JSON pubblica nel repository `ar11tehau/food`, `data/ciqual.json`, verificata insieme allo script `tools/ciqual-json.js` che dichiara come input il file XLSX ANSES 2025 e mappa le colonne originali. Non è stato scaricato direttamente il pacchetto ufficiale dall'utente.
- Importati 3.006 record su 3.484: sono stati esclusi 478 record che non avevano tutti e quattro i valori base numerici (energia, proteine, carboidrati e lipidi), per evitare calcoli non validi nell'app.
- Campi mappati: kcal, proteine, carboidrati, lipidi, fibre, zuccheri, grassi saturi, sale, calcio, ferro, potassio, sodio, vitamina C, vitamina D, vitamina B12 e magnesio. Tutti i valori sono per 100 g.
- Tracce (`tr`), valori inferiori a una soglia (`<...`) e valori mancanti sono stati convertiti in `null`, mai in zero. Il catalogo conserva nome francese e categoria originale; non sono state inventate traduzioni italiane.
- Limite di provenienza: i dati derivano da una conversione pubblica di terzi del file ANSES. La corrispondenza con l'originale è supportata dallo script di conversione e dalla struttura, ma non è stata eseguita una verifica cella-per-cella contro il file XLSX ufficiale.
