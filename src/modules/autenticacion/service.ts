import jwt, { Secret } from 'jsonwebtoken';
import dotenv from 'dotenv';
dotenv.config();

const JWT_SECRETO: Secret = process.env.JWT_SECRETO || '';
const JWT_EXPIRA = process.env.JWT_EXPIRA || '2h';

class AutenticacionService {
  crearToken(payload: string | Buffer | Record<string, unknown>) {
    if (!JWT_SECRETO) throw new Error('Falta la variable JWT_SECRETO en el .env');
    // @ts-expect-error: Tipado de jsonwebtoken es problemático en v9
    //para que deje de dar error esa nota
    return jwt.sign(payload, JWT_SECRETO, { expiresIn: JWT_EXPIRA });
  }
}

export default AutenticacionService;