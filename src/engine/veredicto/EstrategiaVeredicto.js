/**
 * Interfaz base (Strategy) para el cálculo del veredicto.
 */
export class EstrategiaVeredicto {
  /**
   * @param {object} _contexto
   */
  calcular(_contexto) {
    throw new Error('El método calcular() debe ser implementado por una estrategia concreta.');
  }
}

const ETIQUETAS_TIPO_CARTA = Object.freeze({
  evidencia: 'Evidencia',
  ley: 'Ley',
  testigo: 'Testigo'
});

/**
 * Estrategia paramétrica con la fórmula oficial:
 * afinidad por dimensión = 10 - |valor del juez - valor del alegato|
 * penalización_absurdo = pAb * max(0, absurdo_caso - tolerancia_ironia_juez)
 * penalización_historial = min(repeticiones * PENALIZACION_POR_REPETICION, TOPE_PENALIZACION_HISTORIAL)
 * puntaje = pA * afinidades + pE * (evidencia_disponible + bonus) - pG * gravedad - penalización_absurdo - penalización_historial
 */
export class EstrategiaParametrica extends EstrategiaVeredicto {
  /**
   * @param {object} pesos - Configuración de pesos (/src/config/pesos.js)
   * @param {number} umbral - Umbral de victoria (/src/config/umbral.js)
   */
  constructor(pesos, umbral) {
    super();
    this.pesos = pesos;
    this.umbral = umbral;
  }

  /**
   * @param {object} params
   * @param {import('../alegato.js').AlegatoBase} params.alegato
   * @param {import('../jueces/PerfilJuez.js').PerfilJuez} params.juez
   * @param {object} params.caso
   * @param {{ evidencia: number, ley: number, testigo: number }} [params.usosPreviosPorTipo]
   */
  calcular({ alegato, juez, caso, usosPreviosPorTipo = { evidencia: 0, ley: 0, testigo: 0 } }) {
    const {
      pA,
      pE,
      pG,
      pAb,
      PENALIZACION_POR_REPETICION,
      TOPE_PENALIZACION_HISTORIAL
    } = this.pesos;

    const resumen = alegato.obtenerResumenParametros();
    const formalidadAlegato = resumen.formalidad.final;
    const ironiaAlegato = resumen.ironia.final;
    const teatralidadAlegato = resumen.teatralidad.final;
    const bonusEvidencia = alegato.obtenerBonusEvidencia();

    const avisoRecorte = (nombre, { sinLimitar, final }) =>
      sinLimitar !== final ? `; ${nombre} ${sinLimitar} → ${final} (recortado a ${final})` : '';

    const afinidadFormalidad = 10 - Math.abs(juez.formalidad - formalidadAlegato);
    const afinidadIronia = 10 - Math.abs(juez.tolerancia_ironia - ironiaAlegato);
    const afinidadTeatralidad = 10 - Math.abs(juez.teatralidad - teatralidadAlegato);

    const aporteFormalidad = Number((pA * afinidadFormalidad).toFixed(2));
    const aporteIronia = Number((pA * afinidadIronia).toFixed(2));
    const aporteTeatralidad = Number((pA * afinidadTeatralidad).toFixed(2));

    const evidenciaTotal = caso.evidencia_disponible + bonusEvidencia;
    const aporteEvidencia = Number((pE * evidenciaTotal).toFixed(2));
    const aporteGravedad = Number((-pG * caso.gravedad).toFixed(2));

    const excesoAbsurdo = Math.max(0, caso.absurdo - juez.tolerancia_ironia);
    const penalizacionAbsurdo = pAb * excesoAbsurdo;
    const aporteAbsurdo = Number((-penalizacionAbsurdo).toFixed(2));

    const notaRecorteTexto = ({ sinLimitar, final }) =>
      sinLimitar !== final ? ` (recortado desde ${sinLimitar})` : '';

    /** @type {Array<{ termino: string, detalle: string, explicacion?: string, aporte: number }>} */
    const lineasDesglose = [
      {
        termino: 'Afinidad en Formalidad',
        detalle: `pA(${pA}) * (10 - |juez(${juez.formalidad}) - alegato(${formalidadAlegato})| = ${afinidadFormalidad})${avisoRecorte('formalidad', resumen.formalidad)}`,
        explicacion: `El juez prefiere formalidad ${juez.formalidad} y tu alegato tiene ${formalidadAlegato}${notaRecorteTexto(resumen.formalidad)}: sumás ${aporteFormalidad} puntos.`,
        aporte: aporteFormalidad
      },
      {
        termino: 'Afinidad en Ironía',
        detalle: `pA(${pA}) * (10 - |juez(${juez.tolerancia_ironia}) - alegato(${ironiaAlegato})| = ${afinidadIronia})${avisoRecorte('ironia', resumen.ironia)}`,
        explicacion: `El juez tolera ironía ${juez.tolerancia_ironia} y tu alegato tiene ${ironiaAlegato}${notaRecorteTexto(resumen.ironia)}: sumás ${aporteIronia} puntos.`,
        aporte: aporteIronia
      },
      {
        termino: 'Afinidad en Teatralidad',
        detalle: `pA(${pA}) * (10 - |juez(${juez.teatralidad}) - alegato(${teatralidadAlegato})| = ${afinidadTeatralidad})${avisoRecorte('teatralidad', resumen.teatralidad)}`,
        explicacion: `El juez prefiere teatralidad ${juez.teatralidad} y tu alegato tiene ${teatralidadAlegato}${notaRecorteTexto(resumen.teatralidad)}: sumás ${aporteTeatralidad} puntos.`,
        aporte: aporteTeatralidad
      },
      {
        termino: 'Evidencia (disponible + bonus)',
        detalle: `pE(${pE}) * (evidencia_disponible(${caso.evidencia_disponible}) + bonus(${bonusEvidencia}))`,
        explicacion: `El caso aporta ${caso.evidencia_disponible} de evidencia y tus cartas suman ${bonusEvidencia} de bonus: sumás ${aporteEvidencia} puntos.`,
        aporte: aporteEvidencia
      },
      {
        termino: 'Gravedad del caso',
        detalle: `-pG(${pG}) * gravedad(${caso.gravedad})`,
        explicacion: `La gravedad del caso es ${caso.gravedad} sobre 10: restás ${Math.abs(aporteGravedad)} puntos.`,
        aporte: aporteGravedad
      },
      {
        termino: 'Absurdo del caso vs. tolerancia del juez',
        detalle: `-pAb(${pAb}) * max(0, absurdo(${caso.absurdo}) - tolerancia_ironia(${juez.tolerancia_ironia}))`,
        explicacion:
          excesoAbsurdo > 0
            ? `El absurdo del caso (${caso.absurdo}) supera la tolerancia del juez (${juez.tolerancia_ironia}): restás ${Math.abs(aporteAbsurdo)} puntos.`
            : `El absurdo del caso (${caso.absurdo}) no supera la tolerancia del juez (${juez.tolerancia_ironia}): no restás puntos.`,
        aporte: aporteAbsurdo
      }
    ];

    // Penalización por historial: 1 punto por cada tipo de carta jugado en la mano actual
    // que ya haya sido usado en al menos una partida anterior ante este mismo juez, con tope.
    const cartasJugadas = alegato.obtenerCartasJugadas();
    const tiposJugadosEnMano = [...new Set(cartasJugadas.map((c) => c.tipo))];
    const repeticiones = [];
    const resumenExplicacion = [];

    for (const tipo of tiposJugadosEnMano) {
      const usosPrevios = usosPreviosPorTipo?.[tipo] ?? 0;
      if (usosPrevios >= 1) {
        const nombreTipo = ETIQUETAS_TIPO_CARTA[tipo] ?? tipo;
        const nombresCartas = cartasJugadas
          .filter((c) => c.tipo === tipo)
          .map((c) => `«${c.nombre}»`)
          .join(', ');
        repeticiones.push(
          `Repetiste carta de tipo ${nombreTipo} (${usosPrevios + 1}.ª vez ante este juez) con ${nombresCartas}: −${PENALIZACION_POR_REPETICION}`
        );
        resumenExplicacion.push(`${nombreTipo}: ${nombresCartas} (${usosPrevios + 1}.ª vez)`);
      }
    }

    if (repeticiones.length > 0) {
      const penalizacionBruta = repeticiones.length * PENALIZACION_POR_REPETICION;
      const penalizacionFinal = Math.min(penalizacionBruta, TOPE_PENALIZACION_HISTORIAL);
      const aportePenalizacion = Number((-Math.abs(penalizacionFinal)).toFixed(2));
      const sufijoTope =
        penalizacionBruta > TOPE_PENALIZACION_HISTORIAL
          ? ` (tope máximo: −${TOPE_PENALIZACION_HISTORIAL})`
          : '';

      lineasDesglose.push({
        termino: 'penalización por historial',
        detalle: `${repeticiones.join(' | ')}${sufijoTope}`,
        explicacion: `Repetiste tipo de carta ante este juez (${resumenExplicacion.join('; ')}): restás ${Math.abs(aportePenalizacion)} puntos.`,
        aporte: aportePenalizacion
      });
    }

    // El puntaje final es exactamente la suma de las líneas mostradas
    const puntajeFinal = Number(
      lineasDesglose.reduce((acum, linea) => acum + linea.aporte, 0).toFixed(2)
    );

    const resultado = puntajeFinal >= this.umbral ? 'GANADO' : 'PERDIDO';
    const fraseTematica =
      resultado === 'GANADO'
        ? `${juez.nombre} declara inocente al acusado y archiva el expediente con honores.`
        : `${juez.nombre} rechaza la defensa y condena al acusado sin atenuantes.`;

    return {
      resultado,
      puntajeFinal,
      umbral: this.umbral,
      fraseTematica,
      lineasDesglose
    };
  }
}
