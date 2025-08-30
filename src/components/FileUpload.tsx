/**
 * FileUpload - Componente per l'upload di file CSV
 * Supporta drag & drop e selezione file
 */

import React, { useCallback, useState } from 'react';
import { DocumentArrowUpIcon, CloudArrowUpIcon } from '@heroicons/react/24/outline';

interface FileUploadProps {
  onFileUpload: (file: File) => void;
  isProcessing: boolean;
  hasFile: boolean;
}

export default function FileUpload({ onFileUpload, isProcessing, hasFile }: FileUploadProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileSelect = useCallback(async (file: File) => {
    if (!file) {
      console.warn('Nessun file selezionato');
      return;
    }
    
    // Validazioni preliminari più robuste
    const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB (allineato con HomePage)
    const allowedExtensions = ['.csv'];
    const allowedMimeTypes = ['text/csv', 'application/csv', 'text/plain'];
    
    const fileExtension = file.name.toLowerCase().substring(file.name.lastIndexOf('.'));
    const isValidExtension = allowedExtensions.includes(fileExtension);
    const isValidMimeType = allowedMimeTypes.includes(file.type) || file.type === '';
    
    if (!isValidExtension) {
      alert(`Formato file non supportato: ${fileExtension}\nFormati accettati: ${allowedExtensions.join(', ')}`);
      return;
    }
    
    if (file.size === 0) {
      alert('Il file selezionato è vuoto. Seleziona un file CSV con dati validi.');
      return;
    }
    
    if (file.size > MAX_FILE_SIZE) {
      const fileSizeMB = (file.size / 1024 / 1024).toFixed(1);
      const maxSizeMB = (MAX_FILE_SIZE / 1024 / 1024).toFixed(0);
      alert(`File troppo grande: ${fileSizeMB}MB\nDimensione massima consentita: ${maxSizeMB}MB`);
      return;
    }
    
    setIsUploading(true);
    
    try {
      // Log per debugging
      console.log('Iniziando upload file:', {
        name: file.name,
        size: `${(file.size / 1024 / 1024).toFixed(2)}MB`,
        type: file.type,
        lastModified: new Date(file.lastModified).toISOString()
      });
      
      await onFileUpload(file);
      
      console.log('Upload completato con successo per:', file.name);
      
    } catch (error) {
      console.error('Errore durante l\'upload del file:', {
        fileName: file.name,
        error: error,
        timestamp: new Date().toISOString()
      });
      
      // L'errore viene già gestito in HomePage, non mostriamo alert qui
      // per evitare doppi messaggi di errore
    } finally {
      setIsUploading(false);
    }
  }, [onFileUpload]);

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  }, [handleFileSelect]);

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileSelect(files[0]);
    }
  }, [handleFileSelect]);

  const disabled = isProcessing || isUploading;

  return (
    <div className="space-y-4">
      {/* Area di drop */}
      <div
        className={`
          relative border-2 border-dashed rounded-lg p-8 text-center transition-all duration-200
          ${isDragOver 
            ? 'border-blue-400 bg-blue-50' 
            : hasFile 
              ? 'border-green-300 bg-green-50' 
              : 'border-gray-300 bg-gray-50 hover:border-gray-400'
          }
          ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        `}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => {
          if (!disabled) {
            document.getElementById('file-input')?.click();
          }
        }}
      >
        <input
          id="file-input"
          type="file"
          accept=".csv,text/csv"
          onChange={handleInputChange}
          className="hidden"
          disabled={disabled}
        />
        
        <div className="space-y-4">
          {isUploading ? (
            <>
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="text-blue-600 font-medium">Caricamento in corso...</p>
            </>
          ) : hasFile ? (
            <>
              <DocumentArrowUpIcon className="h-12 w-12 text-green-600 mx-auto" />
              <div>
                <p className="text-green-800 font-medium">File caricato con successo!</p>
                <p className="text-sm text-green-600 mt-1">Clicca per caricare un nuovo file</p>
              </div>
            </>
          ) : (
            <>
              <CloudArrowUpIcon className="h-12 w-12 text-gray-400 mx-auto" />
              <div>
                <p className="text-lg font-medium text-gray-700">
                  Trascina qui il tuo file CSV
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  oppure clicca per selezionarlo
                </p>
              </div>
            </>
          )}
        </div>
        
        {/* Overlay per drag */}
        {isDragOver && (
          <div className="absolute inset-0 bg-blue-100 bg-opacity-50 rounded-lg flex items-center justify-center">
            <p className="text-blue-700 font-medium text-lg">
              Rilascia il file qui
            </p>
          </div>
        )}
      </div>
      
      {/* Informazioni sui requisiti del file */}
      <div className="text-xs text-gray-500 space-y-1">
        <p>• Formato supportato: CSV (.csv)</p>
        <p>• Dimensione massima: 50MB</p>
        <p>• Codifica consigliata: UTF-8</p>
        <p>• Separatore: virgola (,)</p>
        <p>• Colonne obbligatorie: cognome, nome, luogo_nascita, data_nascita, sesso</p>
      </div>
      
      {/* Esempio di formato */}
      <details className="text-sm">
        <summary className="cursor-pointer text-blue-600 hover:text-blue-800 font-medium">
          Mostra esempio formato CSV
        </summary>
        <div className="mt-2 p-3 bg-gray-100 rounded border text-xs font-mono">
          <div className="text-gray-700">
            cognome,nome,luogo_nascita,data_nascita,sesso<br/>
            ROSSI,MARIO,ROMA,1990-05-15,M<br/>
            BIANCHI,GIULIA,MILANO,1985-12-03,F<br/>
            VERDI,LUCA,NAPOLI,1992-08-22,M
          </div>
        </div>
      </details>
    </div>
  );
}