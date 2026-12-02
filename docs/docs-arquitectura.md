# Simulador de Abogado — Documentación de arquitectura

**Equipo:** Iron Dev's

---

## Tarea A — Diagrama de clases

```mermaid
classDiagram
direction TB

class AlegatoBase {
  +formalidadInicial
  +ironiaInicial
  +teatralidadInicial
  +bonusEvidenciaInicial
  +obtenerFormalidad() number
  +obtenerIronia() number
  +obtenerTeatralidad() number
  +obtenerBonusEvidencia() number
  +obtenerCartasJugadas() Array
  +obtenerFormalidadBruta() number
  +obtenerIroniaBruta() number
  +obtenerTeatralidadBruta() number
  +obtenerResumenParametros() object
}

class CartaDecorator {
  +alegato
  +carta
  +obtenerFormalidad() number
  +obtenerIronia() number
  +obtenerTeatralidad() number
  +obtenerBonusEvidencia() number
  +obtenerCartasJugadas() Array
  +obtenerFormalidadBruta() number
  +obtenerIroniaBruta() number
  +obtenerTeatralidadBruta() number
  +obtenerResumenParametros() object
}
class CartaEvidencia
class CartaLey
class CartaTestigo

class decorarAlegatoConCarta {
  <<funcion fabrica>>
  +decorarAlegatoConCarta(alegato, carta)
}

class MotorJuicio {
  +estrategiaVeredicto
  +repositorioHistorial
  +eventos
  +casoActual
  +juezActual
  +alegatoActual
  +cartasJugadas
  +cambiarEstrategiaVeredicto(nueva)
  +on(evento, callback)
  +iniciarJuicio(caso, juez)
  +jugarCarta(carta)
  +dictarVeredicto() Promise
}

class EmisorEventos {
  +suscriptores
  +on(evento, callback) Function
  +off(evento, callback)
  +emit(evento, payload)
}

class EstrategiaVeredicto {
  <<interfaz>>
  +calcular(contexto)
}
class EstrategiaParametrica {
  +pesos
  +umbral
  +calcular(contexto) Desglose
}

class RepositorioHistorial {
  <<interfaz>>
  +guardarPartida(partida) Promise
  +obtenerTodas() Promise
  +contarUsosPorTipoConJuez(juezId) Promise
  +repitioTipoCartaConJuez(juezId, tipos) Promise
  +limpiar() Promise
}
class HistorialMemoria {
  +partidas
}
class HistorialFirestore {
  +db
  +uid
  +nombreColeccion
  +coleccionRef
}

class PerfilJuez {
  +id
  +nombre
  +descripcion
  +formalidad
  +tolerancia_ironia
  +teatralidad
  +validarRango(valor, campo)$
}

class GeneradorCasos {
  +modulos
  +generarCaso(indices) Caso
  +validarRango(valor, campo)$
}

AlegatoBase <|.. CartaDecorator : mismo contrato
CartaDecorator o-- AlegatoBase : envuelve a otro alegato
CartaDecorator <|-- CartaEvidencia
CartaDecorator <|-- CartaLey
CartaDecorator <|-- CartaTestigo
decorarAlegatoConCarta ..> CartaEvidencia : crea
decorarAlegatoConCarta ..> CartaLey : crea
decorarAlegatoConCarta ..> CartaTestigo : crea

MotorJuicio --> EstrategiaVeredicto : inyectada
MotorJuicio --> RepositorioHistorial : inyectado
MotorJuicio *-- EmisorEventos : eventos
MotorJuicio --> AlegatoBase : alegatoActual
MotorJuicio --> PerfilJuez : juezActual
MotorJuicio ..> decorarAlegatoConCarta : usa

EstrategiaVeredicto <|-- EstrategiaParametrica
RepositorioHistorial <|-- HistorialMemoria
RepositorioHistorial <|-- HistorialFirestore

EstrategiaParametrica ..> AlegatoBase : lee valores
EstrategiaParametrica ..> PerfilJuez : lee valores
```

### Cómo leer las relaciones

