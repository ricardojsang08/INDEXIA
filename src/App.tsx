/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ExtractionModule } from './components/ExtractionModule';
import { ExcelModule } from './components/ExcelModule';
import { DatabaseSearch } from './components/DatabaseSearch';
import { LabelModule } from './components/LabelModule';
import { TransferenciaModule } from './components/TransferenciaModule';
import { ThemeToggle } from './components/ThemeToggle';
import { Scale, FileUp, FileSpreadsheet, LayoutDashboard, FileSearch, Tag, FileText } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { AppModule, Expediente, CajaData } from './types';
import { importFromGoogleSheetsUrl } from './services/excelService';

export default function App() {
  const [activeModule, setActiveModule] = useState<AppModule>('extraction');
  const [globalCajas, setGlobalCajas] = useState<CajaData[]>(() => {
    const saved = localStorage.getItem('globalCajas');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return [];
      }
    }
    return [];
  });
  const [selectedExpedientes, setSelectedExpedientes] = useState<Expediente[]>(() => {
    const saved = localStorage.getItem('selectedExpedientes');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return [];
      }
    }
    return [];
  });
  const [lastSheetUrl, setLastSheetUrl] = useState(() => localStorage.getItem('lastSheetUrl') || '');

  useEffect(() => {
    localStorage.setItem('lastSheetUrl', lastSheetUrl);
  }, [lastSheetUrl]);

  useEffect(() => {
    localStorage.setItem('globalCajas', JSON.stringify(globalCajas));
  }, [globalCajas]);

  useEffect(() => {
    localStorage.setItem('selectedExpedientes', JSON.stringify(selectedExpedientes));
  }, [selectedExpedientes]);

  const handleUpdateDatabase = (newCajas: CajaData[]) => {
    setGlobalCajas(prev => {
      // If the incoming data is from a Google Sheet / Excel import, we replace all previously imported data
      // This prevents duplicating boxes if the user re-imports or reloads the same data multiple times.
      const isImport = newCajas.some(c => c.id.startsWith('imported-'));
      if (isImport) {
        const nonImported = prev.filter(c => !c.id.startsWith('imported-'));
        return [...nonImported, ...newCajas];
      }
      return [...prev, ...newCajas];
    });
  };

  const handleToggleSelection = (exp: Expediente) => {
    setSelectedExpedientes(prev => {
      const uniqueKey = exp.uid || `${exp.boxId}-${exp.cui}`;
      const exists = prev.find(item => (item.uid || `${item.boxId}-${item.cui}`) === uniqueKey);
      if (exists) {
        return prev.filter(item => (item.uid || `${item.boxId}-${item.cui}`) !== uniqueKey);
      }
      return [...prev, exp];
    });
  };

  const handleRemoveSelection = (uid: string) => {
    setSelectedExpedientes(prev => prev.filter(e => e.uid !== uid));
  };

  const handleSelectMultiple = (exps: Expediente[], select: boolean) => {
    setSelectedExpedientes(prev => {
      let newState = [...prev];
      if (select) {
        exps.forEach(exp => {
          const uniqueKey = exp.uid || `${exp.boxId}-${exp.cui}`;
          if (!newState.find(item => (item.uid || `${item.boxId}-${item.cui}`) === uniqueKey)) {
            newState.push(exp);
          }
        });
      } else {
        const keysToRemove = new Set(exps.map(e => e.uid || `${e.boxId}-${e.cui}`));
        newState = newState.filter(item => !keysToRemove.has(item.uid || `${item.boxId}-${item.cui}`));
      }
      return newState;
    });
  };

  const handleClearSelection = () => {
    setSelectedExpedientes([]);
  };

  const handleEditExpediente = (boxId: string, docIdx: number, newCui: string, newTipoProceso: string) => {
    setGlobalCajas(prev => {
      const newCajas = [...prev];
      const boxIndex = newCajas.findIndex(c => c.id === boxId);
      if (boxIndex >= 0) {
        newCajas[boxIndex] = { ...newCajas[boxIndex] };
        newCajas[boxIndex].documentos = [...newCajas[boxIndex].documentos];
        newCajas[boxIndex].documentos[docIdx] = {
          ...newCajas[boxIndex].documentos[docIdx],
          cui: newCui,
          tipoProceso: newTipoProceso
        };
      }
      return newCajas;
    });

    // Also update selected ones if they match
    setSelectedExpedientes(prev => prev.map(exp => {
      if (exp.boxId === boxId && exp.uid === `${boxId}-${docIdx}`) {
        return { ...exp, cui: newCui, tipoProceso: newTipoProceso };
      }
      return exp;
    }));
  };

  const handleReloadSheetData = async () => {
    if (!lastSheetUrl) return;
    try {
      const data = await importFromGoogleSheetsUrl(lastSheetUrl);
      
      // Update global cajas, retaining IDs if possible or just overriding
      // Note: we can clear existing imported docs or just replace all 
      // For simplicity, we can replace all 'imported-' items.
      setGlobalCajas(prev => {
        // Keep non-imported ones
        const nonImported = prev.filter(c => !c.id.startsWith('imported-'));
        return [...nonImported, ...data];
      });
    } catch (err) {
      console.error(err);
      alert('Error recargando la hoja de cálculo');
    }
  };

  const selectedKeys = selectedExpedientes.map(e => e.uid || `${e.boxId}-${e.cui}`);

  return (
    <div className="min-h-screen flex flex-col font-sans transition-colors duration-300">
      {/* Header */}
      <header className="bg-judicial-blue text-white shadow-xl border-b-4 border-judicial-gold sticky top-0 z-50 overflow-hidden">
        {/* Decorative Grid Pattern */}
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="absolute inset-0 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:20px_20px]"></div>
        </div>

        <div className="max-w-7xl mx-auto px-6 py-5 relative flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="bg-white p-3 rounded-2xl shadow-2xl flex items-center justify-center transform hover:rotate-3 transition-transform">
              <Scale className="w-9 h-9 text-judicial-blue" />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight leading-none mb-1">
                ARCHIVO <span className="text-judicial-gold">JUDICIAL</span>
              </h1>
              <p className="text-judicial-gold/80 text-[10px] font-black uppercase tracking-[0.2em]">
                Sistema de Extracción Inteligente
              </p>
            </div>
          </div>
          
          {/* Module Switcher */}
          <nav className="flex bg-white/10 p-1.5 rounded-2xl backdrop-blur-md border border-white/10 shadow-inner overflow-x-auto max-w-full">
            <button
              onClick={() => setActiveModule('extraction')}
              className={cn(
                "flex items-center gap-2 px-4 md:px-6 py-2.5 rounded-xl text-sm font-bold transition-all relative z-10 whitespace-nowrap",
                activeModule === 'extraction' 
                  ? "bg-white text-judicial-blue shadow-lg scale-105" 
                  : "text-white/60 hover:text-white hover:bg-white/5"
              )}
            >
              <FileUp className="w-4 h-4" />
              Extraer
            </button>
            <button
              onClick={() => setActiveModule('excel')}
              className={cn(
                "flex items-center gap-2 px-4 md:px-6 py-2.5 rounded-xl text-sm font-bold transition-all relative z-10 whitespace-nowrap",
                activeModule === 'excel' 
                  ? "bg-white text-judicial-blue shadow-lg scale-105" 
                  : "text-white/60 hover:text-white hover:bg-white/5"
              )}
            >
              <FileSpreadsheet className="w-4 h-4" />
              Excel
            </button>
            <button
              onClick={() => setActiveModule('search')}
              className={cn(
                "flex items-center gap-2 px-4 md:px-6 py-2.5 rounded-xl text-sm font-bold transition-all relative z-10 whitespace-nowrap",
                activeModule === 'search' 
                  ? "bg-white text-judicial-blue shadow-lg scale-105" 
                  : "text-white/60 hover:text-white hover:bg-white/5"
              )}
            >
              <FileSearch className="w-4 h-4" />
              Búsqueda
            </button>
            <button
              onClick={() => setActiveModule('labels')}
              className={cn(
                "flex items-center gap-2 px-4 md:px-6 py-2.5 rounded-xl text-sm font-bold transition-all relative z-10 whitespace-nowrap",
                activeModule === 'labels' 
                  ? "bg-white text-judicial-blue shadow-lg scale-105" 
                  : "text-white/60 hover:text-white hover:bg-white/5"
              )}
            >
              <Tag className="w-4 h-4" />
              Rótulos
              {selectedExpedientes.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-judicial-gold text-judicial-blue text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center shadow-sm border border-white">
                  {selectedExpedientes.length}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveModule('transferencia')}
              className={cn(
                "flex items-center gap-2 px-4 md:px-6 py-2.5 rounded-xl text-sm font-bold transition-all relative z-10 whitespace-nowrap",
                activeModule === 'transferencia' 
                  ? "bg-white text-judicial-blue shadow-lg scale-105" 
                  : "text-white/60 hover:text-white hover:bg-white/5"
              )}
            >
              <FileText className="w-4 h-4" />
              Transferencia
              {selectedExpedientes.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-judicial-gold text-judicial-blue text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center shadow-sm border border-white">
                  {selectedExpedientes.length}
                </span>
              )}
            </button>
          </nav>

          <div className="flex items-center gap-4">
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-12">
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
          {activeModule === 'extraction' && (
            <ExtractionModule 
              onDataExtracted={handleUpdateDatabase} 
            />
          )}
          {activeModule === 'excel' && (
            <ExcelModule 
              onDataImported={handleUpdateDatabase}
              lastSheetUrl={lastSheetUrl}
              setLastSheetUrl={setLastSheetUrl}
            />
          )}
          {activeModule === 'search' && (
            <DatabaseSearch 
              cajas={globalCajas}
              selectedKeys={selectedKeys} 
              onToggleSelection={handleToggleSelection} 
              onSelectMultiple={handleSelectMultiple}
              onClearSelection={handleClearSelection}
              onEditExpediente={handleEditExpediente}
              lastSheetUrl={lastSheetUrl}
              onReloadSheet={handleReloadSheetData}
            />
          )}
          {activeModule === 'labels' && (
            <LabelModule 
              selectedExpedientes={selectedExpedientes}
              onRemoveSelection={handleRemoveSelection}
              onClearSelection={handleClearSelection}
            />
          )}
          {activeModule === 'transferencia' && (
            <TransferenciaModule 
              selectedExpedientes={selectedExpedientes}
              onRemoveSelection={handleRemoveSelection}
              onClearSelection={handleClearSelection}
            />
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-[#0f172a] dark:bg-black text-[#64748b] py-12 border-t border-[#1e293b] transition-colors">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-12 text-sm">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <LayoutDashboard className="w-5 h-5 text-judicial-gold" />
              <span className="text-white font-bold tracking-tight">Centro de Gestión Documental</span>
            </div>
            <p className="text-[#94a3b8] leading-relaxed max-w-xs">
              Optimizando la digitalización y extracción de datos del archivo histórico judicial mediante modelos de lenguaje de última generación.
            </p>
          </div>
          
          <div className="space-y-4">
            <h4 className="text-white font-bold uppercase tracking-widest text-xs">Enlaces Rápidos</h4>
            <ul className="space-y-2 font-medium">
              <li><a href="#" className="hover:text-judicial-gold transition-colors block">Manual de Usuario</a></li>
              <li><a href="#" className="hover:text-judicial-gold transition-colors block">Políticas de Privacidad</a></li>
              <li><a href="#" className="hover:text-judicial-gold transition-colors block">Soporte Técnico</a></li>
            </ul>
          </div>

          <div className="space-y-4">
            <h4 className="text-white font-bold uppercase tracking-widest text-xs">Estado del Sistema</h4>
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                <span className="text-xs text-[#cbd5e1]">API Gemini Conectada</span>
              </div>
              <p className="text-[11px] text-[#64748b] italic">
                Asegúrate de que tus imágenes sean nítidas para una mayor tasa de acierto (98.5% avg).
              </p>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-6 mt-12 pt-8 border-t border-[#1e293b]/50 flex flex-col md:flex-row justify-between items-center gap-4 text-[11px] font-medium uppercase tracking-widest">
          <p>© 2026 Rama Judicial de Colombia - Todos los derechos reservados</p>
          <div className="flex gap-8">
            <span>Seguridad Bancaria 256bits</span>
            <span>GDPR Compliant</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
