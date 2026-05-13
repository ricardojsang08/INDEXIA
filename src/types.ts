/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface DocumentoData {
  cui: string;
  nombre_apellidos: string;
  tipoProceso?: string;
  est?: string;
  bahia?: string;
  ddte?: string;
}

export interface BoxLabelData {
  corporacion?: string;
  unidadAdministrativa?: string;
  oficinaProductora?: string;
  serie?: string;
  subserie?: string;
  fechasExtremas?: string;
  cajaNro?: string;
}

export interface CajaData {
  id: string;
  label: BoxLabelData;
  documentos: DocumentoData[];
  manualBoxNumber?: string;
}

export interface Expediente {
  cui: string;
  demandante: string;
  demandado: string;
  tipoProceso: string;
  claseProceso?: string;
  ponente?: string;
  estado?: string;
  est?: string;
  bahia?: string;
  ddte?: string;
  boxNum?: string;
  boxId?: string;
  uid?: string;
}

export type AppModule = 'extraction' | 'excel' | 'search' | 'labels' | 'transferencia';
