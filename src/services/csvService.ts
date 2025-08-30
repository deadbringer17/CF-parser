/**
 * CSVService - Servizio per il parsing e la validazione di file CSV
 * Utilizza papaparse per l'elaborazione dei dati CSV
 */

import Papa from 'papaparse';
import { PersonaInput, ElaborazioneConfig, ValidationError, ColumnMapping } from '../../shared/types';

export class CSVService {
  /**
   * Parsa un file CSV e restituisce un array di PersonaInput validati
   */
  static async parseCSV(file: File, config: ElaborazioneConfig): Promise<{
    data: PersonaInput[];
    errors: ValidationError[];
    totalRows: number;
  }> {
    return new Promise((resolve, reject) => {
      const errors: ValidationError[] = [];
      const validData: PersonaInput[] = [];
      let totalRows = 0;
      const startTime = Date.now();
      
      console.log('🔄 [CSV SERVICE] Inizio parsing CSV', { 
        fileName: file.name, 
        size: `${(file.size / 1024 / 1024).toFixed(2)}MB`,
        columnMapping: config.columnMapping 
      });

      Papa.parse(file as any, {
        header: true,
        skipEmptyLines: true,
        transformHeader: (header: string) => {
          // Normalizza i nomi delle colonne rimuovendo spazi e caratteri speciali
          return header.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
        },
        step: (result: Papa.ParseStepResult<any>, parser: Papa.Parser) => {
          if (result.errors && result.errors.length > 0) {
            console.warn('🔄 [CSV SERVICE] Errori nel parsing della riga:', result.errors);
            return;
          }
          
          totalRows++;
          
          // Log progresso ogni 500 righe
          if (totalRows % 500 === 0) {
            const elapsed = Date.now() - startTime;
            console.log(`🔄 [CSV SERVICE] Progresso parsing: ${totalRows} righe processate in ${elapsed}ms`);
          }
          
          // Limita il numero di righe elaborate per evitare timeout
          if (totalRows > 50000) {
            console.warn('🔄 [CSV SERVICE] Raggiunto limite massimo di 50.000 righe. Parsing interrotto.');
            parser.abort();
            reject(new Error('File troppo grande: massimo 50.000 righe supportate'));
            return;
          }
          
          // Pausa ogni 1000 righe per non bloccare l'UI
          if (totalRows % 1000 === 0) {
            setTimeout(() => {}, 0);
          }
          
          try {
            const mappedData = CSVService.mapRowData(result.data, config.columnMapping, totalRows);
            const validationResult = CSVService.validateRowData(mappedData, totalRows);
            
            if (validationResult.isValid) {
              validData.push(mappedData);
            } else {
              errors.push(...validationResult.errors);
              
              // Se configurato per saltare righe invalide, continua
              if (!config.skipInvalidRows) {
                parser.abort();
                reject(new Error(`Errore di validazione alla riga ${totalRows}: ${validationResult.errors.map(e => e.message).join(', ')}`));
                return;
              }
            }
          } catch (error) {
            const validationError: ValidationError = {
              row: totalRows,
              field: 'general',
              message: error instanceof Error ? error.message : 'Errore sconosciuto durante il parsing',
              value: result.data
            };
            errors.push(validationError);
            
            if (!config.skipInvalidRows) {
              parser.abort();
              reject(error);
              return;
            }
          }
        },
        complete: () => {
          const elapsed = Date.now() - startTime;
          console.log('✅ [CSV SERVICE] Parsing CSV completato', {
            totalRows,
            validRows: validData.length,
            invalidRows: totalRows - validData.length,
            successRate: `${((validData.length / totalRows) * 100).toFixed(1)}%`,
            totalTime: `${elapsed}ms`,
            avgTimePerRow: `${(elapsed / totalRows).toFixed(2)}ms`
          });
          
          resolve({
            data: validData,
            errors,
            totalRows
          });
        },
        error: (error) => {
          const elapsed = Date.now() - startTime;
          console.error('❌ [CSV SERVICE] Errore durante il parsing del CSV:', {
            error: error.message,
            totalTime: `${elapsed}ms`,
            rowsProcessed: totalRows
          });
          reject(new Error(`Errore durante il parsing del CSV: ${error.message}`));
        }

      });
    });
  }

  /**
   * Mappa i dati di una riga CSV utilizzando la configurazione di mappatura
   */
  private static mapRowData(rowData: any, columnMapping: ColumnMapping, rowNumber: number): PersonaInput {
    const mappedData: Partial<PersonaInput> = {};
    
    // Mappa ogni campo richiesto
    for (const [targetField, sourceColumn] of Object.entries(columnMapping)) {
      const normalizedColumn = sourceColumn.toLowerCase().replace(/[^a-z0-9]/g, '');
      const value = rowData[normalizedColumn];
      
      if (value !== undefined && value !== null && value !== '') {
        if (targetField === 'sesso') {
          const sexValue = String(value).trim().toUpperCase();
          mappedData[targetField] = (sexValue === 'M' || sexValue === 'F') ? sexValue : 'M';
        } else {
          mappedData[targetField as keyof PersonaInput] = String(value).trim() as any;
        }
      }
    }

    // Verifica che tutti i campi obbligatori siano presenti
    const requiredFields: (keyof PersonaInput)[] = ['cognome', 'nome', 'sesso'];
    for (const field of requiredFields) {
      if (!mappedData[field]) {
        throw new Error(`Campo obbligatorio mancante: ${field}`);
      }
    }

    // Imposta valori di default per campi opzionali se mancanti
    if (!mappedData.luogoNascita) {
      mappedData.luogoNascita = '';
    }
    if (!mappedData.dataNascita) {
      mappedData.dataNascita = '';
    }

    return mappedData as PersonaInput;
  }

