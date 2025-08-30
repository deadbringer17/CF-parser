/**
 * CodiceFiscaleService - Servizio per la generazione e validazione di codici fiscali italiani
 * Implementa l'algoritmo ufficiale con gestione di casi speciali e omocodie
 */

import { PersonaInput, PersonaOutput, CFValidationResult, CF_CONSTANTS } from '../../shared/types';

/**
 * Codici Belfiore per i comuni italiani (campione rappresentativo)
 * In un'implementazione completa, questi dovrebbero essere caricati da un database
 */
const CODICI_BELFIORE: Record<string, string> = {
  // Principali città italiane
  'ROMA': 'H501',
  'MILANO': 'F205',
  'NAPOLI': 'F839',
  'TORINO': 'L219',
  'PALERMO': 'G273',
  'GENOVA': 'D969',
  'BOLOGNA': 'A944',
  'FIRENZE': 'D612',
  'BARI': 'A662',
  'CATANIA': 'C351',
  'VENEZIA': 'L736',
  'VERONA': 'L781',
  'MESSINA': 'F158',
  'PADOVA': 'G224',
  'TRIESTE': 'L424',
  'BRESCIA': 'B157',
  'PRATO': 'G999',
  'TARANTO': 'L049',
  'MODENA': 'F257',
  'REGGIO CALABRIA': 'H224',
  'REGGIO EMILIA': 'H223',
  'PERUGIA': 'G478',
  'LIVORNO': 'E625',
  'RAVENNA': 'H199',
  'CAGLIARI': 'B354',
  'FOGGIA': 'D643',
  'RIMINI': 'H294',
  'SALERNO': 'H703',
  'FERRARA': 'D548',
  'SASSARI': 'I452',
  
  // Comuni Siciliani - Provincia di Agrigento
  'AGRIGENTO': 'A089',
  'ALESSANDRIA DELLA ROCCA': 'A184',
  'ARAGONA': 'A351',
  'BIVONA': 'A895',
  'BURGIO': 'B276',
  'CALAMONACI': 'B387',
  'CALTABELLOTTA': 'B430',
  'CAMASTRA': 'B461',
  'CAMMARATA': 'B490',
  'CAMPOBELLO DI LICATA': 'B522',
  'CANICATTI': 'B602',
  'CASTELTERMINI': 'C323',
  'CASTROFILIPPO': 'C340',
  'CATTOLICA ERACLEA': 'C357',
  'CIANCIANA': 'C479',
  'COMITINI': 'C927',
  'FAVARA': 'D514',
  'GROTTE': 'E210',
  'JOPPOLO GIANCAXIO': 'E389',
  'LAMPEDUSA E LINOSA': 'E430',
  'LICATA': 'E573',
  'LUCCA SICULA': 'E715',
  'MENFI': 'F127',
  'MONTALLEGRO': 'F402',
  'MONTEVAGO': 'F656',
  'NARO': 'F847',
  'PALMA DI MONTECHIARO': 'G283',
  'PORTO EMPEDOCLE': 'G902',
  'RACALMUTO': 'H148',
  'RAFFADALI': 'H159',
  'RAVANUSA': 'H198',
  'REALMONTE': 'H207',
  'RIBERA': 'H267',
  'SAMBUCA DI SICILIA': 'H742',
  'SAN BIAGIO PLATANI': 'H781',
  'SAN GIOVANNI GEMINI': 'H915',
  'SANTA ELISABETTA': 'I185',
  'SANTA MARGHERITA DI BELICE': 'I224',
  'SANTO STEFANO QUISQUINA': 'I369',
  'SCIACCA': 'I533',
  'SICULIANA': 'I723',
  'VILLAFRANCA SICULA': 'L945',
  
  // Comuni Siciliani - Provincia di Caltanissetta
  'ACQUAVIVA PLATANI': 'A048',
  'BOMPENSIERE': 'A957',
  'BUTERA': 'B302',
  'CALTANISSETTA': 'B429',
  'CAMPOFRANCO': 'B527',
  'DELIA': 'D267',
  'GELA': 'D960',
  'MARIANOPOLI': 'E949',
  'MAZZARINO': 'F061',
  'MILENA': 'F207',
  'MONTEDORO': 'F484',
  'MUSSOMELI': 'F830',
  'NISCEMI': 'F899',
  'RESUTTANO': 'H247',
  'RIESI': 'H284',
  'SAN CATALDO': 'H800',
  'SANTA CATERINA VILLARMOSA': 'I170',
  'SERRADIFALCO': 'I647',
  'SOMMATINO': 'I829',
  'SUTERA': 'L017',
  'VALLELUNGA PRATAMENO': 'L610',
  'VILLALBA': 'L940',
  
  // Comuni Siciliani - Provincia di Ragusa
  'ACATE': 'A014',
  'CHIARAMONTE GULFI': 'C612',
  'COMISO': 'C927',
  'GIARRATANA': 'E015',
  'ISPICA': 'E366',
  'MODICA': 'F258',
  'MONTEROSSO ALMO': 'F606',
  'POZZALLO': 'G953',
  'RAGUSA': 'H163',
  'SANTA CROCE CAMERINA': 'I178',
  'SCICLI': 'I535',
  'VITTORIA': 'M088',
  
  // Comuni Siciliani - Provincia di Siracusa
  'AUGUSTA': 'A494',
  'AVOLA': 'A522',
  'BUCCHERI': 'B237',
  'BUSCEMI': 'B286',
  'CANICATTINI BAGNI': 'B604',
  'CARLENTINI': 'B787',
  'CASSARO': 'C007',
  'FERLA': 'D540',
  'FLORIDIA': 'D636',
  'FRANCOFONTE': 'D769',
  'LENTINI': 'E532',
  'MELILLI': 'F108',
  'NOTO': 'F943',
  'PACHINO': 'G211',
  'PALAZZOLO ACREIDE': 'G267',
  'PORTOPALO DI CAPO PASSERO': 'G919',
  'PRIOLO GARGALLO': 'H072',
  'ROSOLINI': 'H574',
  'SIRACUSA': 'I754',
  'SOLARINO': 'I785',
  'SORTINO': 'I864',
  
  // Comuni Siciliani - Provincia di Enna
  'AGIRA': 'A089',
  'AIDONE': 'A092',
  'ASSORO': 'A479',
  'BARRAFRANCA': 'A665',
  'CALASCIBETTA': 'B387',
  'CATENANUOVA': 'C353',
  'CENTURIPE': 'C469',
  'CERAMI': 'C480',
  'ENNA': 'C342',
  'GAGLIANO CASTELFERRATO': 'D851',
  'KORE': 'E489',
  'LEONFORTE': 'E537',
  'NICOSIA': 'F892',
  'NISSORIA': 'F900',
  'PIAZZA ARMERINA': 'G580',
  'PIETRAPERZIA': 'G627',
  'REGALBUTO': 'H211',
  'SPERLINGA': 'I891',
  'TROINA': 'L448',
  'VALGUARNERA CAROPEPE': 'L580',
  'VILLAROSA': 'M012',
  
  // Comuni Siciliani - Provincia di Trapani
  'ALCAMO': 'A176',
  'BUSETO PALIZZOLO': 'B287',
  'CALATAFIMI SEGESTA': 'B405',
  'CAMPOBELLO DI MAZARA': 'B521',
  'CASTELLAMMARE DEL GOLFO': 'C127',
  'CASTELVETRANO': 'C286',
  'CUSTONACI': 'D229',
  'ERICE': 'D423',
  'FAVIGNANA': 'D518',
  'GIBELLINA': 'E024',
  'MARSALA': 'E974',
  'MAZARA DEL VALLO': 'F061',
  'MISILISCEMI': 'F244',
  'PACECO': 'G208',
  'PANTELLERIA': 'G315',
  'PARTANNA': 'G347',
  'POGGIOREALE': 'G761',
  'SALAPARUTA': 'H689',
  'SALEMI': 'H709',
  'SAN VITO LO CAPO': 'I407',
  'SANTA NINFA': 'I304',
  'TRAPANI': 'L331',
  'VALDERICE': 'L557',
  'VITA': 'M082',
  
  // Altri comuni siciliani importanti
  'ACIREALE': 'A028',
  'ADRANO': 'A062',
  'BAGHERIA': 'A546',
  'BARCELLONA POZZO DI GOTTO': 'A629',
  'BELPASSO': 'A767',
  'BIANCAVILLA': 'A843',
  'BRONTE': 'B201',
  'CALTAGIRONE': 'B428',
  'CEFALU': 'C421',
  'CORLEONE': 'D006',
  'GIARRE': 'E017',
  'MILAZZO': 'F206',
  'MONREALE': 'F376',
  'PALAGONIA': 'G250',
  'PARTINICO': 'G348',
  'PATTI': 'G384',
  'RANDAZZO': 'H175',
  'RIPOSTO': 'H319',
  'TAORMINA': 'L042',
  'TERMINI IMERESE': 'L112',
  'TERRASINI': 'L125',
  
  // Stati esteri (esempi)
  'GERMANIA': 'Z112',
  'FRANCIA': 'Z110',
  'SPAGNA': 'Z131',
  'SVIZZERA': 'Z133',
  'AUSTRIA': 'Z101',
  'BELGIO': 'Z102',
  'OLANDA': 'Z126',
  'REGNO UNITO': 'Z114',
  'STATI UNITI': 'Z404',
  'CANADA': 'Z401',
  'AUSTRALIA': 'Z601',
  'BRASILE': 'Z505',
  'ARGENTINA': 'Z501'
};

