import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Package, FileText, Download } from 'lucide-react';
import { CajaData } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface ResultsAccordionProps {
  cajas: CajaData[];
}

export const ResultsAccordion: React.FC<ResultsAccordionProps> = ({ cajas }) => {
  const [openId, setOpenId] = useState<string | null>(cajas.length > 0 ? cajas[0].id : null);

  const toggle = (id: string) => {
    setOpenId(openId === id ? null : id);
  };

  return (
    <div className="space-y-4">
      {cajas.map((caja) => (
        <div key={caja.id} className="judicial-card overflow-hidden">
          <button
            onClick={() => toggle(caja.id)}
            className="w-full flex items-center justify-between p-4 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-judicial-blue/10 dark:bg-judicial-gold/10 rounded-lg">
                <Package className="w-5 h-5 text-judicial-blue dark:text-judicial-gold" />
              </div>
              <div>
                <h3 className="font-bold text-lg">
                  Caja Nro: {caja.manualBoxNumber || caja.label.cajaNro || 'N/A'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                  {caja.label.corporacion || 'Sin Corporación'} | {caja.documentos.length} Documentos
                </p>
              </div>
            </div>
            {openId === caja.id ? <ChevronUp /> : <ChevronDown />}
          </button>

          <AnimatePresence>
            {openId === caja.id && (
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: 'auto' }}
                exit={{ height: 0 }}
                className="overflow-hidden"
              >
                <div className="p-4 pt-0 border-t border-slate-100 dark:border-slate-800">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 uppercase text-[10px] tracking-wider font-bold">
                          <th className="p-3 border-b border-slate-200 dark:border-slate-800">No. de caja</th>
                          <th className="p-3 border-b border-slate-200 dark:border-slate-800">TIPO PROCESO</th>
                          <th className="p-3 border-b border-slate-200 dark:border-slate-800">EST</th>
                          <th className="p-3 border-b border-slate-200 dark:border-slate-800">BAHÍA</th>
                          <th className="p-3 border-b border-slate-200 dark:border-slate-800">CUI</th>
                          <th className="p-3 border-b border-slate-200 dark:border-slate-800">DDTE</th>
                          <th className="p-3 border-b border-slate-200 dark:border-slate-800">DDO/INDO</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {caja.documentos.map((doc, idx) => (
                          <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                            <td className="p-3 font-mono">{caja.manualBoxNumber || caja.label.cajaNro}</td>
                            <td className="p-3">{doc.tipoProceso || '-'}</td>
                            <td className="p-3">{doc.est || ''}</td>
                            <td className="p-3">{doc.bahia || ''}</td>
                            <td className="p-3 font-mono text-xs">{doc.cui}</td>
                            <td className="p-3">{doc.ddte || ''}</td>
                            <td className="p-3 font-medium">{doc.nombre_apellidos}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  );
};
