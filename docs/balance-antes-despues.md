# Balance del juego: antes y después

**Rol:** Tester (Joaquín) · **Proyecto:** Simulador de Abogado (Iron Dev's) · **Fecha de medición:** 27/11/2026 (versión inicial y ajustes) y 01/12/2026 (tras la devolución del cliente)

**Criterio del equipo:** el cliente indicó que el umbral lo define el equipo desarrollador y se ajusta con pruebas de juego (respuesta P3). A partir de eso, el equipo fijó como meta que las combinaciones juez × caso tengan entre **30% y 70%** de manos ganadoras, para que elegir bien las cartas importe.

**Cómo se midió:** `npm run balance`. Para cada combinación juez × caso, el script prueba todas las manos posibles de 2 o 3 cartas y cuenta cuántas dan GANADO. Con 12 cartas son 286 manos por combinación (66 de 2 cartas y 220 de 3 cartas); con 15 cartas son 560 (105 de 2 y 455 de 3). Si se vuelve a cambiar el número de cartas, hay que volver a medir.

## 1. Resumen

| Momento | Contenido de `data-seed` | Pesos | Combinaciones juez × caso | Fuera de 30%–70% |
|---|---|---|---|---|
| **Antes** (versión inicial) | 2 jueces, 6 cartas, 2 casos | `pAb = 1.2`, umbral 20 | 4 | **3 de 4** |
| **Intermedio** (semillas de Josué, sin ajustar) | 4 jueces, 12 cartas, 6 casos | `pAb = 1.2`, umbral 20 | 24 | **15 de 24** |
| **Después** (12 cartas, casos ajustados) | 4 jueces, 12 cartas, 6 casos (ajustados) | `pAb = 0.9`, umbral 20 | 24 | **0 de 24** |
| **15 cartas** (antes de la devolución del cliente) | 4 jueces, 15 cartas, 6 casos (ajustados) | `pAb = 0.9`, umbral 20 | 24 | **1 de 24** (juez-02 con el caso 1, apenas por encima: 70.2%) |
| **Final** (tras la devolución del cliente, versión actual en `main`) | 4 jueces, 15 cartas, 6 casos (ajustados) | `pAb = 0.9`, umbral 20 | 24 | **0 de 24** |

**Configuración final** (`/src/config`): `UMBRAL_VEREDICTO = 20`, `pA = 1.0`, `pE = 1.5`, `pG = 1.2`, `pAb = 0.9`, `PENALIZACION_POR_REPETICION = 1` y `TOPE_PENALIZACION_HISTORIAL = 3`. Hasta el 28/11 la penalización era un descuento fijo de 5 (`penalizacionHistorial = 5`); se cambió tras la devolución del cliente. La penalización no entra en esta medición (ver sección 7).

**Resultado con 12 cartas:** las 24 combinaciones quedaron entre **33.6% y 69.6%** de victorias.

**Resultado con 15 cartas, antes de la devolución del cliente:** 23 de las 24 combinaciones quedaron dentro del rango, entre **34.6% y 65.9%**; la restante (juez-02 con el caso 1) quedó en **70.2%**, apenas 0.2 puntos por encima del límite.

**Resultado final (01/12/2026):** las 24 combinaciones quedan dentro del rango, entre **31.4% y 69.3%** de victorias.

## 2. Antes (versión inicial)

| Juez | Caso (gravedad / absurdo / evidencia) | Ganan | % | Puntaje mín–máx | ¿Dentro de 30–70%? |
|---|---|---|---|---|---|
| juez-01 | 4 / 7 / 5 | 34 de 35 | 97% | 19.6 a 31.6 | No |
| juez-01 | 8 / 9 / 3 | 4 de 35 | 11% | 9.4 a 21.4 | No |
| juez-02 | 4 / 7 / 5 | 34 de 35 | 97% | 18.2 a 38.2 | No |
| juez-02 | 8 / 9 / 3 | 21 de 35 | 60% | 10.4 a 30.4 | Sí |

**Lectura:** el caso leve se ganaba casi siempre (97%) y el caso grave casi nunca con el juez-01 (11%). Elegir bien las cartas casi no cambiaba el resultado.

## 3. Después (con 12 cartas)

| Juez | Caso | Gravedad / Absurdo / Evidencia | Ganan (de 286) | % | Puntaje mín–máx |
|---|---|---|---|---|---|
| juez-01 | 0 | 5 / 5 / 2 | 199 | 70% | 6.6 a 34.1 |
| juez-01 | 1 | 6 / 7 / 4 | 199 | 70% | 6.6 a 34.1 |
| juez-01 | 2 | 8 / 4 / 4 | 199 | 70% | 6.9 a 34.4 |
| juez-01 | 3 | 6 / 8 / 3 | 161 | 56% | 4.2 a 31.7 |
| juez-01 | 4 | 7 / 9 / 4 | 154 | 54% | 3.6 a 31.1 |
| juez-01 | 5 | 9 / 6 / 4 | 154 | 54% | 3.9 a 31.4 |
| juez-02 | 0 | 5 / 5 / 2 | 185 | 65% | 5.0 a 35.0 |
| juez-02 | 1 | 6 / 7 / 4 | 199 | 70% | 6.8 a 36.8 |
| juez-02 | 2 | 8 / 4 / 4 | 164 | 57% | 4.4 a 34.4 |
| juez-02 | 3 | 6 / 8 / 3 | 185 | 65% | 5.3 a 35.3 |
| juez-02 | 4 | 7 / 9 / 4 | 191 | 67% | 5.6 a 35.6 |
| juez-02 | 5 | 9 / 6 / 4 | 148 | 52% | 3.2 a 33.2 |
| juez-03 | 0 | 5 / 5 / 2 | 168 | 59% | 11.2 a 32.2 |
| juez-03 | 1 | 6 / 7 / 4 | 168 | 59% | 11.2 a 32.2 |
| juez-03 | 2 | 8 / 4 / 4 | 179 | 63% | 11.5 a 32.5 |
| juez-03 | 3 | 6 / 8 / 3 | 108 | 38% | 8.8 a 29.8 |
| juez-03 | 4 | 7 / 9 / 4 | 96 | 34% | 8.2 a 29.2 |
| juez-03 | 5 | 9 / 6 / 4 | 108 | 38% | 8.5 a 29.5 |
| juez-04 | 0 | 5 / 5 / 2 | 167 | 58% | 9.0 a 33.0 |
| juez-04 | 1 | 6 / 7 / 4 | 191 | 67% | 10.8 a 34.8 |
| juez-04 | 2 | 8 / 4 / 4 | 149 | 52% | 8.4 a 32.4 |
| juez-04 | 3 | 6 / 8 / 3 | 167 | 58% | 9.3 a 33.3 |
| juez-04 | 4 | 7 / 9 / 4 | 175 | 61% | 9.6 a 33.6 |
| juez-04 | 5 | 9 / 6 / 4 | 116 | 41% | 7.2 a 31.2 |

**Lectura:** ninguna combinación queda fuera del rango. Ya no hay casos que se ganen o pierdan siempre, así que las cartas elegidas sí influyen.

**Margen:** cuatro combinaciones tienen 199 de 286 manos ganadoras (69.6%, que se muestra como 70%), muy cerca del límite superior: juez-01 con los casos 0, 1 y 2, y juez-02 con el caso 1. La más baja es juez-03 con el caso 4 (33.6%), cerca del límite inferior. Si se vuelve a tocar el contenido (por ejemplo, al sumar cartas), conviene volver a correr `npm run balance`.

## 4. Con 15 cartas, antes de la devolución del cliente

Se sumaron 3 cartas (una de evidencia, una de ley y una de testigo) para llegar a las 15 cartas que pidió el cliente (respuesta P5: entre 12 y 15). Con 15 cartas hay 560 manos posibles por combinación (105 de 2 cartas y 455 de 3 cartas).

| Juez | Caso | Gravedad / Absurdo / Evidencia | Ganan (de 560) | % | Puntaje mín–máx |
|---|---|---|---|---|---|
| juez-01 | 0 | 5 / 5 / 2 | 362 | 64.6% | 6.6 a 34.1 |
| juez-01 | 1 | 6 / 7 / 4 | 362 | 64.6% | 6.6 a 34.1 |
| juez-01 | 2 | 8 / 4 / 4 | 362 | 64.6% | 6.9 a 34.4 |
| juez-01 | 3 | 6 / 8 / 3 | 289 | 51.6% | 4.2 a 31.7 |
| juez-01 | 4 | 7 / 9 / 4 | 271 | 48.4% | 3.6 a 31.1 |
| juez-01 | 5 | 9 / 6 / 4 | 271 | 48.4% | 3.9 a 31.4 |
| juez-02 | 0 | 5 / 5 / 2 | 351 | 62.7% | 5.0 a 35.0 |
| juez-02 | 1 | 6 / 7 / 4 | 393 | 70.2% | 6.8 a 36.8 |
| juez-02 | 2 | 8 / 4 / 4 | 303 | 54.1% | 4.4 a 34.4 |
| juez-02 | 3 | 6 / 8 / 3 | 351 | 62.7% | 5.3 a 35.3 |
| juez-02 | 4 | 7 / 9 / 4 | 367 | 65.5% | 5.6 a 35.6 |
| juez-02 | 5 | 9 / 6 / 4 | 269 | 48.0% | 3.2 a 33.2 |
| juez-03 | 0 | 5 / 5 / 2 | 343 | 61.2% | 11.2 a 32.2 |
| juez-03 | 1 | 6 / 7 / 4 | 343 | 61.2% | 11.2 a 32.2 |
| juez-03 | 2 | 8 / 4 / 4 | 369 | 65.9% | 11.5 a 32.5 |
| juez-03 | 3 | 6 / 8 / 3 | 221 | 39.5% | 8.8 a 29.8 |
| juez-03 | 4 | 7 / 9 / 4 | 195 | 34.8% | 8.2 a 29.2 |
| juez-03 | 5 | 9 / 6 / 4 | 221 | 39.5% | 8.5 a 29.5 |
| juez-04 | 0 | 5 / 5 / 2 | 286 | 51.1% | 5.0 a 33.5 |
| juez-04 | 1 | 6 / 7 / 4 | 334 | 59.6% | 6.8 a 35.3 |
| juez-04 | 2 | 8 / 4 / 4 | 251 | 44.8% | 4.4 a 32.9 |
| juez-04 | 3 | 6 / 8 / 3 | 286 | 51.1% | 5.3 a 33.8 |
| juez-04 | 4 | 7 / 9 / 4 | 304 | 54.3% | 5.6 a 34.1 |
| juez-04 | 5 | 9 / 6 / 4 | 194 | 34.6% | 3.2 a 31.7 |

**Lectura:** el rango de victorias va de 34.6% (juez-04 con el caso 5) a 70.2% (juez-02 con el caso 1). Con las cartas nuevas, los puntajes máximos y mínimos casi no cambiaron para los jueces 01, 02 y 03, y el juez-04 quedó algo más exigente (de 41%–67% a 35%–60% de victorias según el caso).

**Margen:** el script marca una combinación como fuera de rango según el porcentaje redondeado, por eso 393 de 560 (70.18%) aparecía como 70%. Estrictamente era 0.2 puntos más que el límite, una diferencia que no cambia la experiencia de juego. Se documentó tal cual, sin modificar pesos ni umbral.

## 5. Final, tras la devolución del cliente (01/12/2026)

El grupo cliente probó el prototipo el 28/11 y pidió, entre otras cosas, que **el orden de las cartas no cambie el resultado** (hallazgo 4 de su devolución). Antes, cada parámetro del alegato (formalidad, ironía y teatralidad) se limitaba a 0–10 después de cada carta, así que un efecto negativo al principio se perdía al cortar en 0. Ahora se suman los efectos de todas las cartas y el límite 0–10 se aplica **una sola vez, al final**. Este cambio mueve los puntajes de algunas manos, por eso se volvió a medir con las mismas 15 cartas, los mismos jueces, los mismos casos y los mismos pesos (`pAb = 0.9`, umbral 20).

| Juez | Caso | Gravedad / Absurdo / Evidencia | Ganan (de 560) | % | Puntaje mín–máx |
|---|---|---|---|---|---|
| juez-01 | 0 | 5 / 5 / 2 | 338 | 60.4% | 6.6 a 34.1 |
| juez-01 | 1 | 6 / 7 / 4 | 338 | 60.4% | 6.6 a 34.1 |
| juez-01 | 2 | 8 / 4 / 4 | 338 | 60.4% | 6.9 a 34.4 |
| juez-01 | 3 | 6 / 8 / 3 | 268 | 47.9% | 4.2 a 31.7 |
| juez-01 | 4 | 7 / 9 / 4 | 238 | 42.5% | 3.6 a 31.1 |
| juez-01 | 5 | 9 / 6 / 4 | 238 | 42.5% | 3.9 a 31.4 |
| juez-02 | 0 | 5 / 5 / 2 | 339 | 60.5% | 5.0 a 35.0 |
| juez-02 | 1 | 6 / 7 / 4 | 388 | 69.3% | 6.8 a 36.8 |
| juez-02 | 2 | 8 / 4 / 4 | 301 | 53.8% | 4.4 a 34.4 |
| juez-02 | 3 | 6 / 8 / 3 | 339 | 60.5% | 5.3 a 35.3 |
| juez-02 | 4 | 7 / 9 / 4 | 358 | 63.9% | 5.6 a 35.6 |
| juez-02 | 5 | 9 / 6 / 4 | 258 | 46.1% | 3.2 a 33.2 |
| juez-03 | 0 | 5 / 5 / 2 | 309 | 55.2% | 9.7 a 32.2 |
| juez-03 | 1 | 6 / 7 / 4 | 309 | 55.2% | 9.7 a 32.2 |
| juez-03 | 2 | 8 / 4 / 4 | 346 | 61.8% | 10.0 a 32.5 |
| juez-03 | 3 | 6 / 8 / 3 | 198 | 35.4% | 7.3 a 29.8 |
| juez-03 | 4 | 7 / 9 / 4 | 176 | 31.4% | 6.7 a 29.2 |
| juez-03 | 5 | 9 / 6 / 4 | 198 | 35.4% | 7.0 a 29.5 |
| juez-04 | 0 | 5 / 5 / 2 | 271 | 48.4% | 5.0 a 33.0 |
| juez-04 | 1 | 6 / 7 / 4 | 325 | 58.0% | 6.8 a 34.8 |
| juez-04 | 2 | 8 / 4 / 4 | 245 | 43.8% | 4.4 a 32.4 |
| juez-04 | 3 | 6 / 8 / 3 | 271 | 48.4% | 5.3 a 33.3 |
| juez-04 | 4 | 7 / 9 / 4 | 288 | 51.4% | 5.6 a 33.6 |
| juez-04 | 5 | 9 / 6 / 4 | 192 | 34.3% | 3.2 a 31.2 |

**Lectura:** el rango de victorias va de 31.4% (juez-03 con el caso 4) a 69.3% (juez-02 con el caso 1). Las 24 combinaciones quedan dentro del 30%–70%, incluso la que antes estaba en el borde (juez-02 con el caso 1: de 70.2% a 69.3%).

**Qué cambió respecto de la sección anterior:** los porcentajes bajan, como máximo, unos 6 puntos (por ejemplo, juez-01 con el caso 0 pasa de 64.6% a 60.4% y juez-03 con el caso 0 de 61.2% a 55.2%), y algunas casi no cambian (juez-02 con el caso 2: de 54.1% a 53.8%), porque ahora los efectos negativos de las cartas no se pierden al cortar en 0. Los puntajes máximos casi no cambian; los mínimos del juez-03 bajan (de 11.2 a 9.7 en el caso 0). Ningún cambio obligó a tocar pesos, umbral ni datos.

**Margen:** la combinación más cercana al límite superior es juez-02 con el caso 1 (69.3%) y la más cercana al límite inferior es juez-03 con el caso 4 (31.4%).

## 6. Qué cambió entre el intermedio y el final

- `pAb` bajó de **1.2** a **0.9** (el absurdo del caso resta menos).
- En `data-seed/jueces.json` se ajustó solo el juez-03: tolerancia a la ironía de 1 a 3 y teatralidad de 10 a 9.
- En `data-seed/modulos-casos.json` se ajustaron los seis conjuntos de `parametrosBase` (gravedad, absurdo y evidencia disponible) para que los casos fáciles dejaran de ganarse casi siempre y los difíciles fueran alcanzables.
- El umbral se mantuvo en **20**.
- Se agregaron 3 cartas (una de evidencia, una de ley y una de testigo) para llegar a 15 cartas.
- Tras la devolución del cliente (01/12/2026): el límite 0–10 del alegato se aplica una sola vez al final (el orden de las cartas ya no cambia el resultado), la penalización por historial pasó de −5 fijo a −1 por tipo de carta repetido ante el mismo juez con un tope de −3, el desglose se muestra en frases y se reemplazaron nombres reales por inventados. Solo el primer cambio afecta esta medición.

## 7. Cómo interpretar los porcentajes

- El porcentaje mide **cuántas manos posibles (combinaciones de 2 o 3 cartas) dan GANADO**. No mide el desempeño de un jugador real.
- En una partida real el jugador recibe 5 cartas y **elige** cuáles jugar, así que ganar resulta algo más fácil que lo que indican los porcentajes.
- La medición **no incluye la penalización por historial** (−1 por cada tipo de carta repetido ante el mismo juez, con un tope de −3): a partir de la segunda partida con el mismo juez, repetir un tipo de carta resta puntos y la dificultad sube.
- La diferencia entre el puntaje mínimo y el máximo de cada combinación es de unos 25 puntos (por ejemplo, de 6.6 a 34.1). Esto muestra que **elegir bien las cartas cambia mucho el resultado**, que es lo que pide el criterio de aceptación del cliente de que el veredicto sea coherente con los parámetros.

## 8. Cómo reproducirlo

```
git clone https://github.com/Alediaz04/simulador-de-abogado.git
cd simulador-de-abogado
npm install
npm run balance
```

El estado **antes** corresponde a la versión previa a las semillas de Josué (commit `9ff7551`; el resultado es idéntico desde el commit `5eb0423`, cuando se creó `npm run balance`). El estado **intermedio** corresponde al commit `3af95ae` ("ampliar semillas en data-seed"). El estado **después (12 cartas)** corresponde al `main` previo a la incorporación de las 3 cartas nuevas. El estado **15 cartas (antes de la devolución del cliente)** es el `main` del 28/11. El estado **final** es el `main` actual, con los cambios del 01/12/2026.

## 9. Pruebas automáticas que acompañan este balance

`npm test`: **26 de 26 pasando** al 28/11 (13 de `tests/motor.test.js` y 13 de `tests/datos.test.js`). Tras los cambios del 01/12 se actualizaron las pruebas del orden de las cartas y de la penalización; la cantidad vigente se verifica con `npm test`. Las pruebas de `datos.test.js` validan que los jueces, cartas y casos de `data-seed` tengan campos obligatorios, tipos válidos, ids únicos y valores dentro de rango, así que protegen el contenido ajustado.
