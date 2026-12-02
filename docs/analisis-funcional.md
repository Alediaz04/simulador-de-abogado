# Documentación de Análisis — Simulador de Abogado

**Proyecto:** Iron Dev's — *Simulador de Abogado* (Diseño de Software)  
**Rol:** Analista (Leonardo Milow)  

---

## 1. User Flow de una Partida

El siguiente diagrama representa el recorrido completo del jugador a través de las 4 pantallas de la aplicación web, incluyendo los caminos alternativos de validación y la trazabilidad hacia las definiciones del cliente (Entrevista *Proyecto Bizarro* P1–P8 y códigos `RF-XX` del SRS).

```mermaid
flowchart TD
    A(["Inicio: Pantalla Principal<br/>[RF-01]"]) -->|Clic en 'Comenzar juicio'| B["Sistema asigna Caso aleatorio y Juez<br/>[RF-02, RF-04, RF-08, RF-09]"]
    B --> C["Reparte mano de 5 cartas sin repetición<br/>[RF-10, RF-14]"]
    C --> D["Pantalla 2: Expediente y Magistrado Asignado<br/>[RF-03]"]
    D -->|Clic en 'Continuar al alegato'| E["Pantalla 3: Construcción del Alegato<br/>[RF-05, RF-12, RF-13]"]

    E --> F{¿Acción del jugador?}
    F -->|Clic en 'Jugar carta' < 3 cartas| G["Carta envuelve AlegatoBase / Decorator<br/>Suma sus efectos sin cortar<br/>[RF-05, RF-13]"]
    G --> E
    F -->|Intenta jugar > 3 cartas| H["Bloqueo UI: Botones pasan a 'Máximo 3 cartas'<br/>[RF-05]"]
    H --> E
    F -->|Clic en 'Reiniciar selección'| I["Limpia cartas jugadas y vuelve tono a 0<br/>[RF-05]"]
    I --> E
    F -->|Clic en 'Presentar alegato' con < 2 cartas| J["Bloqueo UI: Botón confirmar deshabilitado<br/>[RF-05]"]
    J --> E

    F -->|Clic en 'Presentar alegato' con 2 o 3 cartas| K["MotorJuicio ejecuta EstrategiaVeredicto<br/>Aplica límite 0..10 una sola vez al final<br/>Consulta cuántas veces usó cada tipo de carta ante ese juez<br/>[RF-06, RF-13, RF-16, RF-17, RF-20, RF-21]"]
    K --> L{¿Firestore responde?}
    L -->|Sí| M["Guarda Partida en Firestore y emite 'veredictoListo'<br/>[RF-01, RF-20]"]
    L -->|No| N["Aviso y respaldo en HistorialMemoria<br/>Emite 'veredictoListo'"]
    M --> O["Pantalla 4: Acta de Sentencia Definitiva<br/>[RF-07, RF-19, RF-22]"]
    N --> O

    O --> P{¿Puntaje >= 20?}
    P -->|Sí| Q["Muestra veredicto GANADO + Desglose en frases<br/>(con 'Ver cálculo' y glosario)<br/>[RF-07, RF-19, RF-22]"]
    P -->|No| R["Muestra veredicto PERDIDO + Desglose en frases<br/>(con 'Ver cálculo' y glosario)<br/>[RF-07, RF-19, RF-22]"]

    Q --> S{¿Clic en 'Nueva partida'?}
    R --> S
    S -->|Sí| B
    S -->|No| T(["Fin de sesión"])
```

### Detalle paso a paso y trazabilidad hacia el cliente

