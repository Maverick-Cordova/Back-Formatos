import { EventEmitter } from 'puppeteer';
import { UsuariosRepository } from './repository';
import { EnvioUsuario } from '../../interface/EnvioUsuario';

const repo = new UsuariosRepository();

export class UsuariosService {

  async registrarUsuario(data: any) {
    await repo.crearUsuario(data);
  }

  async obtenerTotalUsuarios() {
    return repo.obtenerTodosUsuarios();
  }

  async obtenerPlantilla(){
    return repo.obtenerPlantilla();
  }

  async insertEnvioUsuario(envioUsuario: EnvioUsuario) {

    if(!envioUsuario.usuarioId){
      throw new Error('agrega el id del usuario');
    }

    await repo.insertEnvioUsuario(envioUsuario);
  }

}