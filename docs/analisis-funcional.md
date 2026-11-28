# Documentación de Análisis — Simulador de Abogado

**Proyecto:** Iron Dev's — *Simulador de Abogado* (Diseño de Software)  
**Rol:** Analista (Leonardo Milow)  

---

## 1. User Flow de una Partida 

El siguiente diagrama representa el recorrido completo del jugador a través de las 4 pantallas de la aplicación web, incluyendo los caminos alternativos de validación y la trazabilidad hacia las definiciones del cliente (Entrevista *Proyecto Bizarro* P1–P8 y códigos `RF-XX` del SRS).

```mermaid
flowchart TD
    A([Inicio: Pantalla Principal]) -->|Clic en 'Comenzar juicio'| B[Sistema asigna Caso aleatorio y Juez]
    B --> C[Sistema reparte mano de 5 cartas sin repetición]
    C --> D[Pantalla 2: Expediente y Magistrado Asignado]
    D -->|Clic en 'Continuar al alegato'| E[Pantalla 3: Construcción del Alegato]
    
    E --> F{¿Acción del jugador?}
    F -->|Clic en 'Jugar carta' < 3 cartas| G[Carta envuelve AlegatoBase / Decorator<br/>Aplica clamp 0..10 paso a paso según orden]
    G --> E
    F -->|Intenta jugar > 3 cartas| H[Bloqueo UI: Botones pasan a 'Máximo 3 cartas']
    H --> E
    F -->|Clic en 'Reiniciar selección'| I[Limpia cartas jugadas y vuelve tono a 0]
    I --> E
    F -->|Clic en 'Presentar alegato' con < 2 cartas| J[Bloqueo UI: Botón confirmar deshabilitado]
    J --> E
    
    F -->|Clic en 'Presentar alegato' con 2 o 3 cartas| K[MotorJuicio ejecuta EstrategiaVeredicto<br/>Consulta Historial por uid y juezId]
    K --> L[Guarda Partida en Firestore / Memoria<br/>Emite evento 'veredictoListo']
    L --> M[Pantalla 4: Acta de Sentencia Definitiva]
    
    M --> N{¿Puntaje >= 20?}
    N -->|Sí| O[Muestra veredicto GANADO + Desglose línea por línea]
    N -->|No| P[Muestra veredicto PERDIDO + Desglose línea por línea]
    
    O --> Q{¿Clic en 'Nueva partida'?}
    P --> Q
    Q -->|Sí| B
    Q -->|No| R([Fin de sesión])
```

### Detalle paso a paso y trazabilidad hacia el cliente

