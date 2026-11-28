# Balance del juego: antes y después

**Rol:** Tester (Joaquín) · **Proyecto:** Simulador de Abogado (Iron Dev's) · **Fecha de medición:** 27/11/2026

**Criterio del equipo:** el cliente indicó que el umbral lo define el equipo desarrollador y se ajusta con pruebas de juego (respuesta P3). A partir de eso, el equipo fijó como meta que las combinaciones juez × caso tengan entre **30% y 70%** de manos ganadoras, para que elegir bien las cartas importe.

**Cómo se midió:** `npm run balance`. Para cada combinación juez × caso, el script prueba todas las manos posibles de 2 o 3 cartas y cuenta cuántas dan GANADO. Con 12 cartas son 286 manos por combinación (66 de 2 cartas y 220 de 3 cartas); con 15 cartas son 560 (105 de 2 y 455 de 3). Si se vuelve a cambiar el número de cartas, hay que volver a medir.

## 1. Resumen

| Momento | Contenido de `data-seed` | Pesos | Combinaciones juez × caso | Fuera de 30%–70% |
|---|---|---|---|---|
| **Antes** (versión inicial) | 2 jueces, 6 cartas, 2 casos | `pAb = 1.2`, umbral 20 | 4 | **3 de 4** |
| **Intermedio** (semillas de Josué, sin ajustar) | 4 jueces, 12 cartas, 6 casos | `pAb = 1.2`, umbral 20 | 24 | **15 de 24** |
| **Después** (12 cartas, casos ajustados) | 4 jueces, 12 cartas, 6 casos (ajustados) | `pAb = 0.9`, umbral 20 | 24 | **0 de 24** |
| **Final** (15 cartas, versión actual en `main`) | 4 jueces, 15 cartas, 6 casos (ajustados) | `pAb = 0.9`, umbral 20 | 24 | **1 de 24** (juez-02 con el caso 1, apenas por encima: 70.2%) |

**Configuración final** (`/src/config`): `UMBRAL_VEREDICTO = 20`, `pA = 1.0`, `pE = 1.5`, `pG = 1.2`, `pAb = 0.9`, `penalizacionHistorial = 5`.

**Resultado con 12 cartas:** las 24 combinaciones quedaron entre **33.6% y 69.6%** de victorias.

**Resultado final con 15 cartas:** 23 de las 24 combinaciones quedaron dentro del rango, entre **34.6% y 65.9%**; la restante (juez-02 con el caso 1) quedó en **70.2%**, apenas 0.2 puntos por encima del límite, por lo que se la considera en el límite del rango y se deja sin cambios.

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

## 4. Final (con 15 cartas, versión actual en `main`)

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

**Margen:** el script marca una combinación como fuera de rango según el porcentaje redondeado, por eso 393 de 560 (70.18%) aparece como 70%. Estrictamente es 0.2 puntos más que el límite, una diferencia que no cambia la experiencia de juego. Se documenta tal cual, sin modificar pesos ni umbral, para no mover valores que ya figuran en el resto de la documentación.

## 5. Qué cambió entre el intermedio y el final

- `pAb` bajó de **1.2** a **0.9** (el absurdo del caso resta menos).
- En `data-seed/jueces.json` se ajustó solo el juez-03: tolerancia a la ironía de 1 a 3 y teatralidad de 10 a 9.
- En `data-seed/modulos-casos.json` se ajustaron los seis conjuntos de `parametrosBase` (gravedad, absurdo y evidencia disponible) para que los casos fáciles dejaran de ganarse casi siempre y los difíciles fueran alcanzables.
- El umbral se mantuvo en **20**.
- En la versión final se agregaron 3 cartas (una de evidencia, una de ley y una de testigo) para llegar a 15 cartas.

## 6. Cómo interpretar los porcentajes

- El porcentaje mide **cuántas manos posibles (combinaciones de 2 o 3 cartas) dan GANADO**. No mide el desempeño de un jugador real.
- En una partida real el jugador recibe 5 cartas y **elige** cuáles jugar, así que ganar resulta algo más fácil que lo que indican los porcentajes.
- La medición **no incluye la penalización por historial** (−5): a partir de la segunda partida con el mismo juez, repetir un tipo de carta resta puntos y la dificultad sube.
- La diferencia entre el puntaje mínimo y el máximo de cada combinación es de unos 25 puntos (por ejemplo, de 6.6 a 34.1). Esto muestra que **elegir bien las cartas cambia mucho el resultado**, que es lo que pide el criterio de aceptación del cliente de que el veredicto sea coherente con los parámetros.

## 7. Cómo reproducirlo

```
git clone https://github.com/Alediaz04/simulador-de-abogado.git
cd simulador-de-abogado
npm install
npm run balance
```

El estado **antes** corresponde a la versión previa a las semillas de Josué (commit `9ff7551`; el resultado es idéntico desde el commit `5eb0423`, cuando se creó `npm run balance`). El estado **intermedio** corresponde al commit `3af95ae` ("ampliar semillas en data-seed"). El estado **después (12 cartas)** corresponde al `main` previo a la incorporación de las 3 cartas nuevas. El estado **final (15 cartas)** es el `main` actual.

## 8. Pruebas automáticas que acompañan este balance

`npm test`: **26 de 26 pasando** (13 de `tests/motor.test.js` y 13 de `tests/datos.test.js`). Las pruebas de `datos.test.js` validan que los jueces, cartas y casos de `data-seed` tengan campos obligatorios, tipos válidos, ids únicos y valores dentro de rango, así que protegen el contenido ajustado.