/**
 * Tabella per la gestione delle omocodie
 */
const OMOCODIA_TABLE: Record<string, string> = {
  '0': 'L', '1': 'M', '2': 'N', '3': 'P', '4': 'Q',
  '5': 'R', '6': 'S', '7': 'T', '8': 'U', '9': 'V'
};

export class CodiceFiscaleService {
  /**
   * Genera il codice fiscale per una persona
   */
  static generaCodiceFiscale(persona: PersonaInput): PersonaOutput {
    try {
      console.log('🔧 Generazione CF per:', persona);
      
      // Verifica campi obbligatori
      if (!persona.cognome || !persona.nome || !persona.sesso) {
        throw new Error('Campi obbligatori mancanti: cognome, nome, sesso');
      }
      
      const cognomePart = this.elaboraCognome(persona.cognome);
      const nomePart = this.elaboraNome(persona.nome);
      
      // Gestione data di nascita opzionale
      let dataPart: string;
      if (!persona.dataNascita || persona.dataNascita.trim() === '') {
        console.log('⚠️ Data di nascita mancante, usando data di default');
        dataPart = this.elaboraDataNascita('1900-01-01', persona.sesso);
      } else {
        dataPart = this.elaboraDataNascita(persona.dataNascita, persona.sesso);
      }
      
      // Gestione luogo di nascita opzionale
      let luogoPart: string;
      if (!persona.luogoNascita || persona.luogoNascita.trim() === '') {
        console.log('⚠️ Luogo di nascita mancante, usando codice generico');
        luogoPart = 'Z000';
      } else {
        luogoPart = this.elaboraLuogoNascita(persona.luogoNascita);
      }
      
      const cfParziale = cognomePart + nomePart + dataPart + luogoPart;
      const carattereControllo = this.calcolaCarattereControllo(cfParziale);
      const codiceFiscale = cfParziale + carattereControllo;
      
      console.log('✅ CF generato:', codiceFiscale);
      
      const validationResult = this.validateCodiceFiscale(codiceFiscale);
      
      return {
        ...persona,
        codiceFiscale,
        isValid: validationResult.isValid,
        errori: validationResult.errors.length > 0 ? validationResult.errors : undefined
      };
    } catch (error) {
      console.error('❌ Errore generazione CF:', error);
      return {
        ...persona,
        codiceFiscale: '',
        isValid: false,
        errori: [error instanceof Error ? error.message : 'Errore sconosciuto nella generazione del codice fiscale']
      };
    }
  }

