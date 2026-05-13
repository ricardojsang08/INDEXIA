import { GoogleGenAI, Type } from "@google/genai";
import { CajaData, BoxLabelData, DocumentoData } from "../types";

const ai = new GoogleGenAI({ 
  apiKey: process.env.GEMINI_API_KEY || "" 
});

export const extractDataFromImages = async (
  base64Images: string[],
  manualBoxNumber?: string
): Promise<CajaData[]> => {
  const model = "gemini-3-flash-preview";
  
  const systemInstruction = `
    Eres un experto en archivo judicial colombiano. Analiza las imágenes proporcionadas (pueden ser rótulos de carpetas, hojas de control o documentos con radicaciones).
    
    REGLAS ESTRICTAS:
    1. Extrae el CUI (Número de radicación de 21 dígitos). SIEMPRE elimina guiones. El CUI nunca va a estar como un texto lineal, está comprendido por 5 números diferentes que debes leer en este exacto orden: el número del código del municipio, el número de la entidad, el número de la unidad receptora, el número del año (radicación del proceso) y el número de consecutivo de radicación. Debes juntar esos 5 números para que formen un solo número de 21 dígitos.
    2. Extrae el nombre del demandado/indiciado (nombre_apellidos). Si hay un CUI pero no encuentras el nombre comercial o de persona, asigna "DESCONOCIDO".
    3. Busca un papel pequeño o anotación en las esquinas de los documentos que indique el "TIPO PROCESO" (ej: Audiencia, Conciliación, etc.).
    4. Del rótulo de la caja principal, extrae: Corporación, Unidad Administrativa, Oficina Productora, Serie, Subserie, Fechas Extremas y Caja Nro.
    5. Devuelve la información agrupada por caja. Si hay múltiples cajas detectadas en las imágenes, sepáralas.
  `;

  const responseSchema = {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        label: {
          type: Type.OBJECT,
          properties: {
            corporacion: { type: Type.STRING },
            unidadAdministrativa: { type: Type.STRING },
            oficinaProductora: { type: Type.STRING },
            serie: { type: Type.STRING },
            subserie: { type: Type.STRING },
            fechasExtremas: { type: Type.STRING },
            cajaNro: { type: Type.STRING },
          }
        },
        documentos: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              cui: { type: Type.STRING },
              nombre_apellidos: { type: Type.STRING },
              tipoProceso: { type: Type.STRING },
            },
            required: ["cui", "nombre_apellidos"]
          }
        }
      },
      required: ["label", "documentos"]
    }
  };

  const imageParts = base64Images.map(base64 => ({
    inlineData: {
      mimeType: "image/jpeg",
      data: base64.split(",")[1] || base64
    }
  }));

  try {
    const response = await ai.models.generateContent({
      model,
      contents: [
        { 
          parts: [
            ...imageParts,
            { text: "Extrae de forma exhaustiva todos los datos siguiendo el esquema JSON." }
          ]
        }
      ],
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema
      }
    });

    const results = JSON.parse(response.text);
    
    return results.map((res: any, index: number) => ({
      ...res,
      id: `box-${Date.now()}-${index}`,
      manualBoxNumber: manualBoxNumber
    }));
  } catch (error) {
    console.error("Gemini Extraction Error:", error);
    throw error;
  }
};
