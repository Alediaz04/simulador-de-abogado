/**
 * Generador modular de casos absurdos con parámetros gravedad, absurdo y evidencia_disponible (0 a 10).
 * Evita repetir el mismo elemento de cada módulo en dos partidas seguidas.
 */
export class GeneradorCasos {
  /**
   * @param {object} modulos - Diccionario con acusados, cargos, contextos, leyesActivas, evidenciasDisponibles y parametrosBase.
   */
  constructor(modulos) {
    this.modulos = modulos;
    this.ultimoIndice = {};
  }

  static validarRango(valor, nombreCampo) {
    if (valor < 0 || valor > 10) {
      throw new RangeError(`El parámetro "${nombreCampo}" del caso debe estar entre 0 y 10.`);
    }
    return valor;
  }

  /**
   * Elige un índice evitando repetir el de la partida anterior para ese módulo.
   * Si se pasa un índice explícito, se respeta y se registra como último usado.
   */
  _elegirIndice(clave, longitud, indiceExplicito) {
    if (longitud <= 0) return -1;
    if (indiceExplicito !== undefined) {
      this.ultimoIndice[clave] = indiceExplicito;
      return indiceExplicito;
    }
    if (longitud === 1) {
      this.ultimoIndice[clave] = 0;
      return 0;
    }

    const previo = this.ultimoIndice[clave];
    let elegido = Math.floor(Math.random() * longitud);
    if (elegido === previo) {
      elegido = (elegido + 1 + Math.floor(Math.random() * (longitud - 1))) % longitud;
    }
    this.ultimoIndice[clave] = elegido;
    return elegido;
  }

  /**
   * Genera un caso combinando módulos por índice fijo o aleatorio sin repetir elementos consecutivos.
   * @param {object} [indices]
   */
  generarCaso(indices = {}) {
    const {
      acusados,
      cargos,
      contextos,
      leyesActivas = [],
      evidenciasDisponibles = [],
      parametrosBase
    } = this.modulos;

    const idxAcusado = this._elegirIndice('acusado', acusados.length, indices.acusado);
    const idxCargo = this._elegirIndice('cargo', cargos.length, indices.cargo);
    const idxContexto = this._elegirIndice('contexto', contextos.length, indices.contexto);
    const idxLey = this._elegirIndice('leyActiva', leyesActivas.length, indices.leyActiva);
    const idxEvidenciaTexto = this._elegirIndice(
      'evidenciaDisponible',
      evidenciasDisponibles.length,
      indices.evidenciaDisponible
    );
    const idxParams = this._elegirIndice('parametros', parametrosBase.length, indices.parametros);

    const acusado = acusados[idxAcusado];
    const cargo = cargos[idxCargo];
    const contexto = contextos[idxContexto];
    const leyActiva = idxLey >= 0 ? leyesActivas[idxLey] : '';
    const evidenciaDisponibleTexto =
      idxEvidenciaTexto >= 0 ? evidenciasDisponibles[idxEvidenciaTexto] : '';
    const params = parametrosBase[idxParams];

    const gravedad = GeneradorCasos.validarRango(params.gravedad, 'gravedad');
    const absurdo = GeneradorCasos.validarRango(params.absurdo, 'absurdo');
    const evidencia_disponible = GeneradorCasos.validarRango(
      params.evidencia_disponible,
      'evidencia_disponible'
    );

    return {
      id: `caso-${idxAcusado}-${idxCargo}-${idxContexto}`,
      titulo: `El Pueblo vs. ${acusado}`,
      acusado,
      cargo,
      contexto,
      leyActiva,
      evidenciaDisponibleTexto,
      descripcionCompleta: `Se acusa a "${acusado}" de ${cargo}, ${contexto}.`,
      gravedad,
      absurdo,
      evidencia_disponible
    };
  }
}