| Paso | Pantalla / Módulo | Acción del Usuario / Sistema | Regla de Negocio / Camino Alterno | Origen en Cliente (Entrevista / SRS) |
| :--- | :--- | :--- | :--- | :--- |
| **1** | **Inicio** (`index.html`) | El jugador ingresa al portal con estética de tribunal y pulsa **"Comenzar juicio"**. | Login no obligatorio: genera un `uid` anónimo en Firestore (o muestra aviso y usa `HistorialMemoria` como respaldo si Firestore no responde) para recordar al jugador entre partidas. | **Entrevista P1 y P8** (`RF-01`) |
| **2** | **Motor** (`GeneradorCasos`, `PerfilJuez`, `repartirMano`) | El sistema arma un **Caso** combinando módulos ficticios, asigna un **Juez** y reparte **5 cartas** únicas al azar (`TAMANO_MANO = 5`). | Todos los parámetros validan rango estricto `0..10` (`RangeError` fuera de rango). La mano es aleatoria en cada partida. | **Entrevista P4, P5 y P6** (`RF-02, RF-04, RF-08, RF-09, RF-10, RF-14`) |
| **3** | **Expediente y Magistrado** | El jugador visualiza el caso y el perfil del juez mediante indicadores numéricos/barras (*Gravedad, Absurdo, Evidencia* y *Formalidad, Ironía, Teatralidad*), y pulsa **"Continuar al alegato"**. | Visualización rápida mediante barras e indicadores numéricos de `0 a 10` antes de armar la defensa. | **Entrevista P4 y P7** (`RF-03`) |
| **4** | **Construcción del Alegato** | El jugador selecciona cartas de su mano de 5 pulsando **"Jugar carta"**. Cada selección actualiza en vivo el panel **"Tono Actual del Alegato"** (visible también en pantalla móvil). | **Camino alterno (< 2 cartas):** El botón *"Presentar alegato y escuchar veredicto"* permanece bloqueado hasta elegir al menos 2 cartas (`MIN_CARTAS = 2`). Los efectos de las cartas se suman sin cortar y el límite `0..10` se aplica una sola vez al calcular: **el orden en que se juegan las cartas no importa**. | **Entrevista P5** (`RF-05, RF-12, RF-13`) |
| **4b** | **Construcción del Alegato** (Validación) | El jugador alcanza 3 cartas jugadas (`MAX_CARTAS = 3`) o decide rehacer su jugada. | **Camino alterno (> 3 cartas):** Las cartas restantes deshabilitan su botón con *"Máximo 3 cartas"*. **Reinicio:** *"Reiniciar selección"* devuelve el alegato a 0. | **Entrevista P5** (`RF-05`) |
| **5** | **Motor de Veredicto** (`MotorJuicio`, `EstrategiaParametrica`) | Con 2 o 3 cartas elegidas, pulsa **"Presentar alegato y escuchar veredicto"**. El motor recorta el alegato al rango `0..10`, calcula afinidades y consulta cuántas veces usó cada tipo de carta ante ese juez. | Repetir tipo de carta dentro de la *primera* partida ante un juez no penaliza; en partidas siguientes ante ese mismo juez se descuenta `-1` por cada tipo de carta ya usado previamente (`PENALIZACION_POR_REPETICION = 1`), hasta un máximo de `-3` (`TOPE_PENALIZACION_HISTORIAL = 3`). | **Entrevista P2 y P3** (`RF-06, RF-16, RF-17, RF-20, RF-21`) |
| **6** | **Acta de Sentencia Definitiva** | Compara el puntaje contra el umbral (`20`) y muestra **GANADO** o **PERDIDO** junto al **Desglose en frases**, el detalle plegable **"Ver cálculo"** y un **glosario** corto. | Persiste la partida en Firestore bajo el `uid` anónimo del jugador (o en memoria si hay fallo de red). | **Entrevista P1, P3 y P7** (`RF-07, RF-19, RF-22`) |
| **7** | **Cierre / Reinicio** | El jugador pulsa **"Nueva partida"** para iniciar otro juicio conservando el historial acumulado frente a los jueces. | Reinicia el flujo en el Paso 2 manteniendo la memoria del juez en la sesión/base de datos. | **Entrevista P1 y P5** (`RF-01, RF-20`) |

---

## 2. Journey Map del Jugador

