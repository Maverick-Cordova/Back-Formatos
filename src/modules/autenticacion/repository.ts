
import { pool } from '../../connections/db';

class AutenticacionRepository {
  async obtenerUsuarioPorCorreo(correo: string) {
    const [rows] = await pool.query(
      `SELECT u.id, u.usuario, u.correo, u.contraseña_hash, u.nombre, u.apellido, u.rol_id, r.nombre as rol
      FROM usuarios u
      JOIN roles r ON r.id = u.rol_id
      WHERE correo = ?`,
      [correo]
    );
    return rows[0] ?? null;
  }
}

export default AutenticacionRepository;

