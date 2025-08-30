/**
 * ValidationService - Servizio per la validazione dei dati utilizzando Zod
 * Fornisce schemi di validazione per tutti i tipi di dati dell'applicazione
 */

import { z } from 'zod';
import { PersonaInput, PersonaOutput, ElaborazioneConfig, ValidationError, CFValidationResult } from '../../shared/types';

// Regex patterns per validazione
const PATTERNS = {
  // Data nel formato YYYY-MM-DD
  DATE: /^\d{4}-\d{2}-\d{2}$/,
  // Codice fiscale italiano (16 caratteri alfanumerici)
  CODICE_FISCALE: /^[A-Z]{6}\d{2}[A-Z]\d{2}[A-Z]\d{3}[A-Z]$/,
  // Nome e cognome (solo lettere, spazi, apostrofi, trattini)
  NOME_COGNOME: /^[A-Za-zÀ-ÿ\s'\-]{1,50}$/,
  // Luogo di nascita (lettere, spazi, apostrofi, trattini, parentesi)
  LUOGO: /^[A-Za-zÀ-ÿ\s'\-()]{1,100}$/
};

// Schema per PersonaInput
const PersonaInputSchema = z.object({
  cognome: z.string().min(1, 'Il cognome è obbligatorio'),
  nome: z.string().min(1, 'Il nome è obbligatorio'),
  luogoNascita: z.string().optional().or(z.literal('')),
  dataNascita: z.string().optional().or(z.literal('')).refine(
    (val) => !val || val === '' || PATTERNS.DATE.test(val),
    'Formato data non valido (YYYY-MM-DD)'
  ),
  sesso: z.enum(['M', 'F'], { errorMap: () => ({ message: 'Il sesso deve essere M o F' }) })
});

// Schema per PersonaOutput
const PersonaOutputSchema = z.object({
  cognome: z.string().min(1, 'Il cognome è obbligatorio'),
  nome: z.string().min(1, 'Il nome è obbligatorio'),
  luogoNascita: z.string().min(1, 'Il luogo di nascita è obbligatorio'),
  dataNascita: z.string().regex(PATTERNS.DATE, 'Formato data non valido (YYYY-MM-DD)'),
  sesso: z.enum(['M', 'F'], { errorMap: () => ({ message: 'Il sesso deve essere M o F' }) }),
  isValid: z.boolean(),
  codiceFiscale: z.string().length(16, 'Il codice fiscale deve essere di 16 caratteri'),
  errori: z.array(z.string()).optional()
});

// Schema per la configurazione di elaborazione
const ElaborazioneConfigSchema = z.object({
  skipInvalidRows: z.boolean().optional(),
  validateCF: z.boolean().optional(),
  exportFormat: z.enum(['xlsx', 'csv']).optional(),
  columnMapping: z.object({
    cognome: z.string(),
    nome: z.string(),
    luogoNascita: z.string(),
    dataNascita: z.string(),
    sesso: z.string()
  }).optional()
});

export class ValidationService {
  /**
   * Valida i dati di input di una persona
   */
  static validatePersonaInput(data: unknown): { success: boolean; data?: PersonaInput; errors?: ValidationError[] } {
    try {
      const result = PersonaInputSchema.safeParse(data);
      
      if (result.success) {
        return {
          success: true,
          data: result.data as PersonaInput
        };
      } else {
        const errors: ValidationError[] = result.error.errors.map((err, index) => ({
          field: err.path.join('.') || 'unknown',
          message: err.message,
          row: index + 1,
          value: err.message
        }));
        
        return {
          success: false,
          errors
        };
      }
    } catch (error) {
      return {
        success: false,
        errors: [{
          field: 'general',
          message: `Errore di validazione: ${error instanceof Error ? error.message : 'Errore sconosciuto'}`,
          row: 0,
          value: undefined
        }]
      };
    }
  }

  /**
   * Valida i dati di output di una persona
   */
  static validatePersonaOutput(data: unknown): { success: boolean; data?: PersonaOutput; errors?: ValidationError[] } {
    try {
      const result = PersonaOutputSchema.safeParse(data);
      
      if (result.success) {
        return {
          success: true,
          data: result.data as PersonaOutput
        };
      } else {
        const errors: ValidationError[] = result.error.errors.map((err, index) => ({
          field: err.path.join('.') || 'unknown',
          message: err.message,
          row: index + 1,
          value: err.message
        }));
        
        return {
          success: false,
          errors
        };
      }
    } catch (error) {
      return {
        success: false,
        errors: [{
          field: 'general',
          message: `Errore di validazione: ${error instanceof Error ? error.message : 'Errore sconosciuto'}`,
          row: 0,
          value: undefined
        }]
      };
    }
  }

  /**
   * Valida la configurazione di elaborazione
   */
  static validateElaborazioneConfig(data: unknown): { success: boolean; data?: ElaborazioneConfig; errors?: ValidationError[] } {
    try {
      const result = ElaborazioneConfigSchema.safeParse(data);
      
      if (result.success) {
        return {
          success: true,
          data: result.data as ElaborazioneConfig
        };
      } else {
        const errors: ValidationError[] = result.error.errors.map((err, index) => ({
          field: err.path.join('.') || 'unknown',
          message: err.message,
          row: index + 1,
          value: err.message
        }));
        
        return {
          success: false,
          errors
        };
      }
    } catch (error) {
      return {
        success: false,
        errors: [{
          field: 'general',
          message: `Errore di validazione configurazione: ${error instanceof Error ? error.message : 'Errore sconosciuto'}`,
          row: 0,
          value: undefined
        }]
      };
    }
  }

  /**
   * Valida il formato del codice fiscale
   */
  static validateCodiceFiscale(codiceFiscale: string): CFValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    if (!codiceFiscale || typeof codiceFiscale !== 'string') {
      errors.push('Codice fiscale mancante o non valido');
      return { isValid: false, errors, warnings };
    }

    const cf = codiceFiscale.toUpperCase().trim();

    if (cf.length !== 16) {
      errors.push('Il codice fiscale deve essere di 16 caratteri');
    }

    if (!PATTERNS.CODICE_FISCALE.test(cf)) {
      errors.push('Formato codice fiscale non valido');
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }

  /**
   * Sanifica una stringa rimuovendo caratteri non validi
   */
  static sanitizeString(input: string): string {
    if (!input || typeof input !== 'string') {
      return '';
    }
    return input.trim().replace(/[^A-Za-zÀ-ÿ\s'\-]/g, '');
  }

  /**
   * Normalizza una data nel formato YYYY-MM-DD
   */
  static normalizeDate(dateString: string): string | null {
    if (!dateString || typeof dateString !== 'string') {
      return null;
    }

    // Prova diversi formati di data
    const formats = [
      /^(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})$/, // YYYY-MM-DD o YYYY/MM/DD
      /^(\d{1,2})[-\/](\d{1,2})[-\/](\d{4})$/, // DD-MM-YYYY o DD/MM/YYYY
    ];

    for (const format of formats) {
      const match = dateString.match(format);
      if (match) {
        let year, month, day;
        if (match[1].length === 4) {
          // Formato YYYY-MM-DD
          [, year, month, day] = match;
        } else {
          // Formato DD-MM-YYYY
          [, day, month, year] = match;
        }
        
        const normalizedDate = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
        
        // Verifica che la data sia valida
        const date = new Date(normalizedDate);
        if (!isNaN(date.getTime())) {
          return normalizedDate;
        }
      }
    }

    return null;
  }
}