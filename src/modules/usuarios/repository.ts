import { pool } from '../../connections/db';
import bcrypt from 'bcrypt';
import { EnvioUsuario } from '../../interface/EnvioUsuario';

export class UsuariosRepository {
  async crearUsuario(data: {
    usuario: string,
    correo: string,
    contraseña: string,
    nombre: string,
    apellido: string,
    rol_id: number
  }) {
    const hash = await bcrypt.hash(data.contraseña, 10);
    await pool.query(
      'INSERT INTO usuarios (usuario, correo, contraseña_hash, nombre, apellido, rol_id) VALUES (?, ?, ?, ?, ?, ?)',
      [data.usuario, data.correo, hash, data.nombre, data.apellido, data.rol_id]
    );
  }


  async obtenerTodosUsuarios(): Promise<any[]> {
    const [rows]: any = await pool.query(`
      SELECT u.id, u.usuario, u.correo, u.nombre, u.apellido, u.rol_id, r.nombre as rol, u.activo, u.telefono, u.cedula, u.creado_en, u.actualizado_en,
        e.id AS id_envio
      FROM usuarios u
      LEFT JOIN roles r ON u.rol_id = r.id
      LEFT JOIN envios e ON e.usuario_id = u.id
      ORDER BY u.id DESC
    `);
    return rows;
  }

  async obtenerPlantilla(): Promise<any[]>{
    const [rows]: any = await pool.query(`
       SELECT id, nombre 
       FROM plantillas; 
      `);
    return rows; 
  }


  async insertEnvioUsuario(envio: EnvioUsuario): Promise<void>{
    const [rows]: any = await pool.query(`
      INSERT INTO envios (plantilla_id, semestre_id, usuario_id, porcentaje_progreso, fecha_limite, creado_en) VALUES (?, ? , ?, ?, ?, NOW())`,[
        envio.plantillaId, 
        envio.semestreId, 
        envio.usuarioId, 
        envio.porcentajeProgreso, 
        envio.fechaLimite      
      ]     
    );
    return rows.insertId;
  }
} 