  /**
   * Valida i dati di una singola riga
   */
  private static validateRowData(data: PersonaInput, rowNumber: number): {
    isValid: boolean;
    errors: ValidationError[];
  } {
    const errors: ValidationError[] = [];

    // Validazione cognome
    if (!data.cognome || data.cognome.length < 2) {
      errors.push({
        row: rowNumber,
        field: 'cognome',
        message: 'Il cognome deve contenere almeno 2 caratteri',
        value: data.cognome
      });
    }

    // Validazione nome
    if (!data.nome || data.nome.length < 2) {
      errors.push({
        row: rowNumber,
        field: 'nome',
        message: 'Il nome deve contenere almeno 2 caratteri',
        value: data.nome
      });
    }

    // Validazione data di nascita (opzionale)
    if (data.dataNascita && data.dataNascita.trim() !== '') {
      if (!CSVService.isValidDate(data.dataNascita)) {
        errors.push({
          row: rowNumber,
          field: 'dataNascita',
          message: 'La data di nascita deve essere nel formato YYYY-MM-DD o DD/MM/YYYY',
          value: data.dataNascita
        });
      } else {
        // Normalizza la data nel formato YYYY-MM-DD
        data.dataNascita = CSVService.normalizeDate(data.dataNascita);
      }
    }

    // Validazione sesso
    if (!['M', 'F', 'm', 'f'].includes(data.sesso)) {
      errors.push({
        row: rowNumber,
        field: 'sesso',
        message: 'Il sesso deve essere M o F',
        value: data.sesso
      });
    } else {
      // Normalizza il sesso in maiuscolo
      data.sesso = data.sesso.toUpperCase() as 'M' | 'F';
    }

    // Validazione luogo di nascita (opzionale)
    if (data.luogoNascita && data.luogoNascita.trim() !== '' && data.luogoNascita.length < 2) {
      errors.push({
        row: rowNumber,
        field: 'luogoNascita',
        message: 'Il luogo di nascita deve contenere almeno 2 caratteri',
        value: data.luogoNascita
      });
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Verifica se una stringa rappresenta una data valida
   */
  private static isValidDate(dateString: string): boolean {
    if (!dateString) return false;

    // Supporta formati YYYY-MM-DD e DD/MM/YYYY
    const isoFormat = /^\d{4}-\d{2}-\d{2}$/;
    const italianFormat = /^\d{2}\/\d{2}\/\d{4}$/;

    if (!isoFormat.test(dateString) && !italianFormat.test(dateString)) {
      return false;
    }

    const date = new Date(CSVService.normalizeDate(dateString));
    return date instanceof Date && !isNaN(date.getTime()) && date.getFullYear() > 1900 && date.getFullYear() < 2100;
  }

  /**
   * Normalizza una data nel formato YYYY-MM-DD
   */
  private static normalizeDate(dateString: string): string {
    // Se è già nel formato ISO, restituisce così com'è
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
      return dateString;
    }

    // Se è nel formato DD/MM/YYYY, converte in YYYY-MM-DD
    if (/^\d{2}\/\d{2}\/\d{4}$/.test(dateString)) {
      const [day, month, year] = dateString.split('/');
      return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
    }

    throw new Error(`Formato data non supportato: ${dateString}`);
  }

  /**
   * Rileva automaticamente la mappatura delle colonne basandosi sui nomi delle colonne
   */
  static detectColumnMapping(headers: string[]): ColumnMapping {
    console.log('🔄 [CSV SERVICE] Inizio rilevamento mapping colonne', { originalHeaders: headers });
    
    const normalizedHeaders = headers.map(h => h.toLowerCase().replace(/[^a-z0-9]/g, ''));
    console.log('🔄 [CSV SERVICE] Headers normalizzati', { normalizedHeaders });
    
    const mapping: ColumnMapping = {
      cognome: '',
      nome: '',
      luogoNascita: '',
      dataNascita: '',
      sesso: ''
    };

    // Mappatura intelligente basata su parole chiave con priorità
    const patterns = {
      // Ordine di priorità: campi più specifici prima
      cognome: ['cognome', 'surname', 'lastname', 'family'],
      nome: ['nome', 'name', 'firstname', 'given'],
      luogoNascita: ['luogonascita', 'luogo_nascita', 'luogo', 'birthplace', 'place', 'citta', 'comune'],
      dataNascita: ['datanascita', 'data_nascita', 'data', 'birthdate', 'birth', 'date'],
      sesso: ['sesso', 'genere', 'sex', 'gender', 'm/f']
    };

    console.log('🔄 [CSV SERVICE] Pattern di ricerca', { patterns });

    // Traccia le colonne già utilizzate per evitare duplicati
    const usedHeaders = new Set<string>();

    for (const [field, keywords] of Object.entries(patterns)) {
      console.log(`🔄 [CSV SERVICE] Cercando campo '${field}' con keywords:`, keywords);
      
      let bestMatch = '';
      let bestScore = 0;
      
      for (let i = 0; i < normalizedHeaders.length; i++) {
        const header = normalizedHeaders[i];
        const originalHeader = headers[i];
        
        // Salta se questa colonna è già stata utilizzata
        if (usedHeaders.has(originalHeader)) {
          continue;
        }
        
        // Calcola il punteggio di corrispondenza
        for (const keyword of keywords) {
          let score = 0;
          if (header === keyword) {
            score = 100; // Corrispondenza esatta
          } else if (header.includes(keyword)) {
            score = 50; // Corrispondenza parziale
          }
          
          if (score > bestScore) {
            bestScore = score;
            bestMatch = originalHeader;
          }
        }
      }
      
      if (bestMatch) {
        mapping[field as keyof ColumnMapping] = bestMatch;
        usedHeaders.add(bestMatch);
        console.log(`✅ [CSV SERVICE] Campo '${field}' mappato su colonna '${bestMatch}' (score: ${bestScore})`);
      } else {
        console.warn(`⚠️ [CSV SERVICE] Campo '${field}' NON TROVATO nelle colonne disponibili`);
      }
    }

    console.log('🔄 [CSV SERVICE] Mapping finale completato', { mapping });
    return mapping;
  }

  /**
   * Valida un file CSV prima del parsing completo
   */
  static async validateCSVFile(file: File): Promise<{
    isValid: boolean;
    errors: string[];
    headers: string[];
    sampleRows: number;
  }> {
    return new Promise((resolve) => {
      const startTime = Date.now();
      console.log('🔄 [CSV SERVICE] Inizio validazione CSV', {
        fileName: file.name,
        size: `${(file.size / 1024 / 1024).toFixed(2)}MB`,
        type: file.type
      });
      
      const errors: string[] = [];
      let headers: string[] = [];
      let sampleRows = 0;
      let isFirstRow = true;

      // Controlla dimensione file (max 50MB)
      if (file.size > 50 * 1024 * 1024) {
        console.warn('❌ [CSV SERVICE] File troppo grande:', { size: file.size, maxSize: 50 * 1024 * 1024 });
        errors.push('Il file è troppo grande (massimo 50MB)');
      }

      // Controlla estensione
      if (!file.name.toLowerCase().endsWith('.csv')) {
        console.warn('❌ [CSV SERVICE] Formato file non supportato:', { fileName: file.name });
        errors.push('Il file deve avere estensione .csv');
      }

      console.log('🔄 [CSV SERVICE] Inizio parsing preliminare (prime 10 righe)');
      
      Papa.parse(file as any, {
        header: false,
        preview: 10,
        skipEmptyLines: true,
        step: (result: Papa.ParseStepResult<string[]>, parser: Papa.Parser) => {
          if (isFirstRow) {
            headers = result.data;
            isFirstRow = false;
            console.log('🔄 [CSV SERVICE] Headers rilevati:', { headers, count: headers.length });
            
            if (headers.length < 5) {
              console.warn('❌ [CSV SERVICE] Colonne insufficienti:', { found: headers.length, required: 5 });
              errors.push('Il file deve contenere almeno 5 colonne');
            }
            
            // Interrompi immediatamente dopo aver rilevato gli header
            console.log('🔄 [CSV SERVICE] Header rilevati, interrompo parsing preliminare');
            parser.abort();
          } else {
            sampleRows++;
            // Backup: ferma il parsing se per qualche motivo continuasse
            if (sampleRows >= 3) {
              console.log('🔄 [CSV SERVICE] Limite righe campione raggiunto, interrompo validazione');
              parser.abort();
            }
          }
        },
        complete: () => {
          const elapsed = Date.now() - startTime;
          const isValid = errors.length === 0;
          
          console.log(`${isValid ? '✅' : '❌'} [CSV SERVICE] Validazione completata`, {
            isValid,
            errors: errors.length,
            headers: headers.length,
            sampleRows,
            totalTime: `${elapsed}ms`
          });
          
          resolve({
            isValid,
            errors,
            headers,
            sampleRows
          });
        },
        error: (error) => {
          const elapsed = Date.now() - startTime;
          console.error('❌ [CSV SERVICE] Errore durante validazione:', {
            error: error.message,
            totalTime: `${elapsed}ms`
          });
          
          errors.push(`Errore nella lettura del file: ${error.message}`);
          resolve({
            isValid: false,
            errors,
            headers,
            sampleRows
          });
        }
      });
    });
  }
}