| Relación | Tipo | Significado |
|---|---|---|
| `CartaEvidencia/Ley/Testigo` → `CartaDecorator` | Herencia | Cada tipo de carta solo fija su `tipo` y reusa la lógica del decorador. |
| `CartaDecorator` → `AlegatoBase` | Agregación (envuelve) | El decorador guarda el alegato que envuelve (`this.alegato`) y le suma su carta. Puede envolver a otro decorador, por eso se apilan 2 o 3 cartas. |
| `MotorJuicio` → `EstrategiaVeredicto` | Asociación (inyectada) | Llega por constructor; se puede cambiar con `cambiarEstrategiaVeredicto`. |
| `MotorJuicio` → `RepositorioHistorial` | Asociación (inyectada) | Llega por constructor; el motor no sabe si es memoria o Firestore. |
| `MotorJuicio` ◆→ `EmisorEventos` | Composición | El motor crea su propio emisor por defecto (también se puede inyectar uno). |
| `decorarAlegatoConCarta` ⇢ cartas | Dependencia | Es una función (fábrica simple) que elige el decorador según `carta.tipo`; lanza error si el tipo es desconocido. |
| `EstrategiaParametrica` ⇢ `AlegatoBase`, `PerfilJuez` | Dependencia | Solo lee valores para calcular; no los guarda. |

### Notas sobre el diagrama

1. **En JavaScript no existen las interfaces.** `EstrategiaVeredicto` y `RepositorioHistorial` son clases base cuyos métodos lanzan un error ("debe ser implementado por una subclase"); funcionan como contrato.
2. **`CartaDecorator` no hace `extends AlegatoBase` en el código.** Implementa los mismos métodos (`obtenerFormalidad`, etc.), así que el motor los trata igual (*duck typing*). En UML se dibuja como realización del mismo contrato, que es lo que está arriba.

Fuera del diagrama, por ser datos simples y no clases: el **Caso** (objeto que devuelve `GeneradorCasos`), la **Carta** (objeto del JSON) y la función `repartirMano`.

---

## Tarea B — Justificación de patrones

### MVC / arquitectura en capas
- **Dónde:** `/src/engine` (motor), `/src/ui` (interfaz) y `/src/data` (datos).
- **Por qué:** el cliente pidió que el motor esté separado de la interfaz para poder ajustar fórmulas sin tocarla. La UI (`main.js`) hace de vista y de coordinadora: arma el motor, le inyecta lo que necesita y muestra los resultados.
- **Sin esto:** la fórmula estaría mezclada con el HTML y los botones; cambiar un peso implicaría tocar la pantalla y sería imposible probar el motor por consola (`npm run demo`, `npm test`).

### Decorator
- **Dónde:** `AlegatoBase`, `CartaDecorator` y sus tres subclases.
- **Por qué:** cada carta "envuelve" al alegato y suma o resta formalidad, ironía, teatralidad y bonus de evidencia. Se apilan 2 o 3 cartas y, si aparece un tipo nuevo, se agrega un decorador sin tocar el motor. Los efectos se suman sin cortar y el límite 0 a 10 se aplica una sola vez al final, por eso el orden de las cartas no importa.
- **Sin esto:** habría un `if` gigante en el motor para cada tipo de carta y cada combinación, y agregar un tipo obligaría a modificarlo.

### Strategy
- **Dónde:** `EstrategiaVeredicto` (contrato) y `EstrategiaParametrica` (fórmula actual). Los pesos viven en `/src/config/pesos.js` y el umbral en `/src/config/umbral.js`.
- **Por qué:** la fórmula del veredicto es intercambiable, incluso en tiempo de ejecución (`cambiarEstrategiaVeredicto`).
- **Sin esto:** la fórmula estaría escrita dentro del motor; probar otra variante o recalibrar el balance obligaría a reescribirlo.

### Observer
- **Dónde:** `EmisorEventos`. El motor emite `cartaJugada`, `penalizacionAplicada` y `veredictoListo`.
- **Por qué:** quien quiera mostrar o registrar lo que pasa (la UI, la demo por consola) se suscribe con `motor.on(...)`. El motor no sabe quién escucha ni cómo se muestra.
- **Sin esto:** el motor tendría que llamar directo a la pantalla o a `console.log`, quedando atado a la interfaz.

### Dependency Injection
- **Dónde:** el constructor de `MotorJuicio` recibe `estrategiaVeredicto`, `repositorioHistorial` y, opcionalmente, `eventos`. Si falta alguno de los dos primeros, lanza error.
- **Por qué:** se cambia entre `HistorialMemoria` (tests y demo) y `HistorialFirestore` (la app) sin modificar el motor.
- **Sin esto:** el motor crearía su propio repositorio y dependería de Firebase, y las pruebas necesitarían conexión a internet.

---

## Tarea C — Arquitectura en capas

