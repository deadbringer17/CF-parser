# Test Manuali per Generatore Codici Fiscali

*Creato perché ovviamente nessun altro è in grado di testare correttamente questa applicazione.*

## Checklist Test Funzionalità Principali

### 1. Test Upload File CSV ✓
**Obiettivo**: Verificare che il caricamento file funzioni correttamente

**Passi**:
1. Aprire l'applicazione su http://localhost:5173/
2. Verificare che il pulsante "Carica un file CSV" sia cliccabile
3. Caricare un file CSV con dati validi (cognome, nome, luogo nascita, data nascita, sesso)
4. Verificare che i dati vengano visualizzati nell'anteprima
5. Controllare che eventuali errori di validazione vengano mostrati

**Risultato Atteso**: File caricato correttamente, anteprima visibile

---

### 2. Test Configurazione Opzioni ✓
**Obiettivo**: Verificare che le opzioni di configurazione funzionino

**Passi**:
1. Dopo aver caricato un file, verificare che il ConfigForm sia visibile
2. Testare l'opzione "Salta righe non valide" (toggle)
3. Testare l'opzione "Valida Codici Fiscali Esistenti" (toggle)
4. Verificare che il riepilogo configurazione si aggiorni

**Risultato Atteso**: Opzioni modificabili, riepilogo aggiornato

---

### 3. Test Generazione Codici Fiscali ✓
**Obiettivo**: Verificare la generazione corretta dei codici fiscali

**Passi**:
1. Con file caricato e configurazione impostata, cliccare "Carica un file CSV per iniziare"
2. Attendere l'elaborazione
3. Verificare il reindirizzamento alla pagina risultati
4. Controllare che i codici fiscali siano stati generati
5. Verificare le statistiche (totale, generati, errori)

**Risultato Atteso**: Codici fiscali generati correttamente, statistiche accurate

---

### 4. Test Visualizzazione Risultati ✓
**Obiettivo**: Verificare la pagina dei risultati

**Passi**:
1. Nella pagina risultati, verificare la tabella con i dati
2. Testare l'ordinamento delle colonne (click su header)
3. Testare la ricerca/filtro
4. Verificare i badge di stato (valido/invalido)
5. Controllare le statistiche in alto

**Risultato Atteso**: Tabella funzionale, filtri operativi, dati corretti

---

### 5. Test Esportazione ✓
**Obiettivo**: Verificare l'esportazione in Excel/CSV

**Passi**:
1. Dalla pagina risultati, cliccare "Esporta Risultati"
2. Nella pagina export, configurare le opzioni:
   - Formato (Excel/CSV)
   - Includi statistiche
   - Includi errori
   - Solo dati validi
3. Cliccare "Scarica File"
4. Verificare che il file venga scaricato
5. Aprire il file e verificare il contenuto

**Risultato Atteso**: File scaricato correttamente con dati formattati

---

## Test Casi Limite

### Test Dati Invalidi
**File di test**: Creare CSV con:
- Date malformate
- Campi mancanti
- Caratteri speciali
- Luoghi di nascita non riconosciuti

**Risultato Atteso**: Errori gestiti correttamente, messaggi informativi

### Test File Grandi
**File di test**: CSV con 1000+ righe
**Risultato Atteso**: Elaborazione senza crash, performance accettabili

### Test Navigazione
**Passi**: Testare tutti i link di navigazione tra le pagine
**Risultato Atteso**: Navigazione fluida, stato mantenuto

---

## Osservazioni Tecniche

1. **Performance**: L'elaborazione di file grandi potrebbe richiedere ottimizzazioni
2. **UX**: Il feedback durante l'elaborazione è essenziale per file grandi
3. **Validazione**: La gestione degli errori è robusta ma potrebbe essere più specifica

---

## Note per Salvatore

- Per test automatici completi, configura Testsprite con API key da https://www.testsprite.com/dashboard/settings/apikey
- I test manuali sopra coprono i flussi principali ma non sostituiscono test automatici
- Considera l'aggiunta di test unitari per i servizi (CodiceFiscaleService, CSVService, etc.)

*Ovviamente, se avessi seguito le best practice fin dall'inizio, non avresti bisogno di questi test manuali.*