  /**
   * Elabora il cognome per il codice fiscale (primi 3 caratteri)
   */
  private static elaboraCognome(cognome: string): string {
    const cognomeNormalizzato = this.normalizzaStringa(cognome);
    const consonanti = this.estraiConsonanti(cognomeNormalizzato);
    const vocali = this.estraiVocali(cognomeNormalizzato);
    
    let risultato = consonanti.substring(0, 3);
    
    // Se le consonanti non bastano, aggiungi vocali
    if (risultato.length < 3) {
      risultato += vocali.substring(0, 3 - risultato.length);
    }
    
    // Se ancora non basta, aggiungi X
    while (risultato.length < 3) {
      risultato += 'X';
    }
    
    return risultato;
  }

  /**
   * Elabora il nome per il codice fiscale (caratteri 4-6)
   */
  private static elaboraNome(nome: string): string {
    const nomeNormalizzato = this.normalizzaStringa(nome);
    const consonanti = this.estraiConsonanti(nomeNormalizzato);
    const vocali = this.estraiVocali(nomeNormalizzato);
    
    let risultato = '';
    
    // Regola speciale per i nomi: se ci sono 4 o più consonanti, prendi la 1a, 3a e 4a
    if (consonanti.length >= 4) {
      risultato = consonanti[0] + consonanti[2] + consonanti[3];
    } else {
      // Altrimenti, prendi le prime 3 consonanti
      risultato = consonanti.substring(0, 3);
      
      // Se le consonanti non bastano, aggiungi vocali
      if (risultato.length < 3) {
        risultato += vocali.substring(0, 3 - risultato.length);
      }
    }
    
    // Se ancora non basta, aggiungi X
    while (risultato.length < 3) {
      risultato += 'X';
    }
    
    return risultato;
  }

