import * as XLSX from "xlsx";
import { CajaData, DocumentoData } from "../types";

export const exportToExcel = (cajas: CajaData[]) => {
  const dataToExport = cajas.flatMap(caja => {
    const boxNumber = caja.manualBoxNumber || caja.label.cajaNro || "";
    
    return caja.documentos.map(doc => ({
      'No. de caja': boxNumber,
      'TIPO PROCESO': doc.tipoProceso || "",
      'EST': doc.est || "",
      'BAHÍA': doc.bahia || "",
      'CUI': doc.cui,
      'DDTE': doc.ddte || "",
      'DDO/INDO': doc.nombre_apellidos
    }));
  });

  const worksheet = XLSX.utils.json_to_sheet(dataToExport);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Extracción Judicial");
  
  XLSX.writeFile(workbook, `Extraccion_Judicial_${new Date().toISOString().split('T')[0]}.xlsx`);
};

export const importFromExcel = async (file: File): Promise<CajaData[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: "binary" });
        const sheetName = workbook.SheetNames[0];
        const rows = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], { raw: false, defval: "" }) as any[];
        
        // Group by box number
        const groups: { [key: string]: DocumentoData[] } = {};
        rows.forEach(row => {
          const boxNum = row['No. de caja'] || "Sin Caja";
          if (!groups[boxNum]) groups[boxNum] = [];
          
          let cuiStr = String(row['CUI'] || "").trim();
          if (cuiStr.length === 20) {
            cuiStr = "0" + cuiStr; // Pad 0 if excel ate it
          }

          groups[boxNum].push({
            cui: cuiStr,
            nombre_apellidos: String(row['DDO/INDO'] || row['Nombres'] || "DESCONOCIDO").trim(),
            tipoProceso: row['TIPO PROCESO'],
            est: row['EST'],
            bahia: row['BAHÍA'],
            ddte: row['DDTE']
          });
        });

        const cajas: CajaData[] = Object.entries(groups).map(([boxNum, docs], index) => ({
          id: `imported-${index}-${Date.now()}`,
          label: { cajaNro: boxNum },
          documentos: docs,
          manualBoxNumber: boxNum
        }));

        resolve(cajas);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = (err) => reject(err);
    reader.readAsBinaryString(file);
  });
};

export const importFromGoogleSheetsUrl = async (url: string): Promise<CajaData[]> => {
  try {
    let fetchUrl = url;
    
    // Extract document ID and construct CSV export URL
    const match = url.match(/\/d\/([a-zA-Z0-9-_]+)/);
    if (match && match[1]) {
      const id = match[1];
      // Using CSV format export usually has better CORS support
      fetchUrl = `https://docs.google.com/spreadsheets/d/${id}/export?format=csv`;
    }

    const response = await fetch(fetchUrl);
    if (!response.ok) {
      throw new Error(`Error fetching spreadsheet: ${response.statusText}`);
    }

    const buffer = await response.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: "array" });
    const sheetName = workbook.SheetNames[0];
    const rows = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], { raw: false, defval: "" }) as any[];
    
    // Group by box number
    const groups: { [key: string]: DocumentoData[] } = {};
    rows.forEach(row => {
      const boxNum = row['No. de caja'] || "Sin Caja";
      if (!groups[boxNum]) groups[boxNum] = [];
      
      let cuiStr = String(row['CUI'] || "").trim();
      if (cuiStr.length === 20) {
        cuiStr = "0" + cuiStr;
      }

      groups[boxNum].push({
        cui: cuiStr,
        nombre_apellidos: String(row['DDO/INDO'] || row['Nombres'] || "DESCONOCIDO").trim(),
        tipoProceso: row['TIPO PROCESO'],
        est: row['EST'],
        bahia: row['BAHÍA'],
        ddte: row['DDTE']
      });
    });

    const cajas: CajaData[] = Object.entries(groups).map(([boxNum, docs], index) => ({
      id: `imported-${index}-${Date.now()}`,
      label: { cajaNro: boxNum },
      documentos: docs,
      manualBoxNumber: boxNum
    }));

    return cajas;
  } catch (err) {
    console.error(err);
    throw new Error('No se pudo acceder a la URL de Google Sheets o el documento no es público. Asegúrate de que los permisos de lectura sean públicos.');
  }
};