| Etapa | Acciones del Jugador | Pensamientos / Emociones | Puntos de Dolor (Pain Points) | Oportunidades de Mejora | Origen en Cliente |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1. Descubrir** | Abre la web, observa la estética temática de tribunal (*"Excelentísima Corte de Causas Inexplicables"*) y pulsa *"Comenzar juicio"*. | **Curiosidad y humor:** Conecta con el tono solemne y absurdo solicitado sin necesidad de registrarse. | No hay reglas explicadas en pantalla antes de iniciar el primer juicio. | Incluir un botón discreto de *"Reglas del tribunal"* en la portada. | **Entrevista P1 y P8** |
| **2. Analizar Caso y Juez** | Lee el expediente absurdo y evalúa las barras de `0 a 10` del caso y del magistrado asignado. | **Concentración / Estrategia:** Deduce qué perfil de discurso (formal, irónico o teatral) conviene armar. | Al cambiar a la mesa de cartas, puede olvidar los valores exactos del caso o del juez. | Mostrar un resumen compacto del expediente y del juez en la cabecera de la pantalla de cartas (implementado en la UI). | **Entrevista P4, P6 y P7** |
| **3. Armar el Alegato (Jugar)** | Revisa su mano aleatoria de 5 cartas, elige 2 o 3 y observa cómo cambia el *Tono Actual del Alegato*. | **Entusiasmo / Tensión:** Combina cartas buscando coincidir con las preferencias del juez sin exceder el límite de 3 cartas. | En pantallas chicas (celular) se perdía de vista el *Tono Actual* al bajar por las cartas; además no se ve qué tipos ya se usaron ante ese juez. | Mantener visible el *Tono Actual* en celular (implementado en la UI) y mostrar etiquetas con los tipos registrados ante el juez. | **Entrevista P2, P4 y P5** |
| **4. Esperar y Recibir Veredicto** | Confirma el alegato y recibe el *Acta de Sentencia Definitiva* (**GANADO** o **PERDIDO** según el umbral de 20 pts). | **Expectativa / Sorpresa:** Satisfacción al superar el umbral o sorpresa si recibe descuento por historial. | Recibir descuento por repetir tipo de carta ante el mismo juez (`-1` por tipo repetido, hasta `-3`) puede sorprender si no recordaba jugadas previas. | Resaltar la alerta de penalización por historial en color naranja dentro del acta (implementado en la UI). | **Entrevista P2 y P3** |
| **5. Leer Desglose y Rejugar** | Lee las frases explicativas del veredicto, despliega *"Ver cálculo"* o consulta el glosario y pulsa *"Nueva partida"*. | **Comprensión y rejugabilidad:** Entiende exactamente por qué ganó o perdió y vuelve a jugar. | En la primera prueba del prototipo, el jugador sabía si había ganado o perdido, pero **no entendía de dónde salían los puntos** con fórmulas crudas. | Redactar el **desglose en frases** claras, sumar un **glosario** corto y ocultar las fórmulas bajo el detalle plegable **"Ver cálculo"** (implementado en la UI). | **Entrevista P1, P5 y P7** |

---

## 3. Modelo de Entidades / Diagrama ER

El modelo de datos representa las entidades gestionadas por `/src/engine` y persistidas por `/src/data` (`HistorialFirestore` / `HistorialMemoria`):

```mermaid
erDiagram
    CASO {
        string id PK
        string titulo
        string acusado
        string cargo
        string contexto
        int gravedad "0..10"
        int absurdo "0..10"
        int evidencia_disponible "0..10"
    }

    JUEZ {
        string id PK
        string nombre
        string descripcion
        int formalidad "0..10"
        int tolerancia_ironia "0..10"
        int teatralidad "0..10"
    }

    CARTA {
        string id PK
        string tipo "evidencia | ley | testigo"
        string nombre
        string descripcion
        int formalidad "-3..+5 (convención diseño)"
        int ironia "-3..+5 (convención diseño)"
        int teatralidad "-3..+5 (convención diseño)"
        int bonusEvidencia "0..3 (convención diseño)"
    }

    PARTIDA {
        string id PK
        string uid "Identificador anónimo"
        datetime fecha
        string casoId FK
        string juezId FK
        json cartasJugadas "Lista de 2 a 3 cartas"
        string resultado "GANADO | PERDIDO"
        float puntaje
        json desglose "Frases y cálculo detallado"
    }

    HISTORIAL_JUEZ {
        string id PK
        string uid "Identificador anónimo"
        string juezId FK
        string partidaId FK
        map usosPreviosPorTipo "evidencia, ley, testigo"
    }

    CASO ||--o{ PARTIDA : "se_juega_en"
    JUEZ ||--o{ PARTIDA : "preside"
    PARTIDA }|--|{ CARTA : "incluye (2 a 3)"
    JUEZ ||--o{ HISTORIAL_JUEZ : "registra_antecedentes"
    PARTIDA ||--|| HISTORIAL_JUEZ : "genera_registro"
```

