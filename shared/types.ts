/**
 * Tipi TypeScript per il Generatore di Codici Fiscali Italiani
 * Definizioni basate sull'architettura tecnica del sistema
 */

/**
 * Dati anagrafici di input per la generazione del codice fiscale
 */
export interface PersonaInput {
  cognome: string;
  nome: string;
  luogoNascita: string;
  dataNascita: string; // formato YYYY-MM-DD
  sesso: 'M' | 'F';
}

/**
 * Dati anagrafici con codice fiscale generato e validazione
 */
export interface PersonaOutput extends PersonaInput {
  codiceFiscale: string;
  isValid: boolean;
  errori?: string[];
}

/**
 * Configurazione per l'elaborazione dei dati
 */
export interface ElaborazioneConfig {
  skipInvalidRows?: boolean;
  validateCF?: boolean;
  exportFormat?: 'xlsx' | 'csv';
  columnMapping?: ColumnMapping;
}

/**
 * Risultato dell'elaborazione completa
 */
export interface ElaborazioneResult {
  success: boolean;
  totalRows: number;
  processedRows: number;
  errorRows: number;
  data: PersonaOutput[];
  errors: string[];
}

/**
 * Stato dell'applicazione per la gestione globale
 */
export interface AppState {
  currentStep: 'upload' | 'processing' | 'results' | 'export';
  csvData: PersonaInput[];
  processedData: PersonaOutput[];
  config: ElaborazioneConfig;
  columnMapping?: ColumnMapping;
  isProcessing: boolean;
  error?: string;
}

/**
 * Configurazione di mappatura colonne CSV
 */
export interface ColumnMapping {
  cognome: string;
  nome: string;
  luogoNascita: string;
  dataNascita: string;
  sesso: string;
}

/**
 * Opzioni per l'esportazione Excel
 */
export interface ExportOptions {
  format: 'excel' | 'xlsx' | 'csv' | 'cf_only';
  includeStats: boolean;
  includeErrors: boolean;
  onlyGenerated: boolean;
  onlyValid: boolean;
  filename?: string;
  includeOriginalData?: boolean;
  includeValidationInfo?: boolean;
  sheetName?: string;
}

/**
 * Errore di validazione per singola riga
 */
export interface ValidationError {
  row: number;
  field: string;
  message: string;
  value: any;
}

/**
 * Risultato della validazione di un singolo codice fiscale
 */
export interface CFValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

/**
 * Costanti per l'algoritmo del codice fiscale
 */
export const CF_CONSTANTS = {
  MESI: ['A', 'B', 'C', 'D', 'E', 'H', 'L', 'M', 'P', 'R', 'S', 'T'] as const,
  DISPARI: {
    '0': 1, '1': 0, '2': 5, '3': 7, '4': 9, '5': 13, '6': 15, '7': 17, '8': 19, '9': 21,
    'A': 1, 'B': 0, 'C': 5, 'D': 7, 'E': 9, 'F': 13, 'G': 15, 'H': 17, 'I': 19, 'J': 21,
    'K': 2, 'L': 4, 'M': 18, 'N': 20, 'O': 11, 'P': 3, 'Q': 6, 'R': 8, 'S': 12, 'T': 14,
    'U': 16, 'V': 10, 'W': 22, 'X': 25, 'Y': 24, 'Z': 23
  } as const,
  PARI: {
    '0': 0, '1': 1, '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9,
    'A': 0, 'B': 1, 'C': 2, 'D': 3, 'E': 4, 'F': 5, 'G': 6, 'H': 7, 'I': 8, 'J': 9,
    'K': 10, 'L': 11, 'M': 12, 'N': 13, 'O': 14, 'P': 15, 'Q': 16, 'R': 17, 'S': 18, 'T': 19,
    'U': 20, 'V': 21, 'W': 22, 'X': 23, 'Y': 24, 'Z': 25
  } as const,
  CONTROLLO: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' as const
} as const;

/**
 * Tipo per i mesi del codice fiscale
 */
export type MeseCF = typeof CF_CONSTANTS.MESI[number];

/**
 * Tipo per il sesso
 */
export type Sesso = 'M' | 'F';

/**
 * Tipo per i formati di esportazione supportati
 */
export type ExportFormat = 'xlsx' | 'csv';