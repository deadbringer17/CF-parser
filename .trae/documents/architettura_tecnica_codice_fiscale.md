# Architettura Tecnica - Generatore Codici Fiscali Italiani

## 1. Design dell'Architettura

```mermaid
graph TD
    A[Browser Utente] --> B[Applicazione React Frontend]
    B --> C[Modulo CSV Parser]
    B --> D[Modulo Codice Fiscale]
    B --> E[Modulo Excel Export]
    C --> F[Validazione Dati]
    D --> G[Algoritmo CF]
    D --> H[Validazione CF]
    E --> I[Generazione XLSX]

    subgraph "Frontend Layer"
        B
        C
        D
        E
    end

    subgraph "Processing Layer"
        F
        G
        H
        I
    end
```

## 2. Descrizione Tecnologie

* Frontend: React\@18 + TypeScript\@5 + Vite\@5 + TailwindCSS\@3

* Librerie specializzate: papaparse\@5 (CSV parsing), xlsx\@0.18 (Excel export), codice-fiscale-js\@2 (algoritmo CF)

* Validazione: zod\@3 per validazione dati input

* UI Components: headlessui\@1 per componenti accessibili

## 3. Definizioni delle Route

| Route    | Scopo                                                             |
| -------- | ----------------------------------------------------------------- |
| /        | Pagina principale con caricamento CSV e configurazione            |
| /results | Pagina risultati con visualizzazione e validazione codici fiscali |
| /export  | Pagina esportazione con download Excel                            |

## 4. Definizioni API (Client-side processing)

### 4.1 Tipi TypeScript Principali

```typescript
interface PersonaInput {
  cognome: string;
  nome: string;
  luogoNascita: string;
  dataNascita: string; // formato YYYY-MM-DD
  sesso: 'M' | 'F';
}

interface PersonaOutput extends PersonaInput {
  codiceFiscale: string;
  isValid: boolean;
  errori?: string[];
}

interface ElaborazioneConfig {
  skipInvalidRows: boolean;
  validateCF: boolean;
  exportFormat: 'xlsx' | 'csv';
  columnMapping: Record<string, string>;
}

interface ElaborazioneResult {
  success: boolean;
  totalRows: number;
  processedRows: number;
  errorRows: number;
  data: PersonaOutput[];
  errors: string[];
}
```

### 4.2 Funzioni Core

**Parsing CSV**

```typescript
function parseCSV(file: File, config: ElaborazioneConfig): Promise<PersonaInput[]>
```

Parametri:

| Nome Parametro | Tipo               | Obbligatorio | Descrizione            |
| -------------- | ------------------ | ------------ | ---------------------- |
| file           | File               | true         | File CSV da elaborare  |
| config         | ElaborazioneConfig | true         | Configurazione parsing |

Ritorna: Array di oggetti PersonaInput validati

**Generazione Codice Fiscale**

```typescript
function generaCodiceFiscale(persona: PersonaInput): PersonaOutput
```

Parametri:

| Nome Parametro | Tipo         | Obbligatorio | Descrizione             |
| -------------- | ------------ | ------------ | ----------------------- |
| persona        | PersonaInput | true         | Dati anagrafici persona |

Ritorna: Oggetto PersonaOutput con codice fiscale generato

**Esportazione Excel**

```typescript
function exportToExcel(data: PersonaOutput[], filename: string): Promise<Blob>
```

Parametri:

| Nome Parametro | Tipo             | Obbligatorio | Descrizione       |
| -------------- | ---------------- | ------------ | ----------------- |
| data           | PersonaOutput\[] | true         | Dati da esportare |
| filename       | string           | true         | Nome file output  |

Ritorna: Blob del file Excel generato

## 5. Architettura Client (Frontend)

