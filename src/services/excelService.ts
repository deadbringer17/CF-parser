/**
 * ExcelService - Servizio per l'esportazione di dati in formato Excel
 * Utilizza la libreria xlsx per generare file Excel formattati
 */

import * as XLSX from 'xlsx';
import { PersonaOutput, ExportOptions } from '../../shared/types';

export class ExcelService {
  /**
   * Esporta i dati in formato Excel
   */
  static async exportToExcel(
    data: PersonaOutput[], 
    options: ExportOptions = {
      filename: 'codici_fiscali',
      includeOriginalData: true,
      includeValidationInfo: true,
      sheetName: 'Codici Fiscali',
      format: 'xlsx',
      includeStats: true,
      includeErrors: true,
      onlyGenerated: false,
      onlyValid: false
    }
  ): Promise<Blob> {
    try {
      // Crea un nuovo workbook
      const workbook = XLSX.utils.book_new();
      
      // Prepara i dati per l'esportazione
      const exportData = this.prepareDataForExport(data, options);
      
      // Crea il worksheet
      const worksheet = XLSX.utils.json_to_sheet(exportData);
      
      // Applica formattazione
      this.applyFormatting(worksheet, exportData);
      
      // Aggiunge il worksheet al workbook
      XLSX.utils.book_append_sheet(workbook, worksheet, options.sheetName);
      
      // Aggiunge un foglio di statistiche se ci sono dati
      if (data.length > 0) {
        const statsSheet = this.createStatsSheet(data);
        XLSX.utils.book_append_sheet(workbook, statsSheet, 'Statistiche');
      }
      
      // Genera il file Excel
      const excelBuffer = XLSX.write(workbook, {
        bookType: 'xlsx',
        type: 'array',
        compression: true
      });
      
      // Crea e restituisce il Blob
      return new Blob([excelBuffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      });
      
    } catch (error) {
      throw new Error(`Errore durante l'esportazione Excel: ${error instanceof Error ? error.message : 'Errore sconosciuto'}`);
    }
  }

  /**
   * Prepara i dati per l'esportazione basandosi sulle opzioni
   */
  private static prepareDataForExport(data: PersonaOutput[], options: ExportOptions): any[] {
    return data.map((persona, index) => {
      const exportRow: any = {
        'N.': index + 1
      };
      
      // Dati originali
      if (options.includeOriginalData) {
        exportRow['Cognome'] = persona.cognome;
        exportRow['Nome'] = persona.nome;
        exportRow['Luogo di Nascita'] = persona.luogoNascita;
        exportRow['Data di Nascita'] = persona.dataNascita;
        exportRow['Sesso'] = persona.sesso;
      }
      
      // Codice fiscale generato
      exportRow['Codice Fiscale'] = persona.codiceFiscale;
      
      // Informazioni di validazione
      if (options.includeValidationInfo) {
        exportRow['Valido'] = persona.isValid ? 'SÌ' : 'NO';
        exportRow['Errori'] = persona.errori ? persona.errori.join('; ') : '';
      }
      
      return exportRow;
    });
  }

  /**
   * Applica formattazione al worksheet
   */
  private static applyFormatting(worksheet: XLSX.WorkSheet, data: any[]): void {
    if (!data.length) return;
    
    // Calcola il range dei dati
    const range = XLSX.utils.decode_range(worksheet['!ref'] || 'A1');
    
    // Imposta larghezza colonne
    const columnWidths = this.calculateColumnWidths(data);
    worksheet['!cols'] = columnWidths;
    
    // Applica stili alle celle (limitato in xlsx, ma possiamo impostare alcuni formati)
    for (let row = range.s.r; row <= range.e.r; row++) {
      for (let col = range.s.c; col <= range.e.c; col++) {
        const cellAddress = XLSX.utils.encode_cell({ r: row, c: col });
        const cell = worksheet[cellAddress];
        
        if (cell) {
          // Header row (prima riga)
          if (row === 0) {
            cell.s = {
              font: { bold: true },
              fill: { fgColor: { rgb: '2563eb' } },
              alignment: { horizontal: 'center' }
            };
          }
          
          // Colonna codice fiscale
          const headers = Object.keys(data[0]);
          if (headers[col] === 'Codice Fiscale') {
            cell.s = {
              font: { name: 'Courier New', sz: 12 },
              alignment: { horizontal: 'center' }
            };
          }
          
          // Colonna validazione
          if (headers[col] === 'Valido' && row > 0) {
            const isValid = cell.v === 'SÌ';
            cell.s = {
              font: { 
                color: { rgb: isValid ? '16a34a' : 'dc2626' },
                bold: true
              },
              alignment: { horizontal: 'center' }
            };
          }
        }
      }
    }
    
    // Imposta filtri automatici
    worksheet['!autofilter'] = { ref: worksheet['!ref'] || 'A1' };
  }

  /**
   * Calcola la larghezza ottimale delle colonne
   */
  private static calculateColumnWidths(data: any[]): XLSX.ColInfo[] {
    if (!data.length) return [];
    
    const headers = Object.keys(data[0]);
    const widths: XLSX.ColInfo[] = [];
    
    headers.forEach((header, index) => {
      let maxWidth = header.length;
      
      // Trova la larghezza massima per questa colonna
      data.forEach(row => {
        const cellValue = String(row[header] || '');
        maxWidth = Math.max(maxWidth, cellValue.length);
      });
      
      // Imposta larghezza con limiti ragionevoli
      const width = Math.min(Math.max(maxWidth + 2, 10), 50);
      widths.push({ wch: width });
    });
    
    return widths;
  }