  /**
   * Elabora la data di nascita e il sesso (caratteri 7-11)
   */
  private static elaboraDataNascita(dataNascita: string, sesso: 'M' | 'F'): string {
    let data: Date;
    
    // Prova a parsare la data in diversi formati
    if (dataNascita.includes('/')) {
      // Formato DD/MM/YYYY o MM/DD/YYYY
      const parts = dataNascita.split('/');
      if (parts.length === 3) {
        // Assume DD/MM/YYYY (formato italiano)
        data = new Date(parseInt(parts[2]), parseInt(parts[1]) - 1, parseInt(parts[0]));
      } else {
        data = new Date(dataNascita);
      }
    } else {
      data = new Date(dataNascita);
    }
    
    if (isNaN(data.getTime())) {
      console.warn(`Data di nascita non valida: ${dataNascita}, usando 1900-01-01`);
      data = new Date('1900-01-01');
    }
    
    const anno = data.getFullYear().toString().substring(2); // Ultime 2 cifre
    const mese = CF_CONSTANTS.MESI[data.getMonth()]; // Mese come lettera
    let giorno = data.getDate();
    
    // Per le femmine, aggiungi 40 al giorno
    if (sesso === 'F') {
      giorno += 40;
    }
    
    const giornoStr = giorno.toString().padStart(2, '0');
    
    return anno + mese + giornoStr;
  }

  /**
   * Elabora il luogo di nascita (caratteri 12-15)
   */
  private static elaboraLuogoNascita(luogoNascita: string): string {
    const luogoNormalizzato = this.normalizzaStringa(luogoNascita);
    const luogoUpper = luogoNormalizzato.toUpperCase();
    
    // Cerca il codice Belfiore esatto
    const codice = CODICI_BELFIORE[luogoUpper];
    
    if (codice) {
      return codice;
    }
    
    // Ricerca parziale ottimizzata - limita le iterazioni
    const entries = Object.entries(CODICI_BELFIORE);
    for (let i = 0; i < Math.min(entries.length, 50); i++) {
      const [luogo, codiceBelfiore] = entries[i];
      if (luogo.includes(luogoUpper) || luogoUpper.includes(luogo)) {
        return codiceBelfiore;
      }
    }
    
    // Se non trovato, usa un codice generico per comune estero
    console.warn(`Codice Belfiore non trovato per: ${luogoNascita}. Utilizzando codice generico.`);
    return 'Z000'; // Codice generico per luoghi non trovati
  }

  /**
   * Calcola il carattere di controllo (16° carattere)
   */
  private static calcolaCarattereControllo(cfParziale: string): string {
    if (cfParziale.length !== 15) {
      throw new Error('Il codice fiscale parziale deve essere di 15 caratteri');
    }
    
    let somma = 0;
    
    for (let i = 0; i < 15; i++) {
      const carattere = cfParziale[i];
      
      if (i % 2 === 0) {
        // Posizione dispari (1-indexed)
        somma += CF_CONSTANTS.DISPARI[carattere as keyof typeof CF_CONSTANTS.DISPARI] || 0;
      } else {
        // Posizione pari (1-indexed)
        somma += CF_CONSTANTS.PARI[carattere as keyof typeof CF_CONSTANTS.PARI] || 0;
      }
    }
    
    const resto = somma % 26;
    return CF_CONSTANTS.CONTROLLO[resto];
  }

