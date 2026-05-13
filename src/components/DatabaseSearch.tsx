import React, { useState } from 'react';
import { Search, Filter, CheckCircle2, Circle, Database, Info, PackageOpen, Edit2, X, Save, RefreshCw, ChevronDown, ChevronRight } from 'lucide-react';
import { Expediente, CajaData } from '../types';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

interface DatabaseSearchProps {
  cajas: CajaData[];
  selectedKeys: string[];
  onToggleSelection: (exp: Expediente) => void;
  onSelectMultiple: (exps: Expediente[], select: boolean) => void;
  onClearSelection: () => void;
  onEditExpediente: (boxId: string, docIdx: number, newCui: string, newTipoProceso: string) => void;
  lastSheetUrl?: string;
  onReloadSheet?: () => Promise<void>;
}

export const DatabaseSearch: React.FC<DatabaseSearchProps> = ({ cajas, selectedKeys, onToggleSelection, onSelectMultiple, onClearSelection, onEditExpediente, lastSheetUrl, onReloadSheet }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isReloading, setIsReloading] = useState(false);
  const [expandedBoxes, setExpandedBoxes] = useState<Record<string, boolean>>({});

  const toggleBox = (boxNum: string) => {
    setExpandedBoxes(prev => ({
      ...prev,
      [boxNum]: prev[boxNum] === undefined ? false : !prev[boxNum]
    }));
  };

  const handleReload = async () => {
    if (!onReloadSheet) return;
    setIsReloading(true);
    try {
      await onReloadSheet();
    } finally {
      setIsReloading(false);
    }
  };
  
  // Edit modal state
  const [editingExp, setEditingExp] = useState<(Expediente & { boxId: string, docIdx: number }) | null>(null);
  const [editCui, setEditCui] = useState('');
  const [editTipoProceso, setEditTipoProceso] = useState('');

  const openEditModal = (e: React.MouseEvent, exp: any) => {
    e.stopPropagation(); // prevent row selection
    setEditingExp(exp);
    setEditCui(exp.cui);
    setEditTipoProceso(exp.tipoProceso === 'DESCONOCIDO' ? '' : exp.tipoProceso);
  };

  const handleSaveEdit = () => {
    if (editingExp) {
      onEditExpediente(editingExp.boxId, editingExp.docIdx, editCui, editTipoProceso || 'DESCONOCIDO');
      setEditingExp(null);
    }
  };

  // Flatten all documents from all boxes into a search-friendly format
  const allExpedientes: (Expediente & { boxId: string, boxNum: string, uid: string, docIdx: number })[] = cajas.flatMap(caja => 
    caja.documentos.map((doc, docIdx) => ({
      cui: doc.cui,
      demandante: doc.ddte || '', // This is DDTE
      demandado: doc.nombre_apellidos, // This is DDO/INDO
      tipoProceso: doc.tipoProceso || 'DESCONOCIDO',
      claseProceso: 'N/A',
      ponente: 'N/A',
      estado: 'EXTRAÍDO',
      est: doc.est || '',
      bahia: doc.bahia || '',
      ddte: doc.ddte || '',
      boxId: caja.id,
      docIdx: docIdx,
      boxNum: caja.manualBoxNumber || caja.label.cajaNro || 'S/N',
      uid: `${caja.id}-${docIdx}`
    }))
  );

  const filteredData = allExpedientes.filter(exp => 
    exp.cui.includes(searchTerm) || 
    exp.demandante.toLowerCase().includes(searchTerm.toLowerCase()) ||
    exp.demandado.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Re-group filtered data by box number
  const groupedData: { [key: string]: typeof allExpedientes } = filteredData.reduce((acc, exp) => {
    if (!acc[exp.boxNum]) acc[exp.boxNum] = [];
    acc[exp.boxNum].push(exp);
    return acc;
  }, {} as { [key: string]: typeof allExpedientes });

  return (
    <div className="space-y-6">
      <div className="judicial-card p-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-8">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Buscar en base de datos extraída..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-judicial-blue transition-all"
            />
          </div>
          <div className="flex items-center gap-3 w-full md:w-auto">
            {lastSheetUrl && onReloadSheet && (
              <button
                onClick={handleReload}
                disabled={isReloading}
                className="flex items-center justify-center gap-2 px-6 py-3 bg-green-700 text-white border border-green-800 rounded-xl text-sm font-black hover:bg-green-800 transition-colors disabled:opacity-50 shadow-lg transform hover:scale-105"
                title="Recargar datos desde Google Sheets"
              >
                <RefreshCw className={cn("w-4 h-4", isReloading && "animate-spin")} />
                {isReloading ? "Recargando..." : "Recargar Excel"}
              </button>
            )}
            {selectedKeys.length > 0 && (
              <button 
                onClick={onClearSelection}
                className="px-6 py-3 bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900 rounded-xl text-sm font-bold hover:bg-red-100 transition-colors"
              >
                Limpiar Selección ({selectedKeys.length})
              </button>
            )}
          </div>
        </div>

        {Object.keys(groupedData).length > 0 ? (
          <div className="space-y-10">
            {Object.entries(groupedData).map(([boxNum, docs]) => {
              const isExpanded = expandedBoxes[boxNum] !== false; // true by default
              return (
              <div key={boxNum} className="space-y-4">
                <div 
                  className="flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/20 p-2 rounded-t-lg transition-colors group"
                  onClick={() => toggleBox(boxNum)}
                >
                  <button className="p-1 mr-1 text-slate-400 group-hover:text-judicial-blue dark:group-hover:text-judicial-gold transition-colors">
                    {isExpanded ? <ChevronDown className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
                  </button>
                  <PackageOpen className="w-5 h-5 text-judicial-gold" />
                  <h3 className="font-black uppercase tracking-widest text-sm text-slate-600 dark:text-slate-400">
                    Caja Nro: <span className="text-judicial-blue dark:text-judicial-gold">{boxNum}</span>
                  </h3>
                  <span className="text-[10px] bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full font-bold ml-2">
                    {docs.length} EXPEDIENTES
                  </span>
                  <div className="flex-1"></div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      const allSelected = docs.every(exp => selectedKeys.includes(exp.uid || `${exp.boxId}-${exp.cui}`));
                      onSelectMultiple(docs, !allSelected);
                    }}
                    className="text-[10px] bg-judicial-blue dark:bg-judicial-gold text-white dark:text-judicial-blue px-3 py-1.5 rounded-lg border border-judicial-blue/20 dark:border-judicial-gold/20 hover:opacity-90 font-bold transition-opacity"
                  >
                    {docs.every(exp => selectedKeys.includes(exp.uid || `${exp.boxId}-${exp.cui}`))
                      ? 'Deseleccionar Caja'
                      : 'Seleccionar Caja Completa'}
                  </button>
                </div>

                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden"
                    >
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left border-collapse">
                          <thead>
                            <tr className="text-slate-400 uppercase text-[9px] tracking-widest font-black">
                              <th className="p-3 w-12 text-center">SEL</th>
                              <th className="p-3 whitespace-nowrap">TIPO PROCESO</th>
                              <th className="p-3">ESTADO</th>
                              <th className="p-3">EST</th>
                              <th className="p-3">BAHÍA</th>
                              <th className="p-3">CUI</th>
                              <th className="p-3">DDTE</th>
                              <th className="p-3">DDO/INDO</th>
                              <th className="p-3 text-center">ACCIÓN</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-50 dark:divide-slate-800/50">
                            {docs.map((exp) => {
                              const isSelected = selectedKeys.includes(exp.uid);
                              const isCuiCorrect = exp.cui.length === 21;
                              return (
                                <tr 
                                  key={exp.uid} 
                                  className={cn(
                                    "group hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors cursor-pointer",
                                    isSelected && "bg-judicial-blue/5 dark:bg-judicial-gold/5"
                                  )}
                                  onClick={() => onToggleSelection(exp)}
                                >
                                  <td className="p-3 text-center">
                                    {isSelected ? (
                                      <CheckCircle2 className="w-5 h-5 text-green-600 mx-auto animate-in zoom-in duration-200" />
                                    ) : (
                                      <Circle className="w-5 h-5 text-slate-200 dark:text-slate-800 mx-auto" />
                                    )}
                                  </td>
                                  <td className="p-3 whitespace-nowrap">
                                    <span className="text-[10px] font-black tracking-wider uppercase text-slate-800 dark:text-slate-200">
                                      {exp.tipoProceso}
                                    </span>
                                  </td>
                                  <td className="p-3">
                                    {isCuiCorrect ? (
                                      <span className="text-[10px] bg-emerald-500 text-white font-black px-2.5 py-1 rounded shadow-sm tracking-wider uppercase">Correcto</span>
                                    ) : (
                                      <span className="text-[10px] bg-red-600 text-white font-black px-2.5 py-1 rounded shadow-sm tracking-wider uppercase">Incorrecto</span>
                                    )}
                                  </td>
                                  <td className="p-3 text-xs">{exp.est || '-'}</td>
                                  <td className="p-3 text-xs">{exp.bahia || '-'}</td>
                                  <td className="p-3 font-mono text-xs font-bold">{exp.cui}</td>
                                  <td 
                                    className="p-3 font-black text-black dark:text-white text-[13px] leading-tight max-w-[250px] truncate"
                                    title={exp.ddte || '-'}
                                  >
                                    {exp.ddte || '-'}
                                  </td>
                                  <td 
                                    className="p-3 font-black text-black dark:text-white text-[13px] leading-tight max-w-[250px] truncate"
                                    title={exp.demandado}
                                  >
                                    {exp.demandado}
                                  </td>
                                  <td className="p-3 text-center">
                                    <button
                                      onClick={(e) => openEditModal(e, exp)}
                                      className="p-1.5 text-slate-400 hover:text-judicial-blue dark:hover:text-judicial-gold rounded shadow-sm border border-transparent hover:border-slate-200 dark:hover:border-slate-700 transition-all focus:outline-none"
                                      title="Editar"
                                    >
                                      <Edit2 className="w-4 h-4" />
                                    </button>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )})}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400">
            <Database className="w-16 h-16 mb-4 opacity-10" />
            <p className="font-bold text-lg">Base de Datos Judicial Vacía</p>
            <p className="text-sm max-w-xs text-center">
              Realiza una extracción por imágenes o importa un Excel para poblar esta sección.
            </p>
          </div>
        )}
      </div>

      <div className="bg-judicial-blue text-white p-5 rounded-2xl flex items-center gap-4 shadow-lg border-l-4 border-judicial-gold">
        <Info className="w-6 h-6 text-judicial-gold shrink-0" />
        <div>
          <h4 className="font-bold text-sm uppercase tracking-wider mb-1">Central de Selección</h4>
          <p className="text-[11px] opacity-80 leading-tight">
            Los expedientes listados aquí provienen de tus extracciones activas. Selecciónalos para generar sus respectivos rótulos físicos en el módulo de impresión.
          </p>
        </div>
      </div>

      {editingExp && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">Editar Expediente</h3>
              <button onClick={() => setEditingExp(null)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">CUI (21 dígitos)</label>
                <input 
                  type="text" 
                  value={editCui} 
                  onChange={e => setEditCui(e.target.value)}
                  className="w-full text-sm p-3 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-judicial-blue outline-none transition-all font-mono"
                  placeholder="Ej: 080014089001202300010"
                />
                <p className="text-[10px] text-slate-500 mt-1">
                  Caracteres: <span className={cn("font-bold", editCui.length === 21 ? "text-green-500" : "text-red-500")}>{editCui.length}</span>/21
                </p>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">Tipo de Proceso</label>
                <input 
                  type="text" 
                  value={editTipoProceso} 
                  onChange={e => setEditTipoProceso(e.target.value)}
                  className="w-full text-sm p-3 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-judicial-blue outline-none transition-all uppercase"
                  placeholder="Ej: Ejecutivo, Penal..."
                />
              </div>
            </div>
            <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3">
              <button 
                onClick={() => setEditingExp(null)}
                className="px-4 py-2 text-sm font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors"
              >
                Cancelar
              </button>
              <button 
                onClick={handleSaveEdit}
                className="px-6 py-2 bg-judicial-blue text-white text-sm font-bold rounded-xl flex items-center gap-2 hover:bg-judicial-blue/90 shadow-md transition-all active:scale-95"
              >
                <Save className="w-4 h-4" />
                Guardar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
