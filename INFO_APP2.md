# Análisis Exhaustivo de la Aplicación (INFO_APP2)

## 0. Tabla de hallazgos (para backlog)
| ID | Título | Severidad | Área | Impacto | Probabilidad | Esfuerzo | Evidencia | Fix sugerido |
|----|--------|-----------|------|---------|--------------|----------|-----------|--------------|
| SYNC-01 | Sincronización mount-only | P0 | API/DB | Alta | Alta | M | `useFitnessData.ts:L112` | Implementar polling o suscripción en tiempo real. |
| SYNC-02 | Ops sin transacción | P0 | DB | Alta | Media | M | `useFitnessData.ts:L185` | Envolver escrituras en transacciones Dexie/Wait for Supabase. |
| DATA-01 | Campos omitidos en Supabase | P1 | API | Media | Alta | S | `useFitnessData.ts:L34` | Completar el mapeo en `mapToSupabase`. |
| UX-01 | Lógica de fases hardcodeada | P2 | UX | Media | Alta | S | `DashboardHoy.tsx:L37` | Implementar selector de fase o lógica basada en progreso. |
| UX-02 | Texto estático en trends | P2 | UX | Baja | Alta | S | `HistorialFitness.tsx:L136` | Calcular el % dinámicamente desde el historial. |
| LOG-01 | Errores silenciados | P1 | Observabilidad | Alta | Media | M | `useFitnessData.ts:L131` | Implementar logger centralizado con niveles. |

## 1. Resumen Ejecutivo
- **Estado general de la app:** La aplicación es un MVP visualmente pulido pero técnicamente frágil. La persistencia es inconsistente ante fallos de red y la sincronización entre dispositivos es prácticamente inexistente (solo al cargar).
- **Riesgo general:** **ALTO**. Existe un riesgo real de pérdida o desincronización de datos si el usuario interactúa con la app en condiciones de red inestable o múltiples dispositivos.
- **Top 5 problemas (P0/P1):**
    1. **SYNC-01:** Sincronización unidireccional y solo al montar el componente (P0).
    2. **SYNC-02:** Falta de atomicidad en operaciones Dexie/Supabase (P0).
    3. **SEC-01:** (Identificado en análisis previo) Exposición de API Keys (P0) - *Mitigado con .env*.
    4. **LOG-01:** Silenciamiento de errores críticos en hooks de datos (P1).
    5. **DATA-01:** Inconsistencia en el esquema de datos entre local y nube (P1).

## 2. Contexto técnico observado
- **Mapa de arquitectura:**
    - **Frontend:** React 19 + Vite + Framer Motion.
    - **Persistence Layer (Local):** Dexie (IndexedDB) actuando como fuente de verdad inmediata (Optimistic UI).
    - **Persistence Layer (Cloud):** Supabase (PostgreSQL) para respaldo y sincronización entre dispositivos.
    - **AI Engine:** Gemini 1.5 Flash (primario) + Mistral (fallback) para NLP y visión.
- **Flujos críticos analizados:**
    1. **Registro Diario:** Registro de peso, agua y actividad mediante UI manual.
    2. **Chat Inteligente:** Registro vía lenguaje natural.
    3. **Análisis de Tendencias:** IA analizando el historial cargado en memoria.
- **Suposiciones/Hipótesis:**
    - **Hipótesis (Alta confianza):** El usuario experimentará pérdida de datos si la pestaña se cierra justo después de un registro local pero antes de que Supabase confirme.
    - **Hipótesis (Media confianza):** El rendimiento de la Analítica Avanzada degradará con >100 entries debido al procesamiento en el hilo principal y falta de paginación.

## 3. Problemas Detectados (detalle)

### 3.1 Inconsistencias de Datos
**ID: SYNC-01 (Severidad: P0)**
- **Área:** API/DB
- **Dónde ocurre:** `src/hooks/useFitnessData.ts:L112-136`
- **Evidencia:** `useEffect(() => { syncFromCloud(); }, [])` -> `[]` indica ejecución única.
- **Causa probable:** Enfoque simplista en la sincronización inicial.
- **Propuesta de fix:** Implementar Supabase Realtime para escuchar cambios y actualizar Dexie sin recargar.

### 3.5 UI / UX
**ID: UX-01 (Severidad: P2)**
- **Área:** UX/Lógica
- **Dónde ocurre:** `src/components/DashboardHoy.tsx:L37`
- **Evidencia:** `const todayRoutine = phases[0].routine.find(...)` -> `phases[0]` está hardcodeado.
- **Esperado vs actual:** Se espera que la rutina cambie según la fase activa del usuario. Actualmente siempre muestra la Fase 1.
- **Propuesta de fix:** Persistir el campo `currentPhase` en el perfil del usuario.

## 4. Invariantes de datos y reglas de negocio
- **Entry:** Una fecha (`fecha`) solo puede tener una entrada única (Clave: `&fecha`).
- **Activity:** Si `caminataMinutos >= 50`, `caminata50min` debe ser `true`.
- **Consistency:** No debe haber entradas en Supabase que no existan en Dexie (tras la sincronización exitosa).

## 5. Propuesta de Solución (plan por etapas)
### 5.1 Cambios Técnicos Recomendados
- **Frontend:** Implementar un middleware de sincronización que maneje colas de reintento.
- **Base de datos:** Corregir índices redundantes en Dexie (`entries: '++id, &fecha'`).

### 5.2 Mejoras de Arquitectura
- **Repository Pattern:** Separar la lógica de Dexie/Supabase de los hooks de React.
- **Events:** Usar un sistema de eventos para notificar al UI sobre el estado de la sincronización (Syncing/Error/Done).

### 5.3 Estrategia de Testing
- **E2E:** Flujo offline -> registro -> online -> verificación en Supabase (Playwright).
- **Unit:** Testear el motor de reglas de progreso.

## 6. Checklist de Correcciones
- [ ] Implementación de `SyncQueue` para manejo offline.
- [ ] Suscripciones en tiempo real con Supabase.
- [ ] Refactorización de componentes con lógica hardcodeada.
- [ ] Suite de tests E2E para flujos críticos.