  /**
   * Valida un codice fiscale
   */
  static validateCodiceFiscale(codiceFiscale: string): CFValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];
    
    // Controllo lunghezza
    if (codiceFiscale.length !== 16) {
      errors.push('Il codice fiscale deve essere di 16 caratteri');
      return { isValid: false, errors, warnings };
    }
    
    // Controllo formato
    const formatoRegex = /^[A-Z]{6}[0-9]{2}[A-Z][0-9]{2}[A-Z][0-9]{3}[A-Z]$/;
    if (!formatoRegex.test(codiceFiscale)) {
      errors.push('Il formato del codice fiscale non è valido');
    }
    
    // Controllo carattere di controllo
    const cfParziale = codiceFiscale.substring(0, 15);
    const carattereControlloCalcolato = this.calcolaCarattereControllo(cfParziale);
    const carattereControlloFornito = codiceFiscale[15];
    
    if (carattereControlloCalcolato !== carattereControlloFornito) {
      errors.push('Il carattere di controllo non è corretto');
    }
    
    // Controllo mese
    const meseCF = codiceFiscale[8];
    if (!CF_CONSTANTS.MESI.includes(meseCF as any)) {
      errors.push('Il carattere del mese non è valido');
    }
    
    // Controllo giorno
    const giorno = parseInt(codiceFiscale.substring(9, 11));
    if (giorno < 1 || (giorno > 31 && giorno < 41) || giorno > 71) {
      errors.push('Il giorno di nascita non è valido');
    }
    
    // Avvertimenti per possibili omocodie
    if (this.hasOmocodia(codiceFiscale)) {
      warnings.push('Il codice fiscale potrebbe contenere caratteri di omocodia');
    }
    
    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }

  /**
   * Verifica se un codice fiscale contiene caratteri di omocodia
   */
  private static hasOmocodia(codiceFiscale: string): boolean {
    const omocodiaChars = Object.values(OMOCODIA_TABLE);
    const positionsToCheck = [6, 7, 9, 10, 12, 13, 14]; // Posizioni dove possono esserci omocodie
    
    for (const pos of positionsToCheck) {
      if (omocodiaChars.includes(codiceFiscale[pos])) {
        return true;
      }
    }
    
    return false;
  }

  /**
   * Normalizza una stringa rimuovendo caratteri speciali e accenti
   */
  private static normalizzaStringa(str: string): string {
    return str
      .toUpperCase()
      .replace(/[ÀÁÂÃÄÅ]/g, 'A')
      .replace(/[ÈÉÊË]/g, 'E')
      .replace(/[ÌÍÎÏ]/g, 'I')
      .replace(/[ÒÓÔÕÖ]/g, 'O')
      .replace(/[ÙÚÛÜ]/g, 'U')
      .replace(/[ÇÑ]/g, 'C')
      .replace(/[^A-Z]/g, ''); // Rimuove tutto ciò che non è una lettera
  }

  /**
   * Estrae le consonanti da una stringa
   */
  private static estraiConsonanti(str: string): string {
    return str.replace(/[AEIOU]/g, '');
  }

  /**
   * Estrae le vocali da una stringa
   */
  private static estraiVocali(str: string): string {
    return str.replace(/[^AEIOU]/g, '');
  }

  /**
   * Elabora un batch di persone
   */
  static elaboraBatch(persone: PersonaInput[]): PersonaOutput[] {
    return persone.map(persona => this.generaCodiceFiscale(persona));
  }

  /**
   * Calcola le statistiche di elaborazione
   */
  static calcolaStatistiche(risultati: PersonaOutput[]): {
    totale: number;
    validi: number;
    invalidi: number;
    percentualeSuccesso: number;
    erroriComuni: string[];
  } {
    const totale = risultati.length;
    const validi = risultati.filter(r => r.isValid).length;
    const invalidi = totale - validi;
    const percentualeSuccesso = totale > 0 ? (validi / totale) * 100 : 0;
    
    // Raccoglie gli errori più comuni
    const erroriMap = new Map<string, number>();
    risultati.forEach(r => {
      if (r.errori) {
        r.errori.forEach(errore => {
          erroriMap.set(errore, (erroriMap.get(errore) || 0) + 1);
        });
      }
    });
    
    const erroriComuni = Array.from(erroriMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([errore]) => errore);
    
    return {
      totale,
      validi,
      invalidi,
      percentualeSuccesso,
      erroriComuni
    };
  }

  /**
   * Aggiunge un nuovo codice Belfiore (per estensioni future)
   */
  static aggiungiCodiceBelfiore(luogo: string, codice: string): void {
    CODICI_BELFIORE[luogo.toUpperCase()] = codice;
  }

  /**
   * Ottiene tutti i codici Belfiore disponibili
   */
  static getCodiciBelifore(): Record<string, string> {
    return { ...CODICI_BELFIORE };
  }
}