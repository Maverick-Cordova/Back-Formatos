
import mysql from 'mysql2/promise';

import dotenv from 'dotenv';
dotenv.config();

const {
  DB_HOST,
  DB_PUERTO,
  DB_USUARIO,
  DB_PASS,
  DB_NOMBRE
} = process.env;

if (!DB_HOST || !DB_USUARIO || !DB_PASS || !DB_NOMBRE) {
  throw new Error('Faltan variables de entorno para la conexión a la base de datos');
}

const pool = mysql.createPool({
  host: DB_HOST,
  port: Number(DB_PUERTO) || 3307,
  user: DB_USUARIO,
  password: DB_PASS,
  database: DB_NOMBRE,
  connectionLimit: 10
});

export { pool };
