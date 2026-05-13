import React, { useRef, useState } from 'react';
import { FileSpreadsheet, Upload, Download, AlertCircle, Loader2, Link as LinkIcon } from 'lucide-react';
import { importFromExcel, importFromGoogleSheetsUrl, exportToExcel } from '../services/excelService';
import { CajaData } from '../types';
import { ResultsAccordion } from './ResultsAccordion';
import { motion } from 'motion/react';

interface ExcelModuleProps {
  onDataImported?: (cajas: CajaData[]) => void;
  lastSheetUrl?: string;
  setLastSheetUrl?: (url: string) => void;
}

export const ExcelModule: React.FC<ExcelModuleProps> = ({ onDataImported, lastSheetUrl, setLastSheetUrl }) => {
  const [isImporting, setIsImporting] = useState(false);
  const [results, setResults] = useState<CajaData[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [sheetUrl, setSheetUrl] = useState(lastSheetUrl || '');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    setError(null);

    try {
      const data = await importFromExcel(file);
      setResults(data);
      if (onDataImported) onDataImported(data);
    } catch (err) {
      console.error(err);
      setError('Error al importar el archivo Excel. Asegúrate de que las columnas coincidan con el formato esperado.');
    } finally {
      setIsImporting(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleUrlImport = async () => {
    if (!sheetUrl.trim()) {
      setError('Por favor, ingresa una URL válida de Google Sheets.');
      return;
    }

    setIsImporting(true);
    setError(null);

    try {
      const data = await importFromGoogleSheetsUrl(sheetUrl);
      setResults(data);
      if (onDataImported) onDataImported(data);
      if (setLastSheetUrl) setLastSheetUrl(sheetUrl);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Error al importar desde Google Sheets. Asegúrate de que el documento sea público (Cualquier usuario con el enlace).');
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div className="judicial-card p-6 space-y-6">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-xl">
            <FileSpreadsheet className="w-8 h-8 text-green-600 dark:text-green-400" />
          </div>
          <div>
            <h2 className="text-xl font-bold">Gestión de Archivos Excel</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Sube un archivo Excel existente o ingresa la URL de un Google Sheets para visualizarlo o editarlo.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-400 dark:border-slate-600 rounded-xl p-8 hover:border-green-600 transition-all cursor-pointer flex flex-col items-center justify-center gap-4 bg-white dark:bg-slate-800 shadow-md"
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImport}
              accept=".xlsx, .xls"
              className="hidden"
            />
            <div className="bg-green-700 p-4 rounded-full text-white shadow-lg">
              <Upload className="w-8 h-8" />
            </div>
            <div className="text-center">
              <p className="font-black text-2xl text-black dark:text-white">Archivo Local</p>
              <p className="text-sm font-bold text-slate-700 dark:text-slate-300 mt-1">Seleccionar .xlsx, .xls</p>
            </div>
          </div>

          <div className="border-2 border-solid border-slate-300 dark:border-slate-600 rounded-xl p-8 flex flex-col justify-center gap-4 bg-white dark:bg-slate-800 shadow-md">
            <div className="text-center mb-2">
              <p className="font-black text-2xl text-black dark:text-white">Google Sheets</p>
              <p className="text-sm font-bold text-slate-700 dark:text-slate-300 mt-1">Debe ser un enlace público</p>
            </div>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="https://docs.google.com/spreadsheets/d/..."
                  value={sheetUrl}
                  onChange={(e) => setSheetUrl(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600 rounded-lg text-sm focus:ring-2 focus:ring-green-500 focus:outline-none transition-all"
                />
              </div>
              <button
                onClick={handleUrlImport}
                disabled={isImporting || !sheetUrl.trim()}
                className="bg-green-600 text-white px-4 py-2.5 rounded-lg font-bold text-sm hover:bg-green-700 transition-colors disabled:opacity-50 whitespace-nowrap"
              >
                Importar
              </button>
            </div>
          </div>
        </div>

        {isImporting && (
          <div className="flex items-center justify-center gap-3 text-green-600 font-medium py-4">
            <Loader2 className="w-5 h-5 animate-spin" />
            <span>Importando datos...</span>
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
            <h2 className="text-2xl font-bold">Datos Importados</h2>
            <button
              onClick={() => exportToExcel(results)}
              className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-green-700 transition-colors shadow-sm text-sm"
            >
              <Download className="w-4 h-4" />
              Exportar de Nuevo
            </button>
          </div>
          <ResultsAccordion cajas={results} />
        </motion.div>
      )}
    </div>
  );
};