```mermaid
flowchart TB
  subgraph UI["Interfaz  /src/ui"]
    main["main.js + styles.css<br/>(pantallas y armado de la app)"]
  end

  subgraph MOTOR["Motor  /src/engine"]
    motor["MotorJuicio"]
    parts["Alegato + cartas (Decorator)<br/>EstrategiaVeredicto (Strategy)<br/>EmisorEventos (Observer)<br/>PerfilJuez, GeneradorCasos, repartirMano"]
    motor --- parts
  end

  subgraph DATOS["Datos  /src/data"]
    contrato["RepositorioHistorial (contrato)"]
    mem["HistorialMemoria"]
    fs["HistorialFirestore"]
    cli["firebaseClient.js<br/>(login anónimo)"]
    contrato --- mem
    contrato --- fs
    fs --- cli
  end

  CFG["Configuración  /src/config<br/>pesos, umbral, límites de cartas"]
  SEED["Datos semilla  /data-seed<br/>jueces, cartas, módulos de casos"]
  FIRE[("Firebase<br/>Auth anónima + Firestore")]

  main -->|"crea el motor y le inyecta<br/>estrategia + repositorio"| motor
  main -->|"elige y construye"| contrato
  main -->|"escucha eventos"| motor
  motor -. "usa el contrato<br/>sin importarlo" .-> contrato
  cli --> FIRE
  fs --> FIRE
  main --> SEED
  main --> CFG
  parts --> CFG
```

**Regla de oro:** el motor **no conoce ni el navegador ni Firebase**. Solo la capa de datos conoce Firebase.

Verificable en el código:
- `motor.js` importa únicamente `config/juego.js`, `alegato.js`, `cartas/index.js` y `eventos.js`. No importa nada de `/ui` ni de `/data`.
- Los imports de `firebase/*` aparecen solamente en `firebaseClient.js` e `historialFirestore.js`, dentro de `/src/data`.
- La configuración de Firebase se lee de variables `VITE_FIREBASE_*` (`.env.local`); no hay claves en el repo.
- Quien conecta todo es la interfaz (`main.js`), que es el único lugar que conoce las tres capas.

---

## Tarea D — Documento de fórmulas

### Parámetros (todos de 0 a 10)

| Entidad | Parámetro | Qué representa |
|---|---|---|
| **Caso** | `gravedad` | Qué tan serio es el cargo. Resta puntos. |
| | `absurdo` | Qué tan disparatado es el caso. Resta si supera la tolerancia del juez. |
| | `evidencia_disponible` | Cuánta evidencia ya existe. Suma puntos. |
| **Juez** | `formalidad` | Cuánta seriedad espera. |
| | `tolerancia_ironia` | Cuánta ironía acepta. |
| | `teatralidad` | Cuánto dramatismo espera. |
| **Alegato** (cartas jugadas) | `formalidad`, `ironia`, `teatralidad` | Se suman los efectos de todas las cartas y el resultado se limita a 0–10 una sola vez, al final. |
| | `bonusEvidencia` | Suma de los bonus de las cartas (cada una entre 0 y 3 sugerido). |

### Efecto de las cartas
Cada carta trae modificadores (`formalidad`, `ironia`, `teatralidad`, `bonusEvidencia`) que **suman o restan** sobre el alegato, que arranca en 0, sin cortar en cada paso. Rango sugerido: de -3 a +5 en las tres dimensiones y de 0 a 3 en el bonus. Se juegan entre **2 y 3 cartas** (`MIN_CARTAS = 2`, `MAX_CARTAS = 3`). No hay combos entre cartas. La mano es de 5 cartas (`TAMANO_MANO = 5`).

### Fórmula del veredicto

```
afinidad_dim = 10 - | valor_juez - valor_alegato |      (por cada dimensión)

puntaje = pA  * (afinidad_formalidad + afinidad_ironia + afinidad_teatralidad)
        + pE  * (evidencia_disponible + bonusEvidencia)
        - pG  * gravedad
        - pAb * max(0, absurdo_caso - tolerancia_ironia_juez)
        - penalización_historial        (va de 0 a 3)

GANADO si puntaje >= umbral, PERDIDO si no.
```

La afinidad de **ironía** compara la ironía del alegato con la `tolerancia_ironia` del juez.

### Valores actuales (`/src/config`)

| Constante | Valor | Rol |
|---|---|---|
| `pA` | 1.0 | Peso de las tres afinidades |
| `pE` | 1.5 | Peso de la evidencia total |
| `pG` | 1.2 | Peso de la gravedad |
| `pAb` | 0.9 | Peso del exceso de absurdo |
| `PENALIZACION_POR_REPETICION` | 1 | Descuento por cada tipo de carta repetido ante el mismo juez |
| `TOPE_PENALIZACION_HISTORIAL` | 3 | Máximo descontable por partida |
| `UMBRAL_VEREDICTO` | 20 | Puntaje mínimo para ganar |