  /**
   * Crea un foglio di statistiche
   */
  private static createStatsSheet(data: PersonaOutput[]): XLSX.WorkSheet {
    const totalRecords = data.length;
    const validRecords = data.filter(p => p.isValid).length;
    const invalidRecords = totalRecords - validRecords;
    const successRate = totalRecords > 0 ? ((validRecords / totalRecords) * 100).toFixed(2) : '0';
    
    // Raccoglie statistiche sugli errori
    const errorStats = new Map<string, number>();
    data.forEach(persona => {
      if (persona.errori) {
        persona.errori.forEach(errore => {
          errorStats.set(errore, (errorStats.get(errore) || 0) + 1);
        });
      }
    });
    
    // Statistiche per sesso
    const sexStats = {
      M: data.filter(p => p.sesso === 'M').length,
      F: data.filter(p => p.sesso === 'F').length
    };
    
    // Statistiche per anno di nascita
    const yearStats = new Map<string, number>();
    data.forEach(persona => {
      const year = persona.dataNascita.substring(0, 4);
      yearStats.set(year, (yearStats.get(year) || 0) + 1);
    });
    
    const statsData = [
      { 'Statistica': 'RIEPILOGO GENERALE', 'Valore': '' },
      { 'Statistica': 'Totale record elaborati', 'Valore': totalRecords },
      { 'Statistica': 'Codici fiscali validi', 'Valore': validRecords },
      { 'Statistica': 'Codici fiscali con errori', 'Valore': invalidRecords },
      { 'Statistica': 'Tasso di successo (%)', 'Valore': successRate + '%' },
      { 'Statistica': '', 'Valore': '' },
      { 'Statistica': 'DISTRIBUZIONE PER SESSO', 'Valore': '' },
      { 'Statistica': 'Maschi', 'Valore': sexStats.M },
      { 'Statistica': 'Femmine', 'Valore': sexStats.F },
      { 'Statistica': '', 'Valore': '' },
      { 'Statistica': 'ERRORI PIÙ COMUNI', 'Valore': '' }
    ];
    
    // Aggiunge i primi 5 errori più comuni
    Array.from(errorStats.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .forEach(([errore, count]) => {
        statsData.push({
          'Statistica': errore,
          'Valore': count
        });
      });
    
    // Aggiunge statistiche per anno di nascita (top 5)
    if (yearStats.size > 0) {
      statsData.push({ 'Statistica': '', 'Valore': '' });
      statsData.push({ 'Statistica': 'ANNI DI NASCITA PIÙ COMUNI', 'Valore': '' });
      
      Array.from(yearStats.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .forEach(([year, count]) => {
          statsData.push({
            'Statistica': `Anno ${year}`,
            'Valore': count
          });
        });
    }
    
    const worksheet = XLSX.utils.json_to_sheet(statsData);
    
    // Formattazione per il foglio statistiche
    worksheet['!cols'] = [
      { wch: 30 }, // Colonna Statistica
      { wch: 15 }  // Colonna Valore
    ];
    
    return worksheet;
  }

  /**
   * Esporta solo i codici fiscali in un formato semplice
   */
  static async exportCodiciFiscaliOnly(data: PersonaOutput[], filename: string = 'codici_fiscali_semplice'): Promise<Blob> {
    const simpleData = data.map((persona, index) => ({
      'N.': index + 1,
      'Cognome': persona.cognome,
      'Nome': persona.nome,
      'Codice Fiscale': persona.codiceFiscale
    }));
    
    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.json_to_sheet(simpleData);
    
    // Formattazione semplice
    worksheet['!cols'] = [
      { wch: 5 },  // N.
      { wch: 20 }, // Cognome
      { wch: 20 }, // Nome
      { wch: 18 }  // Codice Fiscale
    ];
    
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Codici Fiscali');
    
    const excelBuffer = XLSX.write(workbook, {
      bookType: 'xlsx',
      type: 'array'
    });
    
    return new Blob([excelBuffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    });
  }

  /**
   * Esporta in formato CSV come alternativa
   */
  static exportToCSV(data: PersonaOutput[], includeHeaders: boolean = true): Blob {
    const csvData = data.map(persona => [
      persona.cognome,
      persona.nome,
      persona.luogoNascita,
      persona.dataNascita,
      persona.sesso,
      persona.codiceFiscale,
      persona.isValid ? 'VALIDO' : 'INVALIDO',
      persona.errori ? persona.errori.join('; ') : ''
    ]);
    
    if (includeHeaders) {
      csvData.unshift([
        'Cognome',
        'Nome',
        'Luogo di Nascita',
        'Data di Nascita',
        'Sesso',
        'Codice Fiscale',
        'Stato',
        'Errori'
      ]);
    }
    
    const csvContent = csvData
      .map(row => row.map(field => `"${String(field).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    
    return new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  }

  /**
   * Genera un nome file con timestamp
   */
  static generateFilename(baseName: string, extension: string = 'xlsx'): string {
    const now = new Date();
    const timestamp = now.toISOString().slice(0, 19).replace(/[T:]/g, '_');
    return `${baseName}_${timestamp}.${extension}`;
  }

  /**
   * Scarica automaticamente un file
   */
  static downloadFile(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
}