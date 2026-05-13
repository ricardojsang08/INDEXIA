import React, { useState } from 'react';
import { FileUploader } from './FileUploader';
import { extractDataFromImages } from '../services/geminiService';
import { exportToExcel } from '../services/excelService';
import { CajaData } from '../types';
import { ResultsAccordion } from './ResultsAccordion';
import { Loader2, Download, AlertCircle, Wand2 } from 'lucide-react';
import { motion } from 'motion/react';

interface ExtractionModuleProps {
  onDataExtracted?: (cajas: CajaData[]) => void;
}

export const ExtractionModule: React.FC<ExtractionModuleProps> = ({ onDataExtracted }) => {
  const [files, setFiles] = useState<string[]>([]);
  const [manualBoxNumber, setManualBoxNumber] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [results, setResults] = useState<CajaData[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleFilesSelected = (newFiles: string[]) => {
    setFiles(prev => [...prev, ...newFiles]);
  };

  const handleRemoveFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleExtract = async () => {
    if (files.length === 0) return;

    setIsProcessing(true);
    setError(null);
    setStatusMessage('Analizando imágenes con IA...');

    try {
      const extractedCajas = await extractDataFromImages(files, manualBoxNumber || undefined);
      setResults(extractedCajas);
      if (onDataExtracted) onDataExtracted(extractedCajas);
      setStatusMessage('Extracción completada con éxito.');
    } catch (err) {
      console.error(err);
      setError('Error al procesar las imágenes. Por favor, verifica tu conexión y la API Key.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div className="judicial-card p-6 space-y-6">
        <div>
          <h2 className="text-xl font-bold mb-2">Cargar Documentos</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Sube fotos de rótulos de caja o documentos judiciales para extraer sus datos.
          </p>
        </div>

        <FileUploader 
          files={files} 
          onFilesSelected={handleFilesSelected} 
          onRemoveFile={handleRemoveFile} 
        />

        <div className="flex flex-col md:flex-row gap-4 items-end">
          <div className="flex-1 space-y-2">
            <label htmlFor="box-manual" className="text-sm font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              Número de Caja Manual (Opcional)
            </label>
            <input
              id="box-manual"
              type="text"
              placeholder="Ej: CAJA-2024-A"
              value={manualBoxNumber}
              onChange={(e) => setManualBoxNumber(e.target.value)}
              className="w-full bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-judicial-blue focus:outline-none transition-all"
            />
          </div>
          
          <button
            onClick={handleExtract}
            disabled={files.length === 0 || isProcessing}
            className="whitespace-nowrap bg-judicial-blue dark:bg-judicial-gold dark:text-judicial-blue text-white px-8 py-3 rounded-lg font-bold shadow-md hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 h-[46px]"
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Procesando...
              </>
            ) : (
              <>
                <Wand2 className="w-5 h-5" />
                Extraer Datos de Lote
              </>
            )}
          </button>
        </div>

        {isProcessing && (
          <div className="flex items-center gap-3 text-judicial-blue dark:text-judicial-gold font-medium animate-pulse">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>{statusMessage}</span>
          </div>
        )}

        {error && (
          <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 rounded-lg p-4 flex items-start gap-3 text-red-700 dark:text-red-400">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <p className="text-sm">{error}</p>
          </div>
        )}
      </div>

      {results.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              Resultados de Extracción
              <span className="bg-judicial-gold/20 text-judicial-blue dark:text-judicial-gold text-xs px-2.5 py-1 rounded-full border border-judicial-gold/30">
                {results.length} Cajas Detectadas
              </span>
            </h2>
            <button
              onClick={() => exportToExcel(results)}
              className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-green-700 transition-colors shadow-sm text-sm"
            >
              <Download className="w-4 h-4" />
              Descargar Excel
            </button>
          </div>
          <ResultsAccordion cajas={results} />
        </motion.div>
      )}
    </div>
  );
};