| Paso | Pantalla / Módulo | Acción del Usuario / Sistema | Regla de Negocio / Camino Alterno | Origen en Cliente (Entrevista / SRS) |
| :--- | :--- | :--- | :--- | :--- |
| **1** | **Inicio** (`index.html`) | El jugador ingresa al portal con estética de tribunal y pulsa **"Comenzar juicio"**. | Login no obligatorio: genera un `uid` anónimo en Firestore (o usa `HistorialMemoria` como respaldo) para recordar al jugador entre partidas. | **Entrevista P1 y P8** (`RF-01`) |
| **2** | **Motor** (`GeneradorCasos`, `PerfilJuez`, `repartirMano`) | El sistema arma un **Caso** combinando módulos ficticios, asigna un **Juez** y reparte **5 cartas** únicas al azar (`TAMANO_MANO = 5`). | Todos los parámetros validan rango estricto `0..10` (`RangeError` fuera de rango). La mano es aleatoria en cada partida. | **Entrevista P4, P5 y P6** (`RF-02, RF-04, RF-08, RF-09, RF-10, RF-14`) |
| **3** | **Expediente y Magistrado** | El jugador visualiza el caso y el perfil del juez mediante indicadores numéricos/barras (*Gravedad, Absurdo, Evidencia* y *Formalidad, Ironía, Teatralidad*), y pulsa **"Continuar al alegato"**. | Visualización rápida mediante barras e indicadores numéricos de `0 a 10` antes de armar la defensa. | **Entrevista P4 y P7** (`RF-03`) |
| **4** | **Construcción del Alegato** | El jugador selecciona cartas de su mano de 5 pulsando **"Jugar carta"**. Cada selección actualiza en vivo el panel **"Tono Actual del Alegato"**. | **Camino alterno (< 2 cartas):** El botón *"Presentar alegato y escuchar veredicto"* permanece bloqueado hasta elegir al menos 2 cartas (`MIN_CARTAS = 2`). El clamp `0..10` se aplica tras cada carta (el orden de jugada influye si se toca 0 o 10). | **Entrevista P5** (`RF-05, RF-12`) |
| **4b** | **Construcción del Alegato** (Validación) | El jugador alcanza 3 cartas jugadas (`MAX_CARTAS = 3`) o decide rehacer su jugada. | **Camino alterno (> 3 cartas):** Las cartas restantes deshabilitan su botón con *"Máximo 3 cartas"*. **Reinicio:** *"Reiniciar selección"* devuelve el alegato a 0. | **Entrevista P5** (`RF-05`) |
| **5** | **Motor de Veredicto** (`MotorJuicio`, `EstrategiaParametrica`) | Con 2 o 3 cartas elegidas, pulsa **"Presentar alegato y escuchar veredicto"**. El motor calcula la suma ponderada, aplica pesos y consulta el historial previo con ese juez. | Repetir tipo de carta dentro de la *primera* partida ante un juez no penaliza; solo se aplica descuento fijo (`penalizacionHistorial = -5.00`) si existen partidas previas ante ese juez con el mismo tipo de carta. | **Entrevista P2 y P3** (`RF-06, RF-16, RF-17, RF-20, RF-21`) |
| **6** | **Acta de Sentencia Definitiva** | Compara el puntaje contra el umbral (`20`) y muestra **GANADO** o **PERDIDO** junto al **Desglose Oficial del Fallo** en texto corto línea por línea. | Persiste la partida en la base de datos bajo el `uid` anónimo del jugador. | **Entrevista P1, P3 y P7** (`RF-07, RF-19, RF-22`) |
| **7** | **Cierre / Reinicio** | El jugador pulsa **"Nueva partida"** para iniciar otro juicio conservando el historial acumulado frente a los jueces. | Reinicia el flujo en el Paso 2 manteniendo la memoria del juez en la sesión/base de datos. | **Entrevista P1 y P5** (`RF-01, RF-20`) |

---
## 2. Journey Map del Jugador 

