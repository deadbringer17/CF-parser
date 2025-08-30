# Generatore Codici Fiscali Italiani - Documento dei Requisiti

## 1. Panoramica del Prodotto
Sistema di elaborazione automatica per la generazione di codici fiscali italiani a partire da dati anagrafici contenuti in file CSV, con esportazione dei risultati in formato Excel.

Il prodotto risolve la necessità di calcolare automaticamente codici fiscali corretti per grandi quantità di dati anagrafici, eliminando errori manuali e garantendo conformità all'algoritmo ufficiale italiano.

## 2. Funzionalità Principali

### 2.1 Ruoli Utente
| Ruolo | Metodo di Registrazione | Permessi Principali |
|-------|------------------------|---------------------|
| Operatore | Accesso diretto al sistema | Può caricare file CSV, generare codici fiscali, esportare risultati |

### 2.2 Modulo Funzionale
Il sistema è composto dalle seguenti pagine principali:
1. **Pagina principale**: caricamento file CSV, configurazione parametri, avvio elaborazione.
2. **Pagina risultati**: visualizzazione dati elaborati, validazione codici fiscali, correzione errori.
3. **Pagina esportazione**: selezione formato output, download file Excel.

### 2.3 Dettagli delle Pagine

| Nome Pagina | Nome Modulo | Descrizione Funzionalità |
|-------------|-------------|-------------------------|
| Pagina principale | Caricamento file | Seleziona e carica file CSV con validazione formato e struttura colonne |
| Pagina principale | Configurazione | Imposta parametri di elaborazione, mappatura colonne, gestione errori |
| Pagina principale | Elaborazione | Avvia calcolo codici fiscali con barra di progresso e log operazioni |
| Pagina risultati | Visualizzazione dati | Mostra tabella con dati originali e codici fiscali generati |
| Pagina risultati | Validazione | Verifica correttezza codici fiscali con evidenziazione errori |
| Pagina risultati | Correzione manuale | Permette modifica dati errati e ricalcolo codici fiscali |
| Pagina esportazione | Selezione formato | Sceglie formato Excel, configurazione layout colonne |
| Pagina esportazione | Download | Genera e scarica file Excel con risultati elaborati |

## 3. Processo Principale

L'utente carica un file CSV contenente i campi obbligatori (cognome, nome, luogo di nascita, data di nascita, sesso). Il sistema valida la struttura del file e procede con l'elaborazione automatica dei codici fiscali utilizzando l'algoritmo ufficiale italiano. Durante l'elaborazione, vengono gestiti casi speciali come omocodie, caratteri speciali nei nomi e codici comuni non standard. I risultati vengono visualizzati in una tabella interattiva dove l'utente può verificare la correttezza dei codici generati e apportare eventuali correzioni manuali. Infine, il sistema esporta tutti i dati in un file Excel strutturato.

```mermaid
graph TD
    A[Pagina Principale] --> B[Caricamento CSV]
    B --> C[Validazione Dati]
    C --> D[Elaborazione Codici Fiscali]
    D --> E[Pagina Risultati]
    E --> F[Validazione Codici]
    F --> G[Correzione Errori]
    G --> H[Pagina Esportazione]
    H --> I[Download Excel]
```

## 4. Design dell'Interfaccia Utente

### 4.1 Stile di Design
- Colori primari: #2563eb (blu professionale), #1e40af (blu scuro)
- Colori secondari: #f8fafc (grigio chiaro), #e2e8f0 (grigio medio)
- Stile pulsanti: Arrotondati con ombreggiatura sottile
- Font: Inter, dimensioni 14px-16px per testo normale, 18px-24px per titoli
- Layout: Design a card con navigazione superiore fissa
- Icone: Stile outline moderno, preferibilmente Heroicons

### 4.2 Panoramica Design delle Pagine

| Nome Pagina | Nome Modulo | Elementi UI |
|-------------|-------------|-------------|
| Pagina principale | Caricamento file | Area drag-and-drop con bordo tratteggiato #2563eb, icona upload, testo guida |
| Pagina principale | Configurazione | Form con select dropdown per mappatura colonne, toggle per opzioni avanzate |
| Pagina principale | Elaborazione | Progress bar animata #2563eb, log scrollabile con font monospace |
| Pagina risultati | Visualizzazione dati | Tabella responsive con header fisso, righe alternate grigio/bianco |
| Pagina risultati | Validazione | Badge colorati (verde=valido, rosso=errore, giallo=warning) |
| Pagina risultati | Correzione manuale | Modal popup con form di modifica, pulsanti salva/annulla |
| Pagina esportazione | Selezione formato | Radio buttons con preview layout, checkbox opzioni aggiuntive |
| Pagina esportazione | Download | Pulsante primario grande con icona download, indicatore stato |

### 4.3 Responsività
Il prodotto è progettato desktop-first con adattamento mobile. Include ottimizzazioni per interazione touch su tablet e smartphone, con layout a colonna singola per schermi sotto 768px.