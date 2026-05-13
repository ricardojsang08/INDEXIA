import React, { useState, useEffect } from 'react';
import { Expediente } from '../types';
import { Download, FileText, Trash2 } from 'lucide-react';
import html2pdf from 'html2pdf.js';
import { ramaJudicialLogoBase64 } from '../logoBase64';

interface TransferenciaModuleProps {
  selectedExpedientes: Expediente[];
  onRemoveSelection: (uid: string) => void;
  onClearSelection: () => void;
}

export function TransferenciaModule({ 
  selectedExpedientes, 
  onRemoveSelection, 
  onClearSelection 
}: TransferenciaModuleProps) {
  const [actaNo, setActaNo] = useState('001');
  const [lugar, setLugar] = useState('Centro de Servicios de los Juzgados Penales de Barranquilla');
  const [unidadEntrega, setUnidadEntrega] = useState('Centro de Servicios de los Juzgados Penales de Barranquilla');
  const [participantes, setParticipantes] = useState('');
  const [elaboradoPor, setElaboradoPor] = useState('');
  const [responsableEntrega, setResponsableEntrega] = useState('');
  const [responsableRecibe, setResponsableRecibe] = useState('');
  const [observaciones, setObservaciones] = useState('Sin observaciones.');

  const [currentDateTime, setCurrentDateTime] = useState('');
  const [currentDay, setCurrentDay] = useState('');
  const [currentMonth, setCurrentMonth] = useState('');
  const [currentYear, setCurrentYear] = useState('');

  const [isGenerating, setIsGenerating] = useState(false);

  const updateDateTime = () => {
    const now = new Date();
    
    const d = now.getDate().toString().padStart(2, '0');
    const m = (now.getMonth() + 1).toString().padStart(2, '0');
    const y = now.getFullYear();
    let hr = now.getHours();
    const min = now.getMinutes().toString().padStart(2, '0');
    const ampm = hr >= 12 ? 'P. M.' : 'A. M.';
    hr = hr % 12;
    hr = hr ? hr : 12;
    const hrStr = hr.toString().padStart(2, '0');
    
    setCurrentDateTime(`${d}/${m}/${y}, ${hrStr}:${min} ${ampm}`);
    setCurrentDay(now.getDate().toString());
    setCurrentMonth(now.toLocaleString('es-CO', { month: 'long' }).toLowerCase());
    setCurrentYear(now.getFullYear().toString());
  };

  useEffect(() => {
    updateDateTime();
  }, []);

  const handlePrint = async () => {
    setIsGenerating(true);
    updateDateTime();
    
    setTimeout(async () => {
      const element = document.getElementById('acta-transferencia-print');
      if (element) {
        const opt = {
          margin: 0,
          filename: `Acta_Transferencia_${Date.now()}.pdf`,
          image: { type: 'jpeg', quality: 0.98 },
          html2canvas: { scale: 2, useCORS: true },
          jsPDF: { unit: 'mm', format: [190, 277], orientation: 'portrait' }
        };
        await html2pdf().set(opt).from(element).save();
      }
      setIsGenerating(false);
    }, 500);
  };

  const boxesMap = selectedExpedientes.reduce((acc, exp) => {
    const bNum = exp.boxNum || 'S/N';
    if (!acc[bNum]) acc[bNum] = 0;
    acc[bNum]++;
    return acc;
  }, {} as Record<string, number>);

  const totalCajas = Object.keys(boxesMap).length;
  const totalCarpetas = selectedExpedientes.length;
  const detalleCajas = Object.entries(boxesMap).map(([box, count]) => `${box} (${count})`).join(', ');

  return (
    <div className="flex flex-col lg:flex-row gap-8">
      {/* Configuration Sidebar */}
      <div className="lg:w-80 flex-shrink-0 space-y-6">
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-xl border border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3 mb-6 pb-6 border-b border-slate-100 dark:border-slate-800">
            <div className="w-10 h-10 bg-judicial-blue/10 dark:bg-judicial-gold/10 rounded-xl flex items-center justify-center">
              <FileText className="w-5 h-5 text-judicial-blue dark:text-judicial-gold" />
            </div>
            <div>
              <h2 className="font-bold text-slate-900 dark:text-white">Datos del Acta</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Complete la información para generar el formato.</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Acta No.</label>
              <input 
                type="text" 
                value={actaNo} 
                onChange={e => setActaNo(e.target.value)}
                className="w-full text-sm p-2 bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-judicial-blue outline-none transition-all"
              />
            </div>
            
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Lugar</label>
              <input 
                type="text" 
                value={lugar} 
                onChange={e => setLugar(e.target.value)}
                className="w-full text-sm p-2 bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-judicial-blue outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Unidad que entrega</label>
              <input 
                type="text" 
                value={unidadEntrega} 
                onChange={e => setUnidadEntrega(e.target.value)}
                className="w-full text-sm p-2 bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-judicial-blue outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Participantes</label>
              <input 
                type="text" 
                value={participantes} 
                onChange={e => setParticipantes(e.target.value)}
                className="w-full text-sm p-2 bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-judicial-blue outline-none transition-all"
                placeholder="Nombres..."
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Elaborado por</label>
              <input 
                type="text" 
                value={elaboradoPor} 
                onChange={e => setElaboradoPor(e.target.value)}
                className="w-full text-sm p-2 bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-judicial-blue outline-none transition-all"
                placeholder="Nombres..."
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Responsable Archivo Gestión / Entrega</label>
              <input 
                type="text" 
                value={responsableEntrega} 
                onChange={e => setResponsableEntrega(e.target.value)}
                className="w-full text-sm p-2 bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-judicial-blue outline-none transition-all"
                placeholder="Nombres..."
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Responsable Archivo Central / Recibe</label>
              <input 
                type="text" 
                value={responsableRecibe} 
                onChange={e => setResponsableRecibe(e.target.value)}
                className="w-full text-sm p-2 bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-judicial-blue outline-none transition-all"
                placeholder="Nombres..."
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Observaciones</label>
              <textarea 
                value={observaciones} 
                onChange={e => setObservaciones(e.target.value)}
                rows={3}
                className="w-full text-sm p-2 bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-judicial-blue resize-none transition-all"
              />
            </div>
          </div>
        </div>

        <button
          onClick={handlePrint}
          disabled={selectedExpedientes.length === 0 || isGenerating}
          className="w-full judicial-btn bg-judicial-blue text-white disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {isGenerating ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <Download className="w-5 h-5" />
          )}
          {isGenerating ? 'Generando PDF...' : 'Generar PDF'}
        </button>

        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-xl border border-slate-200 dark:border-slate-800">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">
              Expedientes ({selectedExpedientes.length})
            </h3>
            {selectedExpedientes.length > 0 && (
              <button 
                onClick={onClearSelection}
                className="text-[10px] text-red-500 hover:underline font-bold"
              >
                Limpiar todo
              </button>
            )}
          </div>
          <div className="max-h-[200px] overflow-y-auto pr-2 space-y-2">
            {selectedExpedientes.map((exp, idx) => (
              <div 
                key={exp.uid || idx} 
                className="flex items-center justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-800/50 text-[10px] border border-slate-200/50 dark:border-slate-700/50 group"
              >
                <div className="truncate pr-2 select-none">
                  <span className="font-bold text-judicial-blue dark:text-judicial-gold mr-1">
                    [Cj {exp.boxNum || 'S/N'}]
                  </span>
                  {exp.cui}
                </div>
                <button
                  onClick={() => onRemoveSelection(exp.uid || `${exp.boxId}-${exp.cui}`)}
                  className="p-1 rounded-full text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 opacity-0 group-hover:opacity-100 transition-opacity"
                  title="Remover"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
            {selectedExpedientes.length === 0 && (
              <div className="text-center py-4 text-slate-400 dark:text-slate-500 text-xs text-balance">
                No hay expedientes seleccionados. Vaya al buscador para agregar expedientes.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* PDF Preview */}
      <div className="flex-1 bg-slate-100 rounded-3xl p-4 md:p-8 flex items-start justify-center overflow-x-auto shadow-inner border border-slate-200/50">
        <div 
          id="acta-transferencia-print"
          className="w-[190mm] h-[277mm] bg-white shadow-2xl relative text-black overflow-hidden font-sans border border-black flex flex-col p-[5mm]"
        >
          {/* Main content wrapper */}
          <div className="flex-1 flex flex-col w-full">
            {/* Header section matching rotulos style closely, without absolute text */}
            <div className="flex justify-between items-center mb-6 pb-2 border-b border-black">
              <div className="w-[65%] flex items-center justify-center border-r border-black p-2 h-24">
                <div className="w-[80%] max-w-[280px] h-20 flex-shrink-0 -translate-y-[2px]">
                  <img src={ramaJudicialLogoBase64} alt="Logo" className="w-full h-full object-contain object-center" />
                </div>
              </div>
              <div className="w-[35%] flex flex-col items-center justify-center p-2">
                <h1 className="font-black text-xl font-sans mt-2">SIGCMA</h1>
              </div>
            </div>
            
            <h2 className="text-center font-bold text-[16px] mb-5 font-sans tracking-wide">
              ACTA DE TRANSFERENCIA DE DOCUMENTOS
            </h2>

            {/* Form Table */}
            <table className="w-full border-collapse text-[13px] border border-black font-sans mb-4">
              <tbody>
                <tr className="border-b border-black">
                  <td className="w-1/3 p-1.5 font-bold border-r border-black align-top bg-[#f8f8f8]">Acta No.</td>
                  <td className="w-2/3 p-1.5 align-top">{actaNo}</td>
                </tr>
                <tr className="border-b border-black">
                  <td className="p-1.5 font-bold border-r border-black align-top bg-[#f8f8f8]">Fecha y Hora</td>
                  <td className="p-1.5 align-top">{currentDateTime}</td>
                </tr>
                <tr className="border-b border-black">
                  <td className="p-1.5 font-bold border-r border-black align-top bg-[#f8f8f8]">Lugar</td>
                  <td className="p-1.5 align-top">{lugar}</td>
                </tr>
                <tr className="border-b border-black">
                  <td className="p-1.5 font-bold border-r border-black align-top bg-[#f8f8f8]">Unidad que entrega</td>
                  <td className="p-1.5 align-top">{unidadEntrega}</td>
                </tr>
                <tr className="border-b border-black">
                  <td className="p-1.5 font-bold border-r border-black align-top bg-[#f8f8f8]">Propósito</td>
                  <td className="p-1.5 align-top whitespace-pre-line leading-tight">
                    Realizar la transferencia de:
                    {'\n'}• Total Cajas: {totalCajas} (Ref: x200)
                    {'\n'}• Total Carpetas: {totalCarpetas}
                    {'\n'}• Detalle Cajas: {detalleCajas}
                  </td>
                </tr>
                <tr className="border-b border-black">
                  <td className="p-1.5 font-bold border-r border-black align-top bg-[#f8f8f8]">Participantes</td>
                  <td className="p-1.5 align-top">{participantes}</td>
                </tr>
                <tr className="border-b border-black">
                  <td className="p-1.5 font-bold border-r border-black align-top bg-[#f8f8f8]">Elaborado por</td>
                  <td className="p-1.5 align-top">{elaboradoPor}</td>
                </tr>
                <tr className="border-b border-black">
                  <td className="p-1.5 font-bold border-r border-black align-top bg-[#f8f8f8]">Responsable Archivo Gestión / Entrega</td>
                  <td className="p-1.5 align-top">{responsableEntrega}</td>
                </tr>
                <tr className="border-b border-black">
                  <td className="p-1.5 font-bold border-r border-black align-top bg-[#f8f8f8]">Responsable Archivo Central / Recibe</td>
                  <td className="p-1.5 align-top">{responsableRecibe}</td>
                </tr>
                <tr className="border-b border-black">
                  <td colSpan={2} className="p-1.5 font-bold text-center bg-[#f8f8f8]">
                    Observaciones
                  </td>
                </tr>
                <tr className="border-b border-black">
                  <td colSpan={2} className="p-1.5 align-top min-h-[40px] whitespace-pre-wrap">
                    {observaciones}
                  </td>
                </tr>
              </tbody>
            </table>

            {/* Anexos Section */}
            <table className="w-full border-collapse text-[13px] border border-black font-sans mb-4">
              <tbody>
                <tr className="border-b border-black">
                  <td className="p-1.5 font-bold text-center bg-[#f8f8f8]">
                    Anexos
                  </td>
                </tr>
                <tr>
                  <td className="p-1.5 align-top min-h-[40px] leading-tight">
                    Formato Único de Inventario Documental (FUID): SÍ<br/>
                    Soporte: Físico [X] &nbsp;&nbsp;&nbsp;&nbsp; Electrónico [X]<br/>
                    Número de Folios: Sin verificar
                  </td>
                </tr>
              </tbody>
            </table>

            <p className="text-[12px] mb-4 font-sans leading-tight">
              Quienes participan en la presente actividad manifiestan conformidad y en constancia firman, a los {currentDay} días del mes de {currentMonth} de {currentYear}.
            </p>

            {/* Footer Section - Pushed to bottom */}
            <div className="flex flex-col mt-auto w-full">
              <div className="flex justify-center gap-12 px-2 mb-4 text-[11px] font-sans">
                <div className="text-center w-[230px]">
                  <div className="font-bold min-h-[20px] pb-1">{responsableEntrega}</div>
                  <div className="border-t border-black pt-1">Responsable Archivo Gestión o quien Entrega</div>
                </div>
                <div className="text-center w-[230px]">
                  <div className="font-bold min-h-[20px] pb-1">{responsableRecibe}</div>
                  <div className="border-t border-black pt-1">Responsable Archivo Central o quien Recibe</div>
                </div>
              </div>

              {/* Footer Table */}
              <table className="w-full border-collapse text-[10px] border border-black font-sans text-center">
                <tbody>
                  <tr className="bg-[#f8f8f8] border-b border-black">
                    <td className="p-1.5 font-bold border-r border-black">CÓDIGO</td>
                    <td className="p-1.5 font-bold border-r border-black">ELABORÓ</td>
                    <td className="p-1.5 font-bold border-r border-black">REVISÓ</td>
                    <td className="p-1.5 font-bold">APROBÓ</td>
                  </tr>
                  <tr className="border-b border-black">
                    <td className="p-1.5 border-r border-black">F-AGD-12</td>
                    <td className="p-1.5 border-r border-black">Líder del Proceso</td>
                    <td className="p-1.5 border-r border-black">SIGCMA-CENDOJ</td>
                    <td className="p-1.5">Comité de Líderes del SIGCMA</td>
                  </tr>
                  <tr className="bg-[#f8f8f8] border-b border-black">
                    <td className="p-1.5 font-bold border-r border-black">VERSIÓN</td>
                    <td className="p-1.5 font-bold border-r border-black">FECHA</td>
                    <td className="p-1.5 font-bold border-r border-black">FECHA</td>
                    <td className="p-1.5 font-bold">FECHA</td>
                  </tr>
                  <tr>
                    <td className="p-1.5 border-r border-black">01</td>
                    <td className="p-1.5 border-r border-black">29/05/2019</td>
                    <td className="p-1.5 border-r border-black">05/06/2019</td>
                    <td className="p-1.5">11/06/2019</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
