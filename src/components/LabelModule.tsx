import React from 'react';
import { Printer, Trash2, LayoutGrid, FileText, Download, XCircle, Scale } from 'lucide-react';
import { Expediente } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import html2pdf from 'html2pdf.js';
import { ramaJudicialLogoBase64 } from '../logoBase64';

interface LabelModuleProps {
  selectedExpedientes: Expediente[];
  onRemoveSelection: (uid: string) => void;
  onClearSelection: () => void;
}

export const LabelModule: React.FC<LabelModuleProps> = ({ selectedExpedientes, onRemoveSelection, onClearSelection }) => {
  // Logic to group by box and then chunk by 15
  const groupedByBox = selectedExpedientes.reduce((acc, current) => {
    const boxKey = current.boxNum || 'S/N';
    if (!acc[boxKey]) {
      acc[boxKey] = [];
    }
    acc[boxKey].push(current);
    return acc;
  }, {} as Record<string, Expediente[]>);

  const pages: { boxNum: string; chunk: Expediente[]; startIdx: number }[] = [];
  
  Object.entries(groupedByBox).forEach(([boxNum, items]) => {
    const expedienteItems = items as Expediente[];
    for (let i = 0; i < expedienteItems.length; i += 15) {
      pages.push({
        boxNum,
        chunk: expedienteItems.slice(i, i + 15),
        startIdx: i + 1
      });
    }
  });

  const handlePrint = async () => {
    const container = document.getElementById('printable-labels-container');
    if (!container) return;
    
    // Temporarily remove spacing from container to prevent extra heights in PDF
    const originalContainerClass = container.className;
    container.className = ''; 

    // Remove shadows/borders from children for a clean PDF
    const children = Array.from(container.children) as HTMLElement[];
    const originalChildClasses = children.map(c => c.className);
    
    children.forEach((child, idx) => {
      // Clean up for print: bare minimum exact A4 size, plus explicit page break conditionally!
      // This guarantees zero blank pages.
      child.className = `w-[210mm] h-[297mm] mx-auto bg-white flex items-center justify-center ${
        idx < children.length - 1 ? 'html2pdf__page-break' : ''
      }`;
    });

    // Total A4 size: 210mm x 297mm. Content block: 190mm x 277mm.
    const opt = {
      margin: 0,
      filename: `Rotulos_Judiciales_${new Date().getTime()}.pdf`,
      image: { type: 'jpeg' as const, quality: 1.0 },
      html2canvas: { 
        scale: 2, 
        useCORS: true,
        letterRendering: true
      },
      jsPDF: { 
        unit: 'mm' as const, 
        format: 'a4' as const, 
        orientation: 'portrait' as const,
        compress: true
      },
      pagebreak: { mode: ['css', 'legacy'] }
    };
    
    await html2pdf().set(opt).from(container).save();
    
    // Restore DOM seamlessly
    container.className = originalContainerClass;
    children.forEach((child, idx) => {
      child.className = originalChildClasses[idx];
    });
  };

  return (
    <div className="space-y-8">
      {selectedExpedientes.length > 0 ? (
        <>
          <div className="flex items-center justify-between bg-white dark:bg-[#0f172a] p-4 rounded-2xl border border-line shadow-sm print:hidden">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-judicial-gold/10 rounded-lg">
                <FileText className="w-6 h-6 text-judicial-blue dark:text-judicial-gold" />
              </div>
              <div>
                <h2 className="font-bold text-lg">Cola de Impresión</h2>
                <p className="text-xs text-[#64748b] font-medium">{selectedExpedientes.length} expedientes seleccionados ({pages.length} páginas)</p>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={onClearSelection}
                className="flex items-center gap-2 px-4 py-2 text-[#dc2626] hover:bg-[#fef2f2] dark:hover:bg-[#450a0a]/20 rounded-xl transition-colors font-bold text-sm"
              >
                <Trash2 className="w-4 h-4" />
                Vaciar
              </button>
              <button
                onClick={handlePrint}
                className="flex items-center gap-2 px-6 py-2 bg-judicial-blue dark:bg-judicial-gold text-white dark:text-judicial-blue rounded-xl font-bold text-sm shadow-md hover:opacity-90 transition-all"
              >
                <Printer className="w-4 h-4" />
                Descargar Todo ({pages.length} Rótulos)
              </button>
            </div>
          </div>

          <div id="printable-labels-container" className="space-y-8 print:space-y-0">
            {pages.map((page, pageIdx) => (
              <div 
                key={`${page.boxNum}-${pageIdx}`}
                className={`w-[210mm] h-[297mm] mx-auto bg-white flex items-center justify-center print:shadow-none shadow-xl border border-[#f1f5f9] print:border-none ${pageIdx < pages.length - 1 ? 'break-after-page' : ''}`}
              >
                <div className="w-[190mm] h-[277mm] bg-white p-[5mm] font-sans text-black overflow-hidden flex flex-col border border-black relative">
                  {/* Header Section */}
                  <div className="border border-black flex">
                    <div className="w-[65%] p-2 border-r border-black flex items-center justify-center">
                      <div className="w-[80%] max-w-[280px] h-20 flex-shrink-0 -translate-y-[2px]">
                        <img 
                          src={ramaJudicialLogoBase64}
                          alt="Rama Judicial Logo"
                          className="w-full h-full object-contain object-center"
                        />
                      </div>
                    </div>
                    <div className="w-[35%] flex flex-col">
                      <div className="flex-1 flex items-center justify-center pb-1 border-b border-black font-black text-xl bg-white -translate-y-[2px]">
                        CAJA Nº {page.boxNum}
                      </div>
                      <div className="flex h-10">
                        <div className="flex-1 border-r border-black flex flex-col">
                          <div className="text-[9px] font-bold border-b border-black text-center py-1 bg-[#f8fafc]">
                            <div className="-translate-y-[2px]">Transferencia</div>
                          </div>
                          <div className="flex-1"></div>
                        </div>
                        <div className="flex-1 flex flex-col">
                          <div className="text-[9px] font-bold border-b border-black text-center py-1 bg-[#f8fafc]">
                            <div className="-translate-y-[2px]">Archivo Central</div>
                          </div>
                          <div className="flex-1"></div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* General Info Section */}
                  <div className="border-x border-b border-black">
                    {[
                      { label: 'Corporación:', value: 'Rama Judicial' },
                      { label: 'Unidad Administrativa:', value: 'Centro De Servicio Sistema Penal Acusatorio' },
                      { label: 'Oficina Productora:', value: 'SPOA' },
                      { label: 'Serie:', value: 'Procesos Judiciales' },
                      { label: 'Subserie:', value: 'Expedientes Procesos Judiciales Penales' },
                      { label: 'Fechas extremas:', value: '2024 - 2026' },
                    ].map((row, i) => (
                      <div key={i} className="flex border-b border-black last:border-b-0 min-h-[24px] items-center">
                        <div className="w-1/4 p-1 text-[9px] font-bold border-r border-black -translate-y-[2px]">{row.label}</div>
                        <div className="w-3/4 p-1 text-[10px] font-medium leading-tight -translate-y-[2px]">{row.value}</div>
                      </div>
                    ))}
                  </div>

                  {/* Content Table Header */}
                  <div className="border-x border-b border-black text-center py-1.5">
                    <div className="font-bold text-[11px] uppercase -translate-y-[2px]">Contenido</div>
                    <div className="font-bold text-[13px] -translate-y-[2px]">Descripción del contenido de la carpeta</div>
                    <div className="text-[9px] font-medium px-4 -translate-y-[2px]">
                      (Parte: demandante, demandado, denunciante, accionante, etc. y/o Nombre de la carpeta)
                    </div>
                  </div>
                  <div className="border-x border-b border-black flex text-center font-bold text-[9px] bg-[#f8fafc] min-h-[30px] items-center">
                    <div className="w-[7%] border-r border-black p-1 h-full flex items-center justify-center -translate-y-[2px]">No.</div>
                    <div className="w-[33%] border-r border-black p-1 h-full flex items-center justify-center -translate-y-[2px]">No. Radicado y/o No. de identificación</div>
                    <div className="w-[60%] p-1 h-full flex items-center justify-center -translate-y-[2px]">Descripción del contenido de la carpeta</div>
                  </div>

                  {/* Dynamic Results Rows */}
                  <div className="border-x border-b border-black flex-1 flex flex-col overflow-hidden">
                    {Array.from({ length: 15 }).map((_, idx) => {
                      const exp = page.chunk[idx];
                      const rowNum = page.startIdx + idx;
                      if (exp) {
                        return (
                          <div key={exp.uid || `${exp.boxId}-${exp.cui}-${idx}`} className="flex-1 flex border-b border-black last:border-b-0 min-h-[26px] items-center group relative">
                            <button 
                              onClick={() => onRemoveSelection(exp.uid || `${exp.boxId}-${exp.cui}`)}
                              className="absolute -left-8 bg-[#ef4444] text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity print:hidden"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                            <div className="w-[7%] p-1 text-[10px] border-r border-black h-full flex items-center justify-center -translate-y-[2px]">{rowNum}.</div>
                            <div className="w-[33%] p-1 text-[10px] font-mono border-r border-black h-full flex items-center justify-center -translate-y-[2px]">{exp.cui}</div>
                            <div className="w-[60%] p-1 text-[8.5px] leading-tight -translate-y-[2px] h-full flex items-center">
                              <span className="uppercase">
                                {exp.demandado || '-'}
                              </span>
                            </div>
                          </div>
                        );
                      }
                      return (
                        <div key={`empty-${idx}`} className="flex-1 flex border-b border-black last:border-b-0 h-[26px]">
                          <div className="w-[7%] border-r border-black h-full"></div>
                          <div className="w-[33%] border-r border-black h-full"></div>
                          <div className="w-[60%] h-full"></div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Archivo Central Section */}
                  <div className="border-x border-b border-black">
                    <div className="p-1 px-2 text-[9px] font-bold border-b border-black italic bg-[#f8fafc]">
                      <div className="-translate-y-[2px]">*Uso exclusivo Archivo Central</div>
                    </div>
                    <div className="flex border-b border-black">
                      <div className="w-1/2 flex border-r border-black">
                        <div className="w-1/3 p-1.5 text-[9px] font-bold border-r border-black -translate-y-[2px]">Ubicación:</div>
                        <div className="w-2/3 p-1.5 flex gap-2 -translate-y-[2px]">
                          <span className="text-[9px] font-bold">Edificio:</span>
                          <span className="flex-1"></span>
                        </div>
                      </div>
                      <div className="w-1/2 flex">
                        <div className="w-1/3 p-1.5 text-[9px] font-bold border-r border-black -translate-y-[2px]">Depósito:</div>
                        <div className="w-2/3 p-1.5"></div>
                      </div>
                    </div>
                    <div className="flex">
                      <div className="w-1/2 flex border-r border-black">
                        <div className="w-1/3 p-1.5 text-[9px] font-bold border-r border-black"></div>
                        <div className="w-2/3 p-1.5 flex gap-2 -translate-y-[2px]">
                          <span className="text-[9px] font-bold">Estante:</span>
                          <span className="flex-1"></span>
                        </div>
                      </div>
                      <div className="w-1/2 flex">
                        <div className="w-1/3 p-1.5 text-[9px] font-bold border-r border-black -translate-y-[2px]">Entrepaño:</div>
                        <div className="w-2/3 p-1.5"></div>
                      </div>
                    </div>
                  </div>

                  {/* Footer Signatories Table */}
                  <div className="mt-4 border border-black text-[7px] text-center uppercase">
                    <div className="grid grid-cols-4 font-bold border-b border-black bg-[#f1f5f9]">
                      <div className="p-1 border-r border-black -translate-y-[1px]">CÓDIGO</div>
                      <div className="p-1 border-r border-black -translate-y-[1px]">ELABORÓ</div>
                      <div className="p-1 border-r border-black -translate-y-[1px]">REVISÓ</div>
                      <div className="p-1 -translate-y-[1px]">APROBÓ</div>
                    </div>
                    <div className="grid grid-cols-4">
                      <div className="p-1 border-r border-black flex items-center justify-center font-bold">F-AGD-15</div>
                      <div className="p-1 border-r border-black">Líder del Proceso</div>
                      <div className="p-1 border-r border-black">SIGMA-CENDOJ</div>
                      <div className="p-1">Comité de Líderes del SIGCMA</div>
                    </div>
                    <div className="grid grid-cols-4 font-bold border-y border-black bg-[#f1f5f9]">
                      <div className="p-1 border-r border-black -translate-y-[1px]">VERSIÓN</div>
                      <div className="p-1 border-r border-black -translate-y-[1px]">FECHA</div>
                      <div className="p-1 border-r border-black -translate-y-[1px]">FECHA</div>
                      <div className="p-1 -translate-y-[1px]">FECHA</div>
                    </div>
                    <div className="grid grid-cols-4">
                      <div className="p-1 border-r border-black flex items-center justify-center font-bold">2</div>
                      <div className="p-1 border-r border-black">18/06/2023</div>
                      <div className="p-1 border-r border-black">12/07/2023</div>
                      <div className="p-1">22/08/2023</div>
                    </div>
                  </div>
                  
                  <div className="mt-2 text-[7px] text-[#94a3b8] flex justify-between italic uppercase">
                    <span>Centro de Documentación Judicial CENDOJ - Formato Rótulo Cajas de Archivo F-AGD-15</span>
                    <span>Extractor Judicial IA • Rama Judicial de Colombia</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="flex flex-col items-center justify-center py-32 text-center">
          <div className="bg-[#f1f5f9] dark:bg-[#1e293b] p-8 rounded-full mb-6">
            <LayoutGrid className="w-16 h-16 text-[#cbd5e1] dark:text-[#475569]" />
          </div>
          <h3 className="text-xl font-bold mb-2">No hay rótulos seleccionados</h3>
          <p className="text-[#64748b] max-w-xs mb-8">
            Ve a la pestaña de "Búsqueda" para seleccionar los procesos que deseas imprimir.
          </p>
        </div>
      )}
    </div>
  );
};
