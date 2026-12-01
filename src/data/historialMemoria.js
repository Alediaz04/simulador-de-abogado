import { RepositorioHistorial } from './repositorioHistorial.js';

/**
 * Implementación en memoria de RepositorioHistorial.
 */
export class HistorialMemoria extends RepositorioHistorial {
  constructor() {
    super();
    /** @type {Array<object>} */
    this.partidas = [];
  }

  async guardarPartida(partida) {
    const copia = JSON.parse(JSON.stringify(partida));
    this.partidas.push(copia);
  }

  async obtenerTodas() {
    return [...this.partidas];
  }

  /**
   * Cuenta en cuántas partidas anteriores ante el mismo juez se usó cada tipo de carta.
   * @param {string} juezId
   * @returns {Promise<{ evidencia: number, ley: number, testigo: number }>}
   */
  async contarUsosPorTipoConJuez(juezId) {
    const conteo = { evidencia: 0, ley: 0, testigo: 0 };
    const partidasConEsteJuez = this.partidas.filter((p) => p.juezId === juezId);

    for (const partida of partidasConEsteJuez) {
      const tiposEnPartida = new Set((partida.cartas ?? []).map((c) => c.tipo));
      for (const tipo of tiposEnPartida) {
        if (tipo in conteo) {
          conteo[tipo] += 1;
        }
      }
    }

    return conteo;
  }

  /**
   * Verifica si el jugador ya utilizó alguno de los tipos de carta jugados
   * en partidas anteriores frente al mismo juez.
   * @param {string} juezId
   * @param {Array<string>} tiposCartasJugadas
   * @returns {Promise<boolean>}
   */
  async repitioTipoCartaConJuez(juezId, tiposCartasJugadas) {
    const conteo = await this.contarUsosPorTipoConJuez(juezId);
    return tiposCartasJugadas.some((tipo) => (conteo[tipo] ?? 0) > 0);
  }

  async limpiar() {
    this.partidas = [];
  }
}