### Notas de arquitectura y reglas de integridad del modelo
* **Catálogos vs. Persistencia:** `CASO`, `JUEZ` y `CARTA` son catálogos (archivos JSON en `/data-seed` o datos generados en memoria). En **Firestore** solo existe la colección `partidas`. `HISTORIAL_JUEZ` es una entidad lógica que surge de filtrar las partidas por `uid` y `juezId` para contar los usos previos por tipo de carta (`evidencia`, `ley`, `testigo`).
* **Identificador anónimo (`uid`):** No existe una tabla/colección separada de jugadores; `uid` es un atributo identificador anónimo persistido en el navegador y en cada documento de `partidas` (definición P1 del cliente).
* **Convención de diseño en `CARTA`:** Los rangos `-3..+5` (en formalidad, ironía y teatralidad) y `0..3` (en `bonusEvidencia`) corresponden a una convención de diseño del equipo para el catálogo de cartas; el motor no impone ese límite por carta, sino que acota el resultado acumulado del alegato al rango `[0, 10]` al calcular el veredicto (definición P4).
* **Cardinalidad de jugada:** Una `PARTIDA` evalúa exactamente **1** `CASO` frente a **1** `JUEZ`, y debe contener entre **2 y 3** instancias de `CARTA` (definición P5).

---

## 4. Manual de Usuario

### ¿De qué trata Simulador de Abogado?
**Simulador de Abogado** es un juego web de estrategia y humor ambientado en la *Excelentísima Corte de Causas Inexplicables*. Tu objetivo es defender a acusados de cargos disparatados combinando cartas de argumento para convencer al juez de turno y alcanzar al menos **20 puntos** en el veredicto final.

### Guía paso a paso para jugar

1. **Iniciar audiencia:** En la pantalla inicial, hacé clic en **"Comenzar juicio"** (no necesitás crear cuenta; el sistema guarda tu progreso automáticamente de forma anónima).
2. **Estudiar el expediente y al juez:** Antes de ver tus cartas, analizá las barras de `0 a 10` en ambos paneles:
   * **Expediente (Caso):**
     * *Gravedad (0–10):* Qué tan serio es el cargo. Resta puntos directamente al resultado final.
     * *Absurdo (0–10):* Qué tan delirante es la situación. Si supera la tolerancia del juez, genera una penalización.
     * *Evidencia disponible (0–10):* Base probatoria a tu favor que suma puntos iniciales.
   * **Magistrado (Juez):**
     * *Formalidad (0–10):* Preferencia por argumentos solemnes y jurídicos.
     * *Tolerancia a la ironía (0–10):* Cuánto sarcasmo acepta y cuánto absurdo tolera sin penalizarte.
     * *Teatralidad (0–10):* Gusto por el drama y las escenas exageradas en la sala.
3. **Construir el alegato:** Recibirás una mano aleatoria de **5 cartas** clasificadas en tres tipos: **Evidencia**, **Ley** o **Testigo**.
   * Elegí **2 o 3 cartas** pulsando **"Jugar carta"**.
   * Observá el panel **"Tono Actual del Alegato"** (siempre visible también en celular): los efectos de las cartas se suman sin recortarse entre sí y el límite de `0 a 10` se aplica una sola vez al final al calcular el veredicto. Por lo tanto, **el orden en que jugás las cartas no afecta el resultado**.
   * Si querés cambiar tu estrategia antes de confirmar, pulsá **"Reiniciar selección"**.
   * Cuando tengas 2 o 3 cartas elegidas, pulsá **"Presentar alegato y escuchar veredicto"**.
