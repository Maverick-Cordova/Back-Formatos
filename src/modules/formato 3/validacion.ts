// @ts-nocheck
// @ts-ignore
import * as expressValidator from 'express-validator';

export const validarCrearCapacitacion = [
  expressValidator.body('envio_id').exists().withMessage('envio_id es requerido').isInt({ gt: 0 }).withMessage('envio_id debe ser entero válido'),
  expressValidator.body('tipo_capacitacion')
    .exists().withMessage('tipo_capacitacion es requerido')
    .isIn(['formacion_academica','profesionalizante','investigacion','instituciones_nacionales_internacionales','otros'])
    .withMessage('tipo_capacitacion inválido'),
  expressValidator.body('detalle_otros').optional().isString().isLength({ max: 300 }).withMessage('detalle_otros máximo 300 caracteres'),
  expressValidator.body('opcion_capacitacion')
    .exists().withMessage('opcion_capacitacion es requerido')
    .isIn(['inscrito_cursando','certificado_vicerrectorado','certificado_nacional_internacional'])
    .withMessage('opcion_capacitacion inválida'),
  // expressValidator.body('porcentaje_certificado')
  //   .optional()
  //   .isInt({ min: 0, max: 100 }).withMessage('porcentaje_certificado debe ser entero entre 0 y 100'),
  expressValidator.body('link')
    .exists().withMessage('El link es requerido')
    .isURL({ protocols: ['http', 'https'], require_protocol: true })
    .withMessage('El link debe ser una URL válida'),
  expressValidator.body('documento_evidencia_id').optional().isInt({ gt: 0 }).withMessage('documento_evidencia_id inválido'),
  expressValidator.body('observaciones').optional().isString().withMessage('observaciones debe ser texto')
];
