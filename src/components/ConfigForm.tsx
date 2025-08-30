/**
 * ConfigForm - Componente per la configurazione delle opzioni di elaborazione
 * Permette di impostare le varie opzioni per la generazione dei codici fiscali
 */

import React from 'react';
import { Switch } from '@headlessui/react';
import { ElaborazioneConfig } from '../../shared/types';

interface ConfigFormProps {
  config: ElaborazioneConfig;
  onConfigChange: (config: ElaborazioneConfig) => void;
  disabled?: boolean;
}

export default function ConfigForm({ config, onConfigChange, disabled = false }: ConfigFormProps) {
  const updateConfig = (key: keyof ElaborazioneConfig, value: any) => {
    onConfigChange({
      ...config,
      [key]: value
    });
  };

  const SwitchOption = ({ 
    label, 
    description, 
    enabled, 
    onChange 
  }: { 
    label: string; 
    description: string; 
    enabled: boolean; 
    onChange: (enabled: boolean) => void; 
  }) => (
    <div className="flex items-start justify-between py-3">
      <div className="flex-1 pr-4">
        <label className="text-sm font-medium text-gray-900">
          {label}
        </label>
        <p className="text-xs text-gray-500 mt-1">
          {description}
        </p>
      </div>
      <Switch
        checked={enabled}
        onChange={onChange}
        disabled={disabled}
        className={`
          ${enabled ? 'bg-blue-600' : 'bg-gray-200'}
          ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
          relative inline-flex h-6 w-11 flex-shrink-0 rounded-full border-2 border-transparent 
          transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 
          focus:ring-blue-500 focus:ring-offset-2
        `}
      >
        <span
          aria-hidden="true"
          className={`
            ${enabled ? 'translate-x-5' : 'translate-x-0'}
            pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white 
            shadow ring-0 transition duration-200 ease-in-out
          `}
        />
      </Switch>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Opzioni di validazione */}
      <div>
        <h3 className="text-sm font-semibold text-gray-900 mb-4">Opzioni di Validazione</h3>
        <div className="space-y-1 border border-gray-200 rounded-lg p-4">
          <SwitchOption
            label="Valida Codici Fiscali Esistenti"
            description="Controlla la validità dei codici fiscali già presenti nel file CSV"
            enabled={config.validateCF || false}
            onChange={(value) => updateConfig('validateCF', value)}
          />
        </div>
      </div>

      {/* Opzioni di elaborazione */}
      <div>
        <h3 className="text-sm font-semibold text-gray-900 mb-4">Opzioni di Elaborazione</h3>
        <div className="space-y-1 border border-gray-200 rounded-lg p-4">
          <SwitchOption
            label="Salta Righe Non Valide"
            description="Continua l'elaborazione anche se alcune righe contengono errori"
            enabled={config.skipInvalidRows}
            onChange={(value) => updateConfig('skipInvalidRows', value)}
          />
          
          <div className="border-t border-gray-100 my-2"></div>
          

        </div>
      </div>

      {/* Limite errori */}
      <div>
        <h3 className="text-sm font-semibold text-gray-900 mb-4">Limiti di Elaborazione</h3>
        <div className="border border-gray-200 rounded-lg p-4">
          <label className="block text-sm font-medium text-gray-900 mb-2">
            Numero Massimo di Errori
          </label>

          <p className="text-xs text-gray-500 mt-2">
            Interrompe l'elaborazione dopo aver raggiunto questo numero di errori
          </p>
        </div>
      </div>

      {/* Riepilogo configurazione */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="text-sm font-medium text-blue-900 mb-2">Riepilogo Configurazione</h4>
        <div className="text-xs text-blue-800 space-y-1">
          <div className="flex justify-between">
            <span>Validazione:</span>
            <span className="font-medium">
              {config.validateCF ? 'Attiva' : 'Disattiva'}
            </span>
          </div>
          <div className="flex justify-between">
            <span>Gestione errori:</span>
            <span className="font-medium">
              {config.skipInvalidRows ? 'Continua' : 'Interrompi'}
            </span>
          </div>
          <div className="flex justify-between">
            <span>Modalità generazione:</span>
            <span className="font-medium">
              'Tutti'
            </span>
          </div>
          <div className="flex justify-between">
            <span>Limite errori:</span>
            <span className="font-medium">Illimitati</span>
          </div>
        </div>
      </div>

      {/* Configurazioni predefinite */}
      <div>
        <h3 className="text-sm font-semibold text-gray-900 mb-3">Configurazioni Rapide</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onConfigChange({
              skipInvalidRows: false
            })}
            disabled={disabled}
            className={`
              px-4 py-2 text-sm font-medium rounded-lg border transition-colors
              ${disabled 
                ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500'
              }
            `}
          >
            🔒 Massima Precisione
          </button>
          
          <button
            type="button"
            onClick={() => onConfigChange({
              skipInvalidRows: true
            })}
            disabled={disabled}
            className={`
              px-4 py-2 text-sm font-medium rounded-lg border transition-colors
              ${disabled 
                ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500'
              }
            `}
          >
            ⚡ Massima Velocità
          </button>
        </div>
      </div>
    </div>
  );
}