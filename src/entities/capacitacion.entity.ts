export type TipoCapacitacion =
  | 'formacion_academica'
  | 'profesionalizante'
  | 'investigacion'
  | 'instituciones_nacionales_internacionales'
  | 'otros';

export type OpcionCapacitacion =
  | 'inscrito_cursando'
  | 'certificado_vicerrectorado'
  | 'certificado_nacional_internacional';

export interface CapacitacionEntity {
  id?: number;
  envio_id: number;
  tipo_capacitacion: TipoCapacitacion;
  detalle_otros?: string;
  opcion_capacitacion: OpcionCapacitacion;
  porcentaje_certificado?: number; 
  documento_evidencia_id?: number;
  observaciones?: string;
  creado_en?: string;
  link: string;
}