### Penalización por historial
- Por cada tipo de carta jugado en la mano actual (evidencia, ley o testigo), se mira si ese tipo ya se usó en partidas anteriores del mismo jugador ante el **mismo juez**.
- Cada tipo repetido resta **1**. La suma total se limita a **3**.
- Sin partidas previas ante ese juez no hay penalización, aunque la mano tenga dos cartas del mismo tipo.
- El historial se guarda por jugador (uid anónimo en Firestore) y es independiente entre jueces.
- Esta regla sigue la respuesta del cliente: penalización fija y chica, con tope; el valor fue definido por el equipo.

### Recorte de parámetros
Si la suma de los efectos de las cartas se pasa de 10 o baja de 0, el parámetro se limita a ese rango y el desglose lo avisa (por ejemplo, "teatralidad 12 → 10"). En la partida 3 de la demo, la formalidad del alegato suma −3 (−1 y −2) y el desglose indica "formalidad -3 → 0".

### Ejemplo numérico (partida 1 y partida 2 de `npm run demo`)

**Juez:** Don Rigoberto Formalín → formalidad 8, tolerancia_ironia 4, teatralidad 3.
**Caso (ambas partidas):** "El Pueblo vs. Un mimo jubilado con hipo crónico" → gravedad 5, absurdo 5, evidencia_disponible 2.

#### Partida 1 (sin partidas previas ante este juez)

**Cartas jugadas** (efecto de cada carta; el alegato empieza en 0 y se suma sin cortar):

| Carta | Formalidad | Ironía | Teatralidad | Bonus |
|---|---|---|---|---|
| Ticket de estacionamiento en Valdocia (evidencia) | +1 | +3 | +2 | +3 |
| Ley de Gravedad Opcional de 1842 (ley) | +4 | +1 | +1 | +0 |
| Vecina con Binoculares Infrarrojos (testigo) | +2 | +1 | +3 | +2 |
| **Suma** | **7** | **5** | **6** | **5** |

Ningún parámetro se pasa de 10 ni baja de 0, así que no hay recorte.

| Término | Cuenta | Aporte |
|---|---|---|
| Afinidad en formalidad | 1.0 × (10 − \|8 − 7\|) = 1.0 × 9 | +9.00 |
| Afinidad en ironía | 1.0 × (10 − \|4 − 5\|) = 1.0 × 9 | +9.00 |
| Afinidad en teatralidad | 1.0 × (10 − \|3 − 6\|) = 1.0 × 7 | +7.00 |
| Evidencia | 1.5 × (2 + 5) | +10.50 |
| Gravedad | −1.2 × 5 | −6.00 |
| Absurdo vs. tolerancia | −0.9 × max(0, 5 − 4) | −0.90 |
| Penalización por historial | sin partidas previas | 0.00 |
| **Puntaje final** | suma exacta de las líneas | **28.60** |

28.60 ≥ umbral 20 → **GANADO**.

#### Partida 2 (mismo juez y mismo caso; contraste)

| Carta | Formalidad | Ironía | Teatralidad | Bonus |
|---|---|---|---|---|
| Recipiente hermético vacío con olor a misterio (evidencia) | −1 | +2 | +1 | +2 |
| Doctrina del 'Quien se fue a Villa Perdidilla' (ley) | +2 | +4 | −1 | +1 |
| **Suma** | **1** | **6** | **0** | **3** |

La formalidad es 1 (−1 + 2, sin cortar) y la teatralidad 0 (+1 − 1); ningún parámetro necesita recorte.

| Término | Cuenta | Aporte |
|---|---|---|
| Afinidad en formalidad | 1.0 × (10 − \|8 − 1\|) = 1.0 × 3 | +3.00 |
| Afinidad en ironía | 1.0 × (10 − \|4 − 6\|) = 1.0 × 8 | +8.00 |
| Afinidad en teatralidad | 1.0 × (10 − \|3 − 0\|) = 1.0 × 7 | +7.00 |
| Evidencia | 1.5 × (2 + 3) | +7.50 |
| Gravedad | −1.2 × 5 | −6.00 |
| Absurdo vs. tolerancia | −0.9 × max(0, 5 − 4) | −0.90 |
| Penalización por historial | evidencia y ley ya usadas ante este juez: 2 tipos × 1 | −2.00 |
| **Puntaje final** | suma exacta de las líneas | **16.60** |

16.60 < umbral 20 → **PERDIDO**.
