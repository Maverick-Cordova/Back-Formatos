export type TipoProductoCientifico =
  | 'articulos_regionales'
  | 'articulos_alto_impacto'
  | 'articulos_otras_bd'
  | 'ponencias'
  | 'otros_escritos';

export interface ProductoCientifico {
  id?: number;
  envio_id: number;
  tipo_producto: TipoProductoCientifico;
  detalle_producto?: string;
  cantidad_ciclo_vigente?: number;
  porcentaje_avance_ciclo_vigente?: number;
  cantidad_ciclo_anterior?: number;
  porcentaje_avance_ciclo_anterior?: number;
  fecha_planificada_entrega?: string;
  tiempo_estimado_dias?: number;
  observaciones?: string;
  documento_evidencia_id?: number | null;
  creado_en?: string;
  link?: string;
}
