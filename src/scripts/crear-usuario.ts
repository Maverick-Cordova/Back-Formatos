import { pool } from '../connections/db.js';
import bcrypt from 'bcrypt';

async function crear() {
  const usuario = 'Maverick';
  const correo = 'maverickcordova21@gmail.com';
  const nombre = 'Maverick';
  const apellido = 'Bustos';
  const rol_id = 1;
  const hash = await bcrypt.hash('12345', 10);

  await pool.query(
    'INSERT INTO usuarios (usuario, correo, contraseña_hash, nombre, apellido, rol_id) VALUES (?, ?, ?, ?, ?, ?)',
    [usuario, correo, hash, nombre, apellido, rol_id]
  );

  console.log('Usuario creado');
  process.exit();
}

crear();
