/**
 * Limita un valor numérico al rango [0, 10] (clamp).
 * @param {number} valor
 * @returns {number}
 */
export function clamp0a10(valor) {
  return Math.min(10, Math.max(0, valor));
}

/**
 * Componente base para el patrón Decorator.
 * Tiene las dimensiones formalidad, ironia y teatralidad, más un bonus de evidencia.
 * Expone valores brutos (sin limitar) y valores finales limitados al rango [0, 10] una sola vez.
 */
export class AlegatoBase {
  /**
   * @param {object} [valoresIniciales]
   */
  constructor(valoresIniciales = {}) {
    this.formalidadInicial = valoresIniciales.formalidad ?? 0;
    this.ironiaInicial = valoresIniciales.ironia ?? 0;
    this.teatralidadInicial = valoresIniciales.teatralidad ?? 0;
    this.bonusEvidenciaInicial = valoresIniciales.bonusEvidencia ?? 0;
  }

  obtenerFormalidadBruta() {
    return this.formalidadInicial;
  }

  obtenerIroniaBruta() {
    return this.ironiaInicial;
  }

  obtenerTeatralidadBruta() {
    return this.teatralidadInicial;
  }

  obtenerFormalidad() {
    return clamp0a10(this.obtenerFormalidadBruta());
  }

  obtenerIronia() {
    return clamp0a10(this.obtenerIroniaBruta());
  }

  obtenerTeatralidad() {
    return clamp0a10(this.obtenerTeatralidadBruta());
  }

  obtenerBonusEvidencia() {
    return this.bonusEvidenciaInicial;
  }

  /**
   * Informa por parámetro el valor sin limitar y el valor final (con clamp 0..10).
   */
  obtenerResumenParametros() {
    return {
      formalidad: {
        sinLimitar: this.obtenerFormalidadBruta(),
        final: this.obtenerFormalidad()
      },
      ironia: {
        sinLimitar: this.obtenerIroniaBruta(),
        final: this.obtenerIronia()
      },
      teatralidad: {
        sinLimitar: this.obtenerTeatralidadBruta(),
        final: this.obtenerTeatralidad()
      }
    };
  }

  obtenerCartasJugadas() {
    return [];
  }
}
