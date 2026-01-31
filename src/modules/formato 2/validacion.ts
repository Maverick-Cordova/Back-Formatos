const expressValidator = require('express-validator');
const { body } = expressValidator;

export const validarCrearProducto = [
  body('envio_id')
    .isInt({ gt: 0 })
    .withMessage('envio_id debe ser un entero válido'),

  body('tipo_producto')
    .isIn([
      'articulos_regionales',
      'articulos_alto_impacto',
      'articulos_otras_bd',
      'ponencias',
      'otros_escritos'
    ])
    .withMessage('tipo_producto inválido'),

  body('porcentaje_avance_ciclo_vigente')
    .optional()
    .isInt({ min: 0, max: 100 })
    .withMessage('porcentaje debe estar entre 0 y 100'),

  body('fecha_planificada_entrega')
    .optional()
    .isISO8601()
    .withMessage('fecha_planificada_entrega inválida'),

  body('link')
    .exists().withMessage('El link es requerido')
    .isURL({ protocols: ['http', 'https'], require_protocol: true })
    .withMessage('El link debe ser una URL válida')
];