| Etapa | Acciones del Jugador | Pensamientos / Emociones | Puntos de Dolor (Pain Points) | Oportunidades de Mejora | Origen en Cliente |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1. Descubrir** | Abre la web, observa la estética temática de tribunal (*"Excelentísima Corte de Causas Inexplicables"*) y pulsa *"Comenzar juicio"*. | **Curiosidad y humor:** Conecta con el tono solemne y absurdo solicitado sin necesidad de registrarse. | No hay reglas explicadas en pantalla antes de iniciar el primer juicio. | Incluir un botón discreto de *"Reglas del tribunal"* en la portada. | **Entrevista P1 y P8** |
| **2. Analizar Caso y Juez** | Lee el expediente absurdo y evalúa las barras de `0 a 10` del caso y del magistrado asignado. | **Concentración / Estrategia:** Deduce qué perfil de discurso (formal, irónico o teatral) conviene armar. | Al cambiar a la mesa de cartas, puede olvidar los valores exactos del caso o del juez. | Mostrar un resumen compacto del expediente y del juez en la cabecera de la pantalla de cartas (implementado en la UI). | **Entrevista P4, P6 y P7** |
| **3. Armar el Alegato (Jugar)** | Revisa su mano aleatoria de 5 cartas, elige 2 o 3 y observa cómo cambia el *Tono Actual del Alegato*. | **Entusiasmo / Tensión:** Ajusta las dimensiones entre `0` y `10` buscando coincidir con el juez sin exceder el límite de 3 cartas. | No ver en pantalla si ya usó un determinado tipo de carta frente a ese mismo juez en partidas previas. | Indicar con una etiqueta en el perfil del juez qué tipos de carta ya tiene registrados en su memoria. | **Entrevista P2, P4 y P5** |
| **4. Esperar y Recibir Veredicto** | Confirma el alegato y recibe el *Acta de Sentencia Definitiva* (**GANADO** o **PERDIDO** según el umbral de 20 pts). | **Expectativa / Sorpresa:** Satisfacción al superar el umbral o sorpresa si pierde por penalización de historial. | Perder por repetir tipo de carta ante el mismo juez (`-5.00`) puede resultar inesperado si no recordaba su partida anterior. | Resaltar la alerta de penalización por historial en color naranja dentro del acta (implementado en la UI). | **Entrevista P2 y P3** |
| **5. Leer Desglose y Rejugar** | Lee cada línea corta del desglose (afinidades, evidencia, gravedad, absurdo, historial) y pulsa *"Nueva partida"*. | **Comprensión y rejugabilidad:** Entiende el motivo exacto del fallo y vuelve a jugar aprovechando el reparto aleatorio. | Las expresiones matemáticas pueden verse algo técnicas para quien juega por primera vez. | Complementar cada línea con un comentario breve del secretario del juzgado. | **Entrevista P1, P5 y P7** |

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
        int formalidad "-3..+5"
        int ironia "-3..+5"
        int teatralidad "-3..+5"
        int bonusEvidencia "0..3"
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
        json desglose "Detalle en texto corto"
    }

    HISTORIAL_JUEZ {
        string id PK
        string uid FK
        string juezId FK
        string partidaId FK
        array tiposCartasUsados "evidencia, ley, testigo"
    }

    CASO ||--o{ PARTIDA : "se_juega_en"
    JUEZ ||--o{ PARTIDA : "preside"
    PARTIDA }|--|{ CARTA : "incluye (2 a 3)"
    JUEZ ||--o{ HISTORIAL_JUEZ : "registra_antecedentes"
    PARTIDA ||--|| HISTORIAL_JUEZ : "genera_registro"
```

### Reglas de integridad del modelo
* **Cardinalidad de jugada:** Una `PARTIDA` evalúa exactamente **1** `CASO` frente a **1** `JUEZ`, y debe contener entre **2 y 3** instancias de `CARTA` (definición P5 del cliente).
* **Memoria anónima del juez (`uid`):** Tanto `PARTIDA` como `HISTORIAL_JUEZ` almacenan el `uid` anónimo persistido en el navegador y Firestore (definición P1), permitiendo que cada juez recuerde las jugadas previas del usuario sin exigir registro.
* **Qué se guarda realmente en Firestore:** una única colección, `partidas`. Cada documento incluye el `uid` anónimo, la fecha, el juez, el caso (embebido, porque los casos se generan al momento y no existen como tabla), las cartas jugadas y el veredicto con su desglose.
* **`HISTORIAL_JUEZ` es una entidad lógica:** no es una colección aparte. Se obtiene filtrando las `partidas` por `uid` y `juezId`, y de ahí se calcula si el jugador repitió un tipo de carta ante ese juez.
* **Jueces y cartas** viven en archivos JSON (`/data-seed`) y no en la base de datos; el `CASO` se compone con los módulos de `modulos-casos.json`.
* **Dominio de atributos:** Los indicadores de `CASO`, `JUEZ` y el estado acumulado del `Alegato` están acotados al rango fijo `[0, 10]` (definición P4).

---
## 4. Manual de Usuario 

### ¿De qué trata Simulador de Abogado?
**Simulador de Abogado** es un juego web de estrategia y humor ambientado en la *Excelentísima Corte de Causas Inexplicables*. Tu objetivo es defender a acusados de cargos disparatados combinando cartas de argumento para convencer al juez de turno y alcanzar al menos **20 puntos** en el veredicto final (umbral vigente, que el equipo puede ajustar en la configuración).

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
   * Observá el panel superior **"Tono Actual del Alegato"**: cada carta suma o resta *Formalidad*, *Ironía*, *Teatralidad* (siempre acotados entre 0 y 10 después de cada carta, por lo que **el orden en que las jugás importa**) y *Bonus de Evidencia*.
   * Si querés cambiar tu estrategia antes de confirmar, pulsá **"Reiniciar selección"**.
   * Cuando tengas 2 o 3 cartas elegidas, pulsá **"Presentar alegato y escuchar veredicto"**.
4. **Interpretar el Acta de Sentencia Definitiva:** El sistema informa si el juicio fue **GANADO** ($\ge 20$ pts) o **PERDIDO** ($< 20$ pts) junto al desglose matemático:
   * **Afinidades (Formalidad, Ironía y Teatralidad):** Premian qué tan cerca quedó el tono de tu alegato respecto a las preferencias del juez (hasta 10 puntos por cada dimensión).
   * **Evidencia (disponible + bonus):** Suma la evidencia inicial del caso más el bonus de tus cartas, multiplicado por su peso ($1.5$).
   * **Gravedad del caso:** Resta puntos según la severidad del expediente (peso $-1.2$).
   * **Absurdo vs. tolerancia del juez:** Si el absurdo del caso supera la tolerancia a la ironía del juez, la diferencia resta puntos (peso $-0.9$); si el juez lo tolera, el impacto es `0.00`.
   * **Penalización por historial:** Los jueces tienen memoria. Si ya habías enfrentado a ese mismo juez en partidas anteriores y repetiste un mismo tipo de carta, se descuenta una penalización fija de **-5.00 puntos**.

---

## 5. Caso de Ejemplo Resuelto Paso a Paso 

A continuación se analiza la **Partida 1** obtenida directamente de la simulación oficial (`npm run demo`):

### Datos de entrada de la audiencia
* **Juez asignado:** *Su Señoría Don Rigoberto Formalín*  
  * `formalidad = 8`, `tolerancia_ironia = 4`, `teatralidad = 3`
* **Caso asignado:** *El Pueblo vs. Un mimo jubilado con hipo crónico*  
  * `gravedad = 5`, `absurdo = 5`, `evidencia_disponible = 2`
* **Historial previo con este juez:** Ninguno (primera audiencia ante Don Rigoberto).

### Paso 1: Construcción del alegato (Patrón Decorator con clamp 0..10)
Partiendo de `AlegatoBase` (`formalidad: 0, ironia: 0, teatralidad: 0, bonusEvidencia: 0`), el jugador juega 3 cartas en orden:
1. **Carta #1:** *"Ticket de estacionamiento en Narnia"* (tipo: `evidencia`)  
   $\rightarrow$ Estado acumulado: `formalidad = 1`, `ironia = 3`, `teatralidad = 2`, `bonusEvidencia = 3`.
2. **Carta #2:** *"Ley de Gravedad Opcional de 1842"* (tipo: `ley`)  
   $\rightarrow$ Estado acumulado: `formalidad = 5`, `ironia = 4`, `teatralidad = 3`, `bonusEvidencia = 3`.
3. **Carta #3:** *"Vecina con Binoculares Infrarrojos"* (tipo: `testigo`)  
   $\rightarrow$ Estado final del alegato: `formalidad = 7`, `ironia = 5`, `teatralidad = 6`, `bonusEvidencia = 5`.

### Paso 2: Cálculo línea por línea del desglose
Con los pesos vigentes en `/src/config/pesos.js` ($pA = 1$, $pE = 1.5$, $pG = 1.2$, $pAb = 0.9$):

1. **Afinidad en Formalidad:**  
   $$1 \times (10 - \vert{}8 - 7\vert{}) = 1 \times (10 - 1) = \mathbf{+9.00}$$
2. **Afinidad en Ironía:**  
   $$1 \times (10 - \vert{}4 - 5\vert{}) = 1 \times (10 - 1) = \mathbf{+9.00}$$
3. **Afinidad en Teatralidad:**  
   $$1 \times (10 - \vert{}3 - 6\vert{}) = 1 \times (10 - 3) = \mathbf{+7.00}$$
4. **Evidencia (disponible + bonus):**  
   $$1.5 \times (2 + 5) = 1.5 \times 7 = \mathbf{+10.50}$$
5. **Gravedad del caso:**  
   $$-1.2 \times 5 = \mathbf{-6.00}$$
6. **Absurdo del caso vs. tolerancia del juez:**  
   $$-0.9 \times \max(0, 5 - 4) = -0.9 \times 1 = \mathbf{-0.90}$$
7. **Penalización por historial:**  
   $$\mathbf{0.00} \text{ (sin antecedentes previos ante este juez)}$$

### Paso 3: Veredicto final
$$\text{Puntaje Final} = 9.00 + 9.00 + 7.00 + 10.50 - 6.00 - 0.90 = \mathbf{28.60 \text{ puntos}}$$

Como **28.60 $\ge$ 20** (umbral requerido), el resultado es **GANADO** (*"Su Señoría Don Rigoberto Formalín declara inocente al acusado y archiva el expediente con honores"*).
