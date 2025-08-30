/**
 * ExportPage - Pagina per l'esportazione dei risultati
 * Permette di esportare i dati in vari formati con opzioni personalizzabili
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeftIcon,
  DocumentArrowDownIcon,
  Cog6ToothIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon
} from '@heroicons/react/24/outline';
import { AppState, ExportOptions, PersonaOutput } from '../../shared/types';
import { ExcelService } from '../services/excelService';

interface ExportPageProps {
  appState: AppState;
  setAppState: (state: AppState) => void;
}

export default function ExportPage({ appState, setAppState }: ExportPageProps) {
  const navigate = useNavigate();
  const [exportOptions, setExportOptions] = useState<ExportOptions>({
    format: 'excel',
    includeStats: true,
    includeErrors: true,
    onlyGenerated: false,
    onlyValid: false
  });
  const [isExporting, setIsExporting] = useState(false);
  const [exportStatus, setExportStatus] = useState<{
    success: boolean;
    message: string;
  } | null>(null);

  // Se non ci sono dati, torna alla home
  if (!appState.csvData || appState.csvData.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Nessun dato da esportare</h2>
          <p className="text-gray-600 mb-6">Elabora prima un file CSV per poter esportare i risultati.</p>
          <button
            onClick={() => navigate('/')}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Torna alla Home
          </button>
        </div>
      </div>
    );
  }

  // Calcola le statistiche per l'anteprima
  const stats = {
    total: appState.csvData.length,
    processed: appState.processedData?.length || 0,
    generated: appState.processedData?.filter(p => p.codiceFiscale).length || 0,
    errors: appState.error ? 1 : 0
  };

  // Filtra i dati in base alle opzioni
  const getFilteredData = () => {
    let filtered = [...(appState.processedData || [])];
    
    if (exportOptions.onlyGenerated) {
      filtered = filtered.filter(p => p.codiceFiscale);
    }
    
    if (exportOptions.onlyValid) {
      // Assumiamo che i dati senza errori siano validi
      // In un'implementazione reale, dovremmo avere un campo 'valid' o simile
      filtered = filtered.filter(p => p.isValid);
    }
    
    return filtered;
  };

  const handleExport = async () => {
    setIsExporting(true);
    setExportStatus(null);
    
    try {
      const filteredData = getFilteredData();
      
      if (filteredData.length === 0) {
        setExportStatus({
          success: false,
          message: 'Nessun dato da esportare con i filtri selezionati.'
        });
        return;
      }

      switch (exportOptions.format) {
        case 'excel':
        case 'xlsx':
          const filteredData = getFilteredData();
          const excelBlob = await ExcelService.exportToExcel(
            filteredData,
            exportOptions
          );
          ExcelService.downloadFile(excelBlob, `codici_fiscali_${new Date().toISOString().split('T')[0]}.xlsx`);
          break;
          
        case 'csv':
            const csvFilteredData = getFilteredData();
            if (exportOptions.onlyGenerated) {
              const cfOnlyBlob = await ExcelService.exportCodiciFiscaliOnly(csvFilteredData);
              ExcelService.downloadFile(cfOnlyBlob, `codici_fiscali_semplice_${new Date().toISOString().split('T')[0]}.xlsx`);
            } else {
              const csvBlob = ExcelService.exportToCSV(csvFilteredData);
              ExcelService.downloadFile(csvBlob, `codici_fiscali_${new Date().toISOString().split('T')[0]}.csv`);
            }
            break;
            
        case 'cf_only':
            const cfOnlyData = getFilteredData();
            const cfOnlyBlob = await ExcelService.exportCodiciFiscaliOnly(cfOnlyData);
            ExcelService.downloadFile(cfOnlyBlob, `codici_fiscali_semplice_${new Date().toISOString().split('T')[0]}.xlsx`);
            break;
          
        default:
          throw new Error('Formato di esportazione non supportato');
      }
      
      setExportStatus({
        success: true,
        message: `Esportazione completata! ${filteredData.length} record esportati.`
      });
      
    } catch (error) {
      console.error('Errore durante l\'esportazione:', error);
      setExportStatus({
        success: false,
        message: `Errore durante l'esportazione: ${error instanceof Error ? error.message : 'Errore sconosciuto'}`
      });
    } finally {
      setIsExporting(false);
    }
  };

  const formatOptions = [
    {
      value: 'excel' as const,
      label: 'Excel (.xlsx)',
      description: 'File Excel completo con formattazione e statistiche'
    },
    {
      value: 'csv' as const,
      label: 'CSV (.csv)',
      description: 'File CSV semplice per massima compatibilità'
    },
    {
      value: 'cf_only' as const,
      label: 'Solo Codici Fiscali (.txt)',
      description: 'Lista semplice dei soli codici fiscali'
    }
  ];

  const filteredCount = getFilteredData().length;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-4 mb-6">
            <button
              onClick={() => navigate('/results')}
              className="flex items-center text-gray-600 hover:text-gray-900 transition-colors"
            >
              <ArrowLeftIcon className="w-5 h-5 mr-2" />
              Torna ai Risultati
            </button>
            <div className="h-6 border-l border-gray-300"></div>
            <h1 className="text-3xl font-bold text-gray-900">
              Esporta Risultati
            </h1>
          </div>
          
          <p className="text-gray-600">
            Configura le opzioni di esportazione e scarica i risultati nel formato desiderato.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Pannello Opzioni */}
          <div className="lg:col-span-2 space-y-6">
            {/* Formato di Esportazione */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center space-x-2 mb-4">
                <DocumentArrowDownIcon className="w-5 h-5 text-gray-600" />
                <h2 className="text-lg font-semibold text-gray-900">Formato di Esportazione</h2>
              </div>
              
              <div className="space-y-3">
                {formatOptions.map((option) => (
                  <label key={option.value} className="flex items-start space-x-3 cursor-pointer">
                    <input
                      type="radio"
                      name="format"
                      value={option.value}
                      checked={exportOptions.format === option.value}
                      onChange={(e) => setExportOptions({
                        ...exportOptions,
                        format: e.target.value as ExportOptions['format']
                      })}
                      className="mt-1 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                    />
                    <div className="flex-1">
                      <div className="text-sm font-medium text-gray-900">{option.label}</div>
                      <div className="text-sm text-gray-500">{option.description}</div>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Opzioni di Contenuto */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center space-x-2 mb-4">
                <Cog6ToothIcon className="w-5 h-5 text-gray-600" />
                <h2 className="text-lg font-semibold text-gray-900">Opzioni di Contenuto</h2>
              </div>
              
              <div className="space-y-4">
                <label className="flex items-center space-x-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={exportOptions.includeStats}
                    onChange={(e) => setExportOptions({
                      ...exportOptions,
                      includeStats: e.target.checked
                    })}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <div>
                    <div className="text-sm font-medium text-gray-900">Includi Statistiche</div>
                    <div className="text-sm text-gray-500">Aggiunge un foglio con le statistiche dell'elaborazione</div>
                  </div>
                </label>

                <label className="flex items-center space-x-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={exportOptions.includeErrors}
                    onChange={(e) => setExportOptions({
                      ...exportOptions,
                      includeErrors: e.target.checked
                    })}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <div>
                    <div className="text-sm font-medium text-gray-900">Includi Errori</div>
                    <div className="text-sm text-gray-500">Aggiunge la lista degli errori rilevati durante l'elaborazione</div>
                  </div>
                </label>
              </div>
            </div>

            {/* Filtri */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center space-x-2 mb-4">
                <InformationCircleIcon className="w-5 h-5 text-gray-600" />
                <h2 className="text-lg font-semibold text-gray-900">Filtri Dati</h2>
              </div>
              
              <div className="space-y-4">
                <label className="flex items-center space-x-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={exportOptions.onlyGenerated}
                    onChange={(e) => setExportOptions({
                      ...exportOptions,
                      onlyGenerated: e.target.checked
                    })}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <div>
                    <div className="text-sm font-medium text-gray-900">Solo Codici Generati</div>
                    <div className="text-sm text-gray-500">Esporta solo i record con codici fiscali generati dall'applicazione</div>
                  </div>
                </label>

                <label className="flex items-center space-x-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={exportOptions.onlyValid}
                    onChange={(e) => setExportOptions({
                      ...exportOptions,
                      onlyValid: e.target.checked
                    })}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <div>
                    <div className="text-sm font-medium text-gray-900">Solo Record Validi</div>
                    <div className="text-sm text-gray-500">Esporta solo i record senza errori di validazione</div>
                  </div>
                </label>
              </div>
            </div>
          </div>

          {/* Pannello Anteprima */}
          <div className="space-y-6">
            {/* Anteprima Esportazione */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Anteprima Esportazione</h3>
              
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Record totali:</span>
                  <span className="font-medium text-gray-900">{stats.total}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Record da esportare:</span>
                  <span className="font-medium text-blue-600">{filteredCount}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Formato:</span>
                  <span className="font-medium text-gray-900">
                    {formatOptions.find(f => f.value === exportOptions.format)?.label}
                  </span>
                </div>
                {exportOptions.includeStats && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Statistiche:</span>
                    <span className="font-medium text-green-600">Incluse</span>
                  </div>
                )}
                {exportOptions.includeErrors && stats.errors > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Errori:</span>
                    <span className="font-medium text-yellow-600">{stats.errors} inclusi</span>
                  </div>
                )}
              </div>
            </div>

            {/* Pulsante Esportazione */}
            <button
              onClick={handleExport}
              disabled={isExporting || filteredCount === 0}
              className="w-full flex items-center justify-center space-x-2 bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-lg"
            >
              {isExporting ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  <span>Esportazione...</span>
                </>
              ) : (
                <>
                  <DocumentArrowDownIcon className="w-5 h-5" />
                  <span>Esporta {filteredCount} Record</span>
                </>
              )}
            </button>

            {filteredCount === 0 && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex items-start space-x-2">
                  <ExclamationTriangleIcon className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-yellow-800">
                    <p className="font-medium">Nessun record da esportare</p>
                    <p>I filtri selezionati non corrispondono a nessun record.</p>
                  </div>
                </div>
              </div>
            )}

            {/* Status Esportazione */}
            {exportStatus && (
              <div className={`rounded-lg p-4 ${
                exportStatus.success 
                  ? 'bg-green-50 border border-green-200' 
                  : 'bg-red-50 border border-red-200'
              }`}>
                <div className="flex items-start space-x-2">
                  {exportStatus.success ? (
                    <CheckCircleIcon className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  ) : (
                    <ExclamationTriangleIcon className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  )}
                  <div className={`text-sm ${
                    exportStatus.success ? 'text-green-800' : 'text-red-800'
                  }`}>
                    <p className="font-medium">
                      {exportStatus.success ? 'Successo!' : 'Errore!'}
                    </p>
                    <p>{exportStatus.message}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}