4. **Interpretar el Acta de Sentencia Definitiva:** El sistema informa si el juicio fue **GANADO** ($\ge 20$ pts) o **PERDIDO** ($< 20$ pts) mediante un **desglose en frases** claras, acompañado por un **glosario** corto y un botón desplegable **"Ver cálculo"** para inspeccionar las fórmulas:
   * **Rol del juez y afinidades:** Cada juez tiene preferencias; cuanto más se parece tu alegato a ellas en *Formalidad*, *Ironía* y *Teatralidad*, más puntos sumás (hasta 10 puntos por cada dimensión).
   * **Aviso de recorte de parámetros:** Si al sumar las cartas algún parámetro del alegato se pasa de `10` o baja de `0`, el sistema lo recorta y el desglose lo avisa explícitamente (por ejemplo, `formalidad -3 → 0` o `teatralidad 12 → 10`).
   * **Evidencia (disponible + bonus):** Suma la evidencia inicial del caso más el bonus de tus cartas, multiplicado por su peso ($1.5$).
   * **Gravedad del caso:** Resta puntos según la severidad del expediente (peso $-1.2$).
   * **Absurdo vs. tolerancia del juez:** Si el absurdo del caso supera la tolerancia a la ironía del juez, la diferencia resta puntos (peso $-0.9$); si el juez lo tolera, el impacto es `0.00`.
   * **Penalización por historial:** Los jueces tienen memoria. Si en partidas anteriores ya usaste ante ese mismo juez alguno de los tipos de carta de tu mano (`evidencia`, `ley` o `testigo`), restás **1 punto por cada tipo repetido**, hasta un **máximo de 3 puntos** (`-3.00`).

---

## 5. Casos de Ejemplo Resueltos Paso a Paso

A continuación se analizan las partidas obtenidas directamente de la simulación oficial (`npm run demo`) ante el magistrado **Su Señoría Don Rigoberto Formalín** (`formalidad = 8`, `tolerancia_ironia = 4`, `teatralidad = 3`):

### Caso 1: Partida 1 (Sin repetición en historial $\rightarrow$ GANADO)

* **Expediente:** *El Pueblo vs. Un mimo jubilado con hipo crónico* (`gravedad = 5`, `absurdo = 5`, `evidencia_disponible = 2`)
* **Cartas jugadas (3):**
  1. *"Ticket de estacionamiento en Valdocia"* (`evidencia`) $\rightarrow$ acumulado: `formalidad = 1`, `ironia = 3`, `teatralidad = 2`, `bonusEvidencia = 3`
  2. *"Ley de Gravedad Opcional de 1842"* (`ley`) $\rightarrow$ acumulado: `formalidad = 5`, `ironia = 4`, `teatralidad = 3`, `bonusEvidencia = 3`
  3. *"Vecina con Binoculares Infrarrojos"* (`testigo`) $\rightarrow$ alegato final (`0..10`): `formalidad = 7`, `ironia = 5`, `teatralidad = 6`, `bonusEvidencia = 5`

**Desglose exacto (`pA = 1`, `pE = 1.5`, `pG = 1.2`, `pAb = 0.9`):**
1. **Afinidad en Formalidad:** $1 \times (10 - |8 - 7|) = \mathbf{+9.00}$
2. **Afinidad en Ironía:** $1 \times (10 - |4 - 5|) = \mathbf{+9.00}$
3. **Afinidad en Teatralidad:** $1 \times (10 - |3 - 6|) = \mathbf{+7.00}$
4. **Evidencia (disponible + bonus):** $1.5 \times (2 + 5) = 1.5 \times 7 = \mathbf{+10.50}$
5. **Gravedad del caso:** $-1.2 \times 5 = \mathbf{-6.00}$
6. **Absurdo del caso vs. tolerancia del juez:** $-0.9 \times \max(0, 5 - 4) = \mathbf{-0.90}$
7. **Penalización por historial:** $\mathbf{0.00}$ (primera audiencia ante este juez)

$$\text{Puntaje Final} = 9.00 + 9.00 + 7.00 + 10.50 - 6.00 - 0.90 = \mathbf{28.60 \text{ puntos}} \ge 20 \implies \mathbf{GANADO}$$

