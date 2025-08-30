/**
 * ProcessButton - Componente per avviare l'elaborazione dei dati
 * Gestisce lo stato di caricamento e fornisce feedback visivo durante il processo
 */

import React from 'react';
import { PlayIcon, ArrowPathIcon } from '@heroicons/react/24/solid';

interface ProcessButtonProps {
  onProcess: () => void;
  disabled?: boolean;
  loading?: boolean;
  hasData?: boolean;
  errorCount?: number;
}

export default function ProcessButton({ 
  onProcess, 
  disabled = false, 
  loading = false, 
  hasData = false,
  errorCount = 0
}: ProcessButtonProps) {
  const isDisabled = disabled || loading || !hasData;
  
  const getButtonText = () => {
    if (loading) return 'Elaborazione in corso...';
    if (!hasData) return 'Carica un file CSV per iniziare';
    if (errorCount > 0) return `Elabora dati (${errorCount} errori rilevati)`;
    return 'Avvia Elaborazione';
  };

  const getButtonIcon = () => {
    if (loading) {
      return (
        <ArrowPathIcon className="w-5 h-5 animate-spin" />
      );
    }
    return (
      <PlayIcon className="w-5 h-5" />
    );
  };

  const getButtonStyle = () => {
    if (isDisabled) {
      return 'bg-gray-300 text-gray-500 cursor-not-allowed';
    }
    
    if (errorCount > 0) {
      return 'bg-yellow-600 hover:bg-yellow-700 text-white shadow-lg hover:shadow-xl';
    }
    
    return 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg hover:shadow-xl';
  };

  return (
    <div className="space-y-4">
      {/* Pulsante principale */}
      <button
        type="button"
        onClick={onProcess}
        disabled={isDisabled}
        className={`
          w-full flex items-center justify-center space-x-3 px-6 py-4 rounded-lg 
          font-semibold text-lg transition-all duration-200 transform
          ${getButtonStyle()}
          ${!isDisabled ? 'hover:scale-105 active:scale-95' : ''}
          focus:outline-none focus:ring-4 focus:ring-blue-300
        `}
      >
        {getButtonIcon()}
        <span>{getButtonText()}</span>
      </button>

      {/* Indicatori di stato */}
      {hasData && (
        <div className="bg-gray-50 rounded-lg p-4 space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Stato del file:</span>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="text-green-700 font-medium">File caricato</span>
            </div>
          </div>
          
          {errorCount > 0 && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">Errori di validazione:</span>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                <span className="text-yellow-700 font-medium">
                  {errorCount} {errorCount === 1 ? 'errore' : 'errori'}
                </span>
              </div>
            </div>
          )}
          
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Configurazione:</span>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span className="text-blue-700 font-medium">Pronta</span>
            </div>
          </div>
        </div>
      )}

      {/* Avvisi e suggerimenti */}
      {!hasData && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <div className="flex-shrink-0">
              <svg className="w-5 h-5 text-blue-600 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
            </div>
            <div>
              <h4 className="text-sm font-medium text-blue-900 mb-1">
                Come iniziare
              </h4>
              <div className="text-sm text-blue-800 space-y-1">
                <p>1. Carica un file CSV con i dati delle persone</p>
                <p>2. Configura le opzioni di elaborazione</p>
                <p>3. Avvia l'elaborazione per generare i codici fiscali</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {errorCount > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <div className="flex-shrink-0">
              <svg className="w-5 h-5 text-yellow-600 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </div>
            <div>
              <h4 className="text-sm font-medium text-yellow-900 mb-1">
                Attenzione: Errori rilevati
              </h4>
              <p className="text-sm text-yellow-800">
                Sono stati rilevati {errorCount} errori nei dati. 
                L'elaborazione continuerà ma alcune righe potrebbero essere saltate.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Barra di progresso durante il caricamento */}
      {loading && (
        <div className="space-y-2">
          <div className="flex justify-between text-sm text-gray-600">
            <span>Elaborazione in corso...</span>
            <span>Non chiudere la pagina</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div className="bg-blue-600 h-2 rounded-full animate-pulse" style={{ width: '100%' }}></div>
          </div>
        </div>
      )}
    </div>
  );
}