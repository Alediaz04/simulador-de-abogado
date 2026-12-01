/**
 * Penalización aplicada por cada tipo de carta (evidencia, ley, testigo) jugado en la mano actual
 * que ya fue usado en al menos una partida anterior del mismo jugador ante el mismo juez.
 */
export const PENALIZACION_POR_REPETICION = 1;

/**
 * Tope máximo total de penalización por historial en una misma partida.
 */
export const TOPE_PENALIZACION_HISTORIAL = 3;

/**
 * Pesos de la fórmula del veredicto y parámetros de penalización por historial.
 * Fórmula:
 *   puntaje = pA * afinidades + pE * (evidencia_disponible + bonus)
 *             - pG * gravedad - pAb * max(0, absurdo_caso - tolerancia_ironia_juez)
 *             - min(repeticiones * PENALIZACION_POR_REPETICION, TOPE_PENALIZACION_HISTORIAL)
 *
 * Calibración de balance (grilla pAb ∈ [0.3..1.2], umbral ∈ [18..32] sobre 4 jueces x 6 casos):
 * - pA = 1.0: peso base de las 3 afinidades (formalidad, ironía, teatralidad).
 * - pE = 1.5: peso de la evidencia total (disponible del caso + bonus de cartas).
 * - pG = 1.2: penalización por gravedad del caso.
 * - pAb = 0.9: seleccionado tras exploración de grilla por maximizar las combinaciones juez x caso
 *   dentro del rango objetivo (30%-70% de victorias) y mantenerse cercano al peso original 1.0.
 * - PENALIZACION_POR_REPETICION = 1 y TOPE_PENALIZACION_HISTORIAL = 3:
 *   descuenta 1 punto por cada tipo de carta repetido ante el mismo juez en partidas previas,
 *   con un tope máximo de 3 puntos por partida.
 */
export const PESOS_VEREDICTO = Object.freeze({
  pA: 1.0,
  pE: 1.5,
  pG: 1.2,
  pAb: 0.9,
  PENALIZACION_POR_REPETICION,
  TOPE_PENALIZACION_HISTORIAL
});