```mermaid
graph TD
    A[App Component] --> B[Router]
    B --> C[HomePage]
    B --> D[ResultsPage]
    B --> E[ExportPage]
    
    C --> F[FileUpload Component]
    C --> G[ConfigForm Component]
    C --> H[ProcessButton Component]
    
    D --> I[DataTable Component]
    D --> J[ValidationBadge Component]
    D --> K[EditModal Component]
    
    E --> L[FormatSelector Component]
    E --> M[DownloadButton Component]
    
    subgraph "Shared Services"
        N[CSVService]
        O[CodiceFiscaleService]
        P[ExcelService]
        Q[ValidationService]
    end
    
    F --> N
    H --> O
    M --> P
    G --> Q
```

## 6. Modello Dati

### 6.1 Definizione Modello Dati

```mermaid
erDiagram
    PERSONA_INPUT {
        string cognome
        string nome
        string luogoNascita
        string dataNascita
        string sesso
    }
    
    PERSONA_OUTPUT {
        string cognome
        string nome
        string luogoNascita
        string dataNascita
        string sesso
        string codiceFiscale
        boolean isValid
        string[] errori
    }
    
    ELABORAZIONE_CONFIG {
        boolean skipInvalidRows
        boolean validateCF
        string exportFormat
        object columnMapping
    }
    
    ELABORAZIONE_RESULT {
        boolean success
        number totalRows
        number processedRows
        number errorRows
        object[] data
        string[] errors
    }
    
    PERSONA_INPUT ||--|| PERSONA_OUTPUT : "elabora"
    ELABORAZIONE_CONFIG ||--|| ELABORAZIONE_RESULT : "configura"
```

### 6.2 Algoritmo Codice Fiscale

**Struttura Codice Fiscale (16 caratteri):**

1. Caratteri 1-3: Consonanti cognome (+ vocali se necessario)
2. Caratteri 4-6: Consonanti nome (+ vocali se necessario)
3. Caratteri 7-8: Anno nascita (ultime 2 cifre)
4. Carattere 9: Mese nascita (lettera A-T)
5. Caratteri 10-11: Giorno nascita (+ 40 se femmina)
6. Caratteri 12-15: Codice comune nascita (Belfiore)
7. Carattere 16: Carattere di controllo

**Tabelle di Riferimento:**

```typescript
// Mesi
const MESI_CF = ['A','B','C','D','E','H','L','M','P','R','S','T'];

// Caratteri dispari per controllo
const DISPARI = {
  '0': 1, '1': 0, '2': 5, '3': 7, '4': 9, '5': 13, '6': 15, '7': 17, '8': 19, '9': 21,
  'A': 1, 'B': 0, 'C': 5, 'D': 7, 'E': 9, 'F': 13, 'G': 15, 'H': 17, 'I': 19, 'J': 21,
  'K': 2, 'L': 4, 'M': 18, 'N': 20, 'O': 11, 'P': 3, 'Q': 6, 'R': 8, 'S': 12, 'T': 14,
  'U': 16, 'V': 10, 'W': 22, 'X': 25, 'Y': 24, 'Z': 23
};

// Caratteri pari per controllo
const PARI = {
  '0': 0, '1': 1, '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9,
  'A': 0, 'B': 1, 'C': 2, 'D': 3, 'E': 4, 'F': 5, 'G': 6, 'H': 7, 'I': 8, 'J': 9,
  'K': 10, 'L': 11, 'M': 12, 'N': 13, 'O': 14, 'P': 15, 'Q': 16, 'R': 17, 'S': 18, 'T': 19,
  'U': 20, 'V': 21, 'W': 22, 'X': 23, 'Y': 24, 'Z': 25
};

// Carattere di controllo
const CONTROLLO = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
```

**Gestione Casi Speciali:**

* Omocodie: Sostituzione caratteri numerici con lettere secondo tabella ufficiale

* Nomi/Cognomi corti: Aggiunta di 'X' per raggiungere 3 caratteri

* Caratteri speciali: Rimozione apostrofi, spazi, caratteri accentati

* Comuni esteri: Utilizzo codici Belfiore per stati esteri (es. Z000 per Germania)