---

### Caso 2: Partida 2 (Mismo juez, repite 2 tipos de carta en historial $\rightarrow$ PERDIDO)

* **Expediente:** *El Pueblo vs. Un mimo jubilado con hipo crónico* (`gravedad = 5`, `absurdo = 5`, `evidencia_disponible = 2`)
* **Cartas jugadas (2):**
  1. *"Recipiente hermético vacío con olor a misterio"* (`evidencia`) $\rightarrow$ acumulado: `formalidad = 0`, `ironia = 2`, `teatralidad = 1`, `bonusEvidencia = 2`
  2. *"Doctrina del 'Quien se fue a Villa Perdidilla'"* (`ley`) $\rightarrow$ alegato final (`0..10`): `formalidad = 1`, `ironia = 6`, `teatralidad = 0`, `bonusEvidencia = 3`

**Desglose exacto:**
1. **Afinidad en Formalidad:** $1 \times (10 - |8 - 1|) = \mathbf{+3.00}$
2. **Afinidad en Ironía:** $1 \times (10 - |4 - 6|) = \mathbf{+8.00}$
3. **Afinidad en Teatralidad:** $1 \times (10 - |3 - 0|) = \mathbf{+7.00}$
4. **Evidencia (disponible + bonus):** $1.5 \times (2 + 3) = 1.5 \times 5 = \mathbf{+7.50}$
5. **Gravedad del caso:** $-1.2 \times 5 = \mathbf{-6.00}$
6. **Absurdo del caso vs. tolerancia del juez:** $-0.9 \times \max(0, 5 - 4) = \mathbf{-0.90}$
7. **Penalización por historial:** $\mathbf{-2.00}$ (repitió `Evidencia` por 2.ª vez ante este juez: $-1$, y `Ley` por 2.ª vez ante este juez: $-1$)

$$\text{Puntaje Final} = 3.00 + 8.00 + 7.00 + 7.50 - 6.00 - 0.90 - 2.00 = \mathbf{16.60 \text{ puntos}} < 20 \implies \mathbf{PERDIDO}$$

---

### Caso 3: Partida 3 (Con recorte de parámetro `formalidad -3 → 0` y penalización $\rightarrow$ PERDIDO)

* **Expediente:** *El Pueblo vs. Un coleccionista de pelusas umbilicales del siglo XIX* (`gravedad = 6`, `absurdo = 7`, `evidencia_disponible = 4`)
* **Cartas jugadas (2):**
  1. *"Recipiente hermético vacío con olor a misterio"* (`evidencia`)
  2. *"Loro Bilingüe con Amnesia Selectiva"* (`testigo`)
  * Alegato final (`0..10`): `formalidad = 0` *(recortado de `-3 → 0`)*, `ironia = 4`, `teatralidad = 5`, `bonusEvidencia = 2`

**Desglose exacto:**
1. **Afinidad en Formalidad:** $1 \times (10 - |8 - 0|) = \mathbf{+2.00}$ *(aviso de recorte: `formalidad -3 → 0`)*
2. **Afinidad en Ironía:** $1 \times (10 - |4 - 4|) = \mathbf{+10.00}$
3. **Afinidad en Teatralidad:** $1 \times (10 - |3 - 5|) = \mathbf{+8.00}$
4. **Evidencia (disponible + bonus):** $1.5 \times (4 + 2) = 1.5 \times 6 = \mathbf{+9.00}$
5. **Gravedad del caso:** $-1.2 \times 6 = \mathbf{-7.20}$
6. **Absurdo del caso vs. tolerancia del juez:** $-0.9 \times \max(0, 7 - 4) = \mathbf{-2.70}$
7. **Penalización por historial:** $\mathbf{-2.00}$ (repitió `Evidencia` por 3.ª vez: $-1$, y `Testigo` por 2.ª vez: $-1$)

$$\text{Puntaje Final} = 2.00 + 10.00 + 8.00 + 9.00 - 7.20 - 2.70 - 2.00 = \mathbf{17.10 \text{ puntos}} < 20 \implies \mathbf{PERDIDO}$$
