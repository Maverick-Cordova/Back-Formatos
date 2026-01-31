import { body } from "express-validator";

export const validarSubirFirmado = [
  body('envio_id')
    .exists().withMessage('envio_id es requerido')
    .bail()
    .isInt({ gt: 0 }).withMessage('envio_id debe ser entero positivo'),

  body('producto_id')
    .optional()
    .isInt({ gt: 0 }).withMessage('producto_id debe ser entero positivo si se envía'),

];