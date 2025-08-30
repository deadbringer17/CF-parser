/**
 * HomePage - Pagina principale per l'upload e configurazione
 * Contiene FileUpload, ConfigForm e ProcessButton
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DocumentArrowUpIcon, Cog6ToothIcon } from '@heroicons/react/24/outline';
import { CSVService } from '../services/CSVService';
import { ValidationService } from '../services/ValidationService';
import { CodiceFiscaleService } from '../services/CodiceFiscaleService';
import { PersonaInput, PersonaOutput, ElaborazioneConfig, ColumnMapping, AppState } from '../../shared/types';
import FileUpload from '../components/FileUpload';
import ConfigForm from '../components/ConfigForm';
import ProcessButton from '../components/ProcessButton';

interface HomePageProps {
  appState: AppState;
  setAppState: (state: AppState) => void;
}

export default function HomePage({ appState, setAppState }: HomePageProps) {
  const navigate = useNavigate();
  const [file, setFile] = useState<File | null>(null);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [processLoading, setProcessLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [config, setConfig] = useState<ElaborazioneConfig>({
    skipInvalidRows: true,
    validateCF: false
  });
  const [columnMapping, setColumnMapping] = useState<ColumnMapping | null>(null);
  const [previewData, setPreviewData] = useState<PersonaInput[]>([]);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [processingProgress, setProcessingProgress] = useState<{current: number, total: number} | null>(null);

  const handleFileUpload = async (uploadedFile: File) => {
    const UPLOAD_TIMEOUT_MS = 60000; // 60 secondi per l'upload
    const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB
    const startTime = Date.now();
    
    // Logging verboso per debugging
    const logProgress = (phase: string, details?: any) => {
      const elapsed = Date.now() - startTime;
      console.log(`🔄 [UPLOAD ${elapsed}ms] ${phase}`, details || '');
    };
    
    try {
      logProgress('INIZIO UPLOAD', { fileName: uploadedFile.name, size: `${(uploadedFile.size / 1024 / 1024).toFixed(2)}MB` });
      setUploadLoading(true);
      setError(null);
      
      // Validazione preliminare del file
      logProgress('VALIDAZIONE PRELIMINARE');
      if (!uploadedFile) {
        throw new Error('Nessun file selezionato');
      }
      
      if (uploadedFile.size > MAX_FILE_SIZE) {
        logProgress('ERRORE DIMENSIONE', { size: uploadedFile.size, maxSize: MAX_FILE_SIZE });
        throw new Error(`File troppo grande: ${(uploadedFile.size / 1024 / 1024).toFixed(1)}MB. Massimo consentito: ${MAX_FILE_SIZE / 1024 / 1024}MB`);
      }
      
      if (!uploadedFile.name.toLowerCase().endsWith('.csv') && uploadedFile.type !== 'text/csv') {
        logProgress('ERRORE FORMATO', { name: uploadedFile.name, type: uploadedFile.type });
        throw new Error('Formato file non supportato. Utilizzare solo file CSV (.csv)');
      }
      
      logProgress('VALIDAZIONE PRELIMINARE COMPLETATA');
      setFile(uploadedFile);
      
      // Controllo timeout durante la validazione
      logProgress('CONTROLLO TIMEOUT VALIDAZIONE');
      if (Date.now() - startTime > UPLOAD_TIMEOUT_MS) {
        logProgress('TIMEOUT SCADUTO PRIMA VALIDAZIONE');
        throw new Error('Timeout durante la validazione del file');
      }
      
      // Validazione struttura CSV con timeout fisso
      logProgress('INIZIO VALIDAZIONE CSV');
      const validationPromise = CSVService.validateCSVFile(uploadedFile);
      const remainingTime = Math.max(5000, UPLOAD_TIMEOUT_MS - (Date.now() - startTime)); // Minimo 5 secondi
      logProgress('TIMEOUT VALIDAZIONE IMPOSTATO', { remainingTime: `${remainingTime}ms` });
      const timeoutPromise = new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error('Timeout durante la validazione del file')), remainingTime);
      });
      
      const validation = await Promise.race([validationPromise, timeoutPromise]);
      logProgress('VALIDAZIONE CSV COMPLETATA', { isValid: validation.isValid, errors: validation.errors.length, headers: validation.headers.length });
      
      if (!validation.isValid) {
        const errorMessage = validation.errors.length > 0 
          ? `Errori nel file CSV: ${validation.errors.slice(0, 3).join(', ')}${validation.errors.length > 3 ? '...' : ''}` 
          : 'File CSV non valido';
        throw new Error(errorMessage);
      }
      
      if (validation.headers.length === 0) {
        throw new Error('Il file CSV non contiene intestazioni valide');
      }
      
      // Rilevamento automatico mapping colonne
      logProgress('RILEVAMENTO MAPPING COLONNE', { headers: validation.headers });
      const detectedMapping = CSVService.detectColumnMapping(validation.headers);
      const requiredFields = ['cognome', 'nome', 'luogoNascita', 'dataNascita', 'sesso'];
      const missingFields = requiredFields.filter(field => !detectedMapping[field]);
      
      logProgress('MAPPING RILEVATO', { mapping: detectedMapping, missingFields });
      
      if (missingFields.length > 0) {
        logProgress('ERRORE COLONNE MANCANTI', { missingFields });
        throw new Error(`Colonne obbligatorie mancanti o non riconosciute: ${missingFields.join(', ')}. Verificare le intestazioni del CSV.`);
      }
      
      logProgress('MAPPING COLONNE COMPLETATO');
      setColumnMapping(detectedMapping);
      
      // Controllo timeout prima del parsing
      logProgress('CONTROLLO TIMEOUT PARSING');
      if (Date.now() - startTime > UPLOAD_TIMEOUT_MS) {
        logProgress('TIMEOUT SCADUTO PRIMA PARSING');
        throw new Error('Timeout durante l\'elaborazione del file');
      }
      
      // Configurazione parsing con gestione errori avanzata
      logProgress('CONFIGURAZIONE PARSING', { detectedMapping });
      const configWithMapping = {
        ...config,
        columnMapping: detectedMapping,
        skipInvalidRows: true // Permetti di saltare righe invalide
      };
      
      // Parsing CSV con timeout fisso
      logProgress('INIZIO PARSING DATI CSV');
      const parsePromise = CSVService.parseCSV(uploadedFile, configWithMapping);
      const remainingParseTime = Math.max(10000, UPLOAD_TIMEOUT_MS - (Date.now() - startTime)); // Minimo 10 secondi
      logProgress('TIMEOUT PARSING IMPOSTATO', { remainingTime: `${remainingParseTime}ms` });
      const parseTimeoutPromise = new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error('Timeout durante il parsing del file')), remainingParseTime);
      });
      
      const parseResult = await Promise.race([parsePromise, parseTimeoutPromise]);
      logProgress('PARSING COMPLETATO', { validRows: parseResult.data?.length || 0, totalRows: parseResult.totalRows || 0 });
      
      if (!parseResult.data || parseResult.data.length === 0) {
        throw new Error('Il file CSV non contiene dati validi da elaborare');
      }
      
      // Validazione dati con report dettagliato
      logProgress('INIZIO VALIDAZIONE DATI', { rowsToValidate: parseResult.data.length });
      const validationResults = parseResult.data.map((persona, index) => ({
        index,
        result: ValidationService.validatePersonaInput(persona),
        persona
      }));
      
      const validData = validationResults
        .filter(item => item.result.success)
        .map(item => item.persona);
      
      const validationErrors = validationResults
        .filter(item => !item.result.success)
        .map(item => `Riga ${item.index + 2}: ${item.result.errors[0]?.message || 'Errore di validazione'}`)
        .slice(0, 10); // Limita a 10 errori per non sovraccaricare l'UI
      
      logProgress('VALIDAZIONE DATI COMPLETATA', { validRows: validData.length, errorRows: validationErrors.length });
      
      // Aggiornamento stato con dati validati
      logProgress('AGGIORNAMENTO STATO APPLICAZIONE');
      setAppState({
        ...appState,
        csvData: validData,
        processedData: [],
        isProcessing: false
      });
      
      setPreviewData(validData.slice(0, 100)); // Limita preview a 100 righe
      setValidationErrors(validationErrors);
      
      // Report finale
      const totalRows = parseResult.totalRows;
      const validRows = validData.length;
      const errorRows = totalRows - validRows;
      
      logProgress('UPLOAD COMPLETATO CON SUCCESSO', { 
        totalRows, 
        validRows, 
        errorRows, 
        successRate: `${((validRows / totalRows) * 100).toFixed(1)}%`,
        totalTime: `${Date.now() - startTime}ms`
      });
      
      console.log(`✅ Upload completato: ${validRows}/${totalRows} righe valide, ${errorRows} errori`);
      
      if (errorRows > 0) {
        console.warn(`⚠️ Upload completato con avvisi: ${validRows}/${totalRows} righe valide. ${errorRows} righe saltate per errori di validazione.`);
      }
      
      if (validRows === 0) {
        logProgress('ERRORE NESSUN DATO VALIDO');
        throw new Error('Nessuna riga valida trovata nel file CSV. Verificare il formato dei dati.');
      }
      
    } catch (err) {
      // Gestione errori dettagliata con logging
      const elapsed = Date.now() - startTime;
      logProgress('ERRORE DURANTE UPLOAD', { 
        error: err instanceof Error ? err.message : 'Errore sconosciuto',
        totalTime: `${elapsed}ms`
      });
      
      let errorMessage = 'Errore durante il caricamento del file';
      
      if (err instanceof Error) {
        errorMessage = err.message;
      } else if (typeof err === 'string') {
        errorMessage = err;
      }
      
      // Log dell'errore per debugging
      console.error('❌ Errore upload file:', {
        error: err,
        fileName: uploadedFile?.name,
        fileSize: uploadedFile?.size,
        timestamp: new Date().toISOString()
      });
      console.log(`⏱️ Upload fallito dopo ${elapsed}ms`);
      
      setError(errorMessage);
      
      // Reset stato in caso di errore
      setFile(null);
      setPreviewData([]);
      setColumnMapping(null);
      setValidationErrors([]);
      setAppState({
        ...appState,
        csvData: [],
        processedData: [],
        isProcessing: false
      });
      
    } finally {
      setUploadLoading(false);
    }
  };

  const handleConfigChange = (newConfig: ElaborazioneConfig) => {
    setConfig(newConfig);
  };

  const handleProcess = async () => {
    if (!appState.csvData || !appState.csvData.length) {
      setError('Nessun dato da elaborare. Carica prima un file CSV valido.');
      return;
    }
    
    const startTime = Date.now();
    const totalRows = appState.csvData.length;
    
    // Timeout dinamico basato sul numero di righe (min 30s, max 5min)
    const TIMEOUT_MS = Math.min(Math.max(30000, totalRows * 100), 300000);
    const MAX_ERRORS = Math.min(100, Math.floor(totalRows * 0.1)); // Max 10% di errori
    
    try {
      setProcessLoading(true);
      setError(null);
      
      console.log(`Iniziando elaborazione di ${totalRows} righe (timeout: ${TIMEOUT_MS/1000}s)`);
      
      const results: PersonaOutput[] = [];
      const errors: string[] = [];
      const warnings: string[] = [];
      let processedCount = 0;
      
      for (let i = 0; i < totalRows; i++) {
        // Aggiorna il progresso
        setProcessingProgress({ current: i + 1, total: totalRows });
        
        // Controllo timeout
        const elapsedTime = Date.now() - startTime;
        if (elapsedTime > TIMEOUT_MS) {
          const processedPercent = ((i / totalRows) * 100).toFixed(1);
          throw new Error(
            `Timeout dopo ${Math.floor(elapsedTime/1000)}s. ` +
            `Elaborate ${i}/${totalRows} righe (${processedPercent}%). ` +
            `Prova a ridurre la dimensione del file o aumentare il timeout.`
          );
        }
        
        try {
          const persona = appState.csvData[i];
          
          // Validazione aggiuntiva prima dell'elaborazione
          console.log(`🔍 [VALIDATION] Validando riga ${i + 1}:`, persona);
          const validation = ValidationService.validatePersonaInput(persona);
          if (!validation.success) {
            const errorMsg = `Riga ${i + 2}: ${validation.errors[0]?.message || 'Dati non validi'}`;
            console.log(`❌ [VALIDATION] Fallita per riga ${i + 1}:`, validation.errors);
            errors.push(errorMsg);
            
            if (!config.skipInvalidRows) {
              throw new Error(errorMsg);
            }
            continue;
          }
          console.log(`✅ [VALIDATION] Successo per riga ${i + 1}`);
          
          // Genera il codice fiscale
          let codiceFiscale = (persona as any).codiceFiscale;
          console.log(`🔧 [CF GENERATION] Riga ${i + 1} - CF esistente:`, codiceFiscale);
          
          if (!codiceFiscale) {
            console.log(`🔧 [CF GENERATION] Generando CF per riga ${i + 1}:`, persona);
            const cfResult = CodiceFiscaleService.generaCodiceFiscale(persona);
            console.log(`🔧 [CF GENERATION] Risultato per riga ${i + 1}:`, cfResult);
            
            if (cfResult.codiceFiscale) {
              codiceFiscale = cfResult.codiceFiscale;
              console.log(`✅ [CF GENERATION] CF generato per riga ${i + 1}:`, codiceFiscale);
              
              // Aggiungi warning se ci sono stati problemi minori
              if (cfResult.errori && cfResult.errori.length > 0) {
                warnings.push(`Riga ${i + 2}: ${cfResult.errori.join(', ')}`);
              }
            } else {
              const errorMsg = `Riga ${i + 2}: Impossibile generare codice fiscale - ${cfResult.errori?.[0] || 'Errore sconosciuto'}`;
              console.log(`❌ [CF GENERATION] Fallito per riga ${i + 1}:`, errorMsg);
              errors.push(errorMsg);
              
              if (!config.skipInvalidRows) {
                throw new Error(errorMsg);
              }
              continue;
            }
          }
          
          // Validazione finale del codice fiscale generato
          if (codiceFiscale && codiceFiscale.length !== 16) {
            const errorMsg = `Riga ${i + 2}: Codice fiscale generato non valido (lunghezza: ${codiceFiscale.length})`;
            errors.push(errorMsg);
            
            if (!config.skipInvalidRows) {
              throw new Error(errorMsg);
            }
            continue;
          }
          
          results.push({
            ...persona,
            codiceFiscale: codiceFiscale!,
            isValid: true
          });
          
          processedCount++;
          
        } catch (err) {
          const errorMsg = err instanceof Error ? err.message : `Riga ${i + 2}: Errore sconosciuto`;
          errors.push(errorMsg);
          
          // Controllo limite errori
          if (errors.length >= MAX_ERRORS) {
            throw new Error(
              `Raggiunto il limite massimo di errori (${MAX_ERRORS}/${totalRows}). ` +
              `Verificare la qualità dei dati nel file CSV.`
            );
          }
          
          if (!config.skipInvalidRows) {
            throw err;
          }
        }
        
        // Pausa ogni 100 righe per non bloccare l'UI
        if (i > 0 && i % 100 === 0) {
          await new Promise(resolve => setTimeout(resolve, 1));
        }
      }
      
      // Verifica risultati finali
      if (results.length === 0) {
        throw new Error(
          'Nessuna riga elaborata con successo. ' +
          `Errori riscontrati: ${errors.length}. ` +
          'Verificare il formato e la qualità dei dati.'
        );
      }
      
      // Log risultati elaborazione
      const processingTime = ((Date.now() - startTime) / 1000).toFixed(1);
      const successRate = ((results.length / totalRows) * 100).toFixed(1);
      
      console.log(`Elaborazione completata in ${processingTime}s:`, {
        totalRows,
        processed: results.length,
        errors: errors.length,
        warnings: warnings.length,
        successRate: `${successRate}%`
      });
      
      // Aggiorna lo stato dell'applicazione
      setAppState({
        csvData: appState.csvData || [],
        processedData: results,
        config,
        columnMapping,
        currentStep: 'results',
        isProcessing: false
      });
      
      // Reset del progresso
      setProcessingProgress(null);
      
      // Mostra summary se ci sono errori o warning
      if (errors.length > 0 || warnings.length > 0) {
        const message = [
          `Elaborazione completata: ${results.length}/${totalRows} righe elaborate con successo.`,
          errors.length > 0 ? `${errors.length} errori riscontrati.` : '',
          warnings.length > 0 ? `${warnings.length} avvisi.` : ''
        ].filter(Boolean).join(' ');
        
        console.warn(message);
      }
      
      // Naviga alla pagina dei risultati
      navigate('/results');
      
    } catch (err) {
      // Gestione errori dettagliata
      let errorMessage = 'Errore durante l\'elaborazione';
      
      if (err instanceof Error) {
        errorMessage = err.message;
      }
      
      // Log dell'errore per debugging
      console.error('Errore elaborazione:', {
        error: err,
        totalRows,
        processingTime: `${((Date.now() - startTime) / 1000).toFixed(1)}s`,
        timestamp: new Date().toISOString()
      });
      
      setError(errorMessage);
      setProcessingProgress(null);
    } finally {
      setProcessLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Generatore Codici Fiscali Italiani
          </h1>
          <p className="text-lg text-gray-600">
            Carica un file CSV e genera automaticamente i codici fiscali
          </p>
        </div>

        {/* Errore globale */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0">
                <svg className="w-5 h-5 text-red-600 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div>
                <h3 className="text-sm font-medium text-red-800">Errore</h3>
                <p className="text-sm text-red-700 mt-1">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Main Content */}
        <div className="space-y-8">
          {/* File Upload Section */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center mb-4">
              <DocumentArrowUpIcon className="w-6 h-6 text-blue-600 mr-2" />
              <h2 className="text-xl font-semibold text-gray-900">Carica File CSV</h2>
            </div>
            
            <FileUpload 
              onFileUpload={handleFileUpload}
              isProcessing={uploadLoading}
              hasFile={!!appState.csvData && appState.csvData.length > 0}
            />
            
            {/* Preview dati */}
            {previewData.length > 0 && (
              <div className="mt-6 border-t border-gray-200 pt-6">
                <h3 className="text-sm font-medium text-gray-900 mb-3">
                  Anteprima dati ({previewData.length} righe valide)
                </h3>
                <div className="bg-gray-50 rounded-lg p-4 max-h-40 overflow-y-auto">
                  <div className="text-xs text-gray-600 space-y-1">
                    {previewData.slice(0, 3).map((persona, index) => (
                      <div key={index} className="flex space-x-4">
                        <span className="font-medium">{persona.cognome}</span>
                        <span>{persona.nome}</span>
                        <span>{persona.dataNascita}</span>
                        <span>{persona.luogoNascita}</span>
                        <span>{persona.sesso}</span>
                      </div>
                    ))}
                    {previewData.length > 3 && (
                      <div className="text-gray-500 italic">
                        ... e altre {previewData.length - 3} righe
                      </div>
                    )}
                  </div>
                </div>
                
                {validationErrors.length > 0 && (
                  <div className="mt-3 text-sm text-yellow-700">
                    <strong>Attenzione:</strong> {validationErrors.length} righe contengono errori e saranno saltate.
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Configuration Section */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center mb-4">
              <Cog6ToothIcon className="w-6 h-6 text-blue-600 mr-2" />
              <h2 className="text-xl font-semibold text-gray-900">Configurazione</h2>
            </div>
            
            <ConfigForm 
              config={config}
              onConfigChange={handleConfigChange}
              disabled={uploadLoading || processLoading}
            />
          </div>

          {/* Process Section */}
          {appState.csvData && appState.csvData.length > 0 && !uploadLoading && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <ProcessButton 
                onProcess={handleProcess}
                disabled={processLoading}
                loading={processLoading}
                hasData={!!appState.csvData && appState.csvData.length > 0}
                errorCount={validationErrors.length}
              />
              
              {/* Progress indicator */}
              {processLoading && processingProgress && (
                <div className="mt-4 bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-blue-800">
                      Elaborazione in corso...
                    </span>
                    <span className="text-sm text-blue-600">
                      {processingProgress.current} / {processingProgress.total}
                    </span>
                  </div>
                  <div className="w-full bg-blue-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${(processingProgress.current / processingProgress.total) * 100}%` }}
                    ></div>
                  </div>
                  <p className="text-xs text-blue-600 mt-2">
                    Progresso: {Math.round((processingProgress.current / processingProgress.total) * 100)}%
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}