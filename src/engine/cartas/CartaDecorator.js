import { clamp0a10 } from '../alegato.js';

/**
 * Decorador que envuelve un Alegato y suma o resta sobre formalidad, ironia, teatralidad y bonus de evidencia.
 * Acumula los efectos de todas las cartas sin cortar en cada paso (vía métodos brutos),
 * y limita (clamp) formalidad, ironia y teatralidad al rango [0, 10] UNA sola vez al calcular el valor final.
 * De esta manera, el orden en que se juegan las cartas no altera el resultado.
 * Sin combos ni efectos especiales entre cartas.
 */
export class CartaDecorator {
  /**
   * @param {import('../alegato.js').AlegatoBase} alegatoEnvuelto
   * @param {object} datosCarta
   */
  constructor(alegatoEnvuelto, datosCarta) {
    if (!alegatoEnvuelto) {
      throw new Error('CartaDecorator requiere una instancia de Alegato para envolver.');
    }
    this.alegato = alegatoEnvuelto;
    this.carta = datosCarta;
  }

  obtenerFormalidadBruta() {
    return this.alegato.obtenerFormalidadBruta() + (this.carta.formalidad ?? 0);
  }

  obtenerIroniaBruta() {
    return this.alegato.obtenerIroniaBruta() + (this.carta.ironia ?? 0);
  }

  obtenerTeatralidadBruta() {
    return this.alegato.obtenerTeatralidadBruta() + (this.carta.teatralidad ?? 0);
  }

  // Clamp aplicado UNA sola vez sobre la suma total acumulada
  obtenerFormalidad() {
    return clamp0a10(this.obtenerFormalidadBruta());
  }

  // Clamp aplicado UNA sola vez sobre la suma total acumulada
  obtenerIronia() {
    return clamp0a10(this.obtenerIroniaBruta());
  }

  // Clamp aplicado UNA sola vez sobre la suma total acumulada
  obtenerTeatralidad() {
    return clamp0a10(this.obtenerTeatralidadBruta());
  }

  obtenerBonusEvidencia() {
    return this.alegato.obtenerBonusEvidencia() + (this.carta.bonusEvidencia ?? 0);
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
    return [...this.alegato.obtenerCartasJugadas(), this.carta];
  }
}
