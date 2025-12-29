# Análisis Exhaustivo de la Aplicación Fitness "Plan 95 a 85"

> **Fecha del Análisis:** 2025-12-28
> **Analista:** Senior Software Engineer + QA Engineer
> **Tecnologías:** React 19, Vite 7, TypeScript, Dexie (IndexedDB), Supabase, Gemini AI, Mistral AI

---

## 1. Resumen Ejecutivo

### Estado General
La aplicación es un **MVP funcional** con buena UX/UI pero presenta **deficiencias significativas** en sincronización de datos, manejo de errores y validaciones que podrían causar pérdida de información o estados inconsistentes.

### Nivel de Riesgo: **MEDIO-ALTO** ⚠️

| Categoría | Estado | Prioridad |
|-----------|--------|-----------|
| Sincronización de Datos | 🔴 Crítico | P0 |
| Validaciones | 🟠 Significativo | P1 |
| Manejo de Errores | 🟠 Significativo | P1 |
| Race Conditions | 🟡 Moderado | P2 |
| Testing | 🟡 Moderado | P2 |
| Observabilidad | 🔴 Crítico | P0 |

---

## 2. Problemas Detectados

### 2.1 Inconsistencias de Datos

#### 🔴 **CRÍTICO: Sincronización Dexie ↔ Supabase Unidireccional**
- **Archivo:** [useFitnessData.ts](file:///Users/mauroociappina/Desktop/app%20fitness/src/hooks/useFitnessData.ts#L77-L101)
- **Descripción:** La sincronización desde Supabase → Dexie solo ocurre al montar el componente, NO hay sincronización en tiempo real ni reconciliación de conflictos.
- **Impacto:** Si el usuario tiene la app abierta en dos pestañas o dispositivos, los datos se sobrescribirán sin merge.

```typescript
// Línea 77-101: Sync solo ocurre UNA VEZ al montar
useEffect(() => {
  const syncFromCloud = async () => { /* ... */ };
  syncFromCloud();
}, []); // ← Dependency array vacío = solo al mount
```

#### 🔴 **CRÍTICO: Operación UPSERT sin Transacción**
- **Archivo:** [useFitnessData.ts](file:///Users/mauroociappina/Desktop/app%20fitness/src/hooks/useFitnessData.ts#L159-L168)
- **Descripción:** La escritura a Dexie y Supabase no están envueltas en transacción. Si Supabase falla, los datos locales y remotos quedan desalineados.

```typescript
// Línea 159-168: Sin rollback si Supabase falla
try {
  const { error } = await supabase.from('entries').upsert(...);
  if (error) console.warn('Cloud sync failed:', error.message); // Solo warning!
} catch (e) { /* Se ignora completamente */ }
```

#### 🟠 **Mapeo Incompleto de Campos**
- **Archivo:** [useFitnessData.ts](file:///Users/mauroociappina/Desktop/app%20fitness/src/hooks/useFitnessData.ts#L9-L40)
- **Descripción:** El mapeo `mapToSupabase` omite campos críticos del reloj:
  - `frecuenciaCardiacaMax`
  - `velocidadMedia`
  - `cadenciaMedia`
  - `vo2Max`
- **Impacto:** Estos datos se guardan localmente pero NUNCA llegan a la nube.

---

### 2.2 Bugs Funcionales

#### 🔴 **API Key de Mistral Hardcodeada y Expuesta**
- **Archivo:** [ai.service.ts](file:///Users/mauroociappina/Desktop/app%20fitness/src/logic/ai.service.ts#L35)
- **Reproducción:** Verificar el código fuente o bundle de producción.
- **Resultado Esperado:** API key en variable de entorno.
- **Resultado Actual:** `const MISTRAL_KEY = "9U3f1nY3f8Yq933RcsRoVkevxQXNkROP";`
- **Impacto:** **VULNERABILIDAD DE SEGURIDAD** - La key será expuesta en el bundle de producción.

#### 🟠 **Fallback de Regex Incompleto**
- **Archivo:** [ChatComandos.tsx](file:///Users/mauroociappina/Desktop/app%20fitness/src/components/ChatComandos.tsx#L58-L84)
- **Descripción:** El regex de peso `/(\\d{2,3}[.,]\\d+)\\s*(kg)?/` no maneja:
  - Pesos sin decimal (ej: "95kg")
  - Rangos (ej: "entre 95 y 96")
  - Formato "peso" o "pesé" (ej: "pesé 95.5")

#### 🟠 **Seed de Datos Ejecuta en Cada Render**
- **Archivo:** [App.tsx](file:///Users/mauroociappina/Desktop/app%20fitness/src/App.tsx#L29-L49)
- **Descripción:** El `useEffect` depende de `[entries.length]`, lo que causa:
  1. Primer render: `entries.length = 0`, ejecuta seed
  2. Dexie actualiza, `entries.length = 5`, vuelve a evaluar
  3. Si por algún motivo se borra un entry, podría re-seedear

```typescript
useEffect(() => {
  const seedInitialData = async () => {
    if (entries.length < 2) { // Condición frágil
      // Seed...
    }
  };
  seedInitialData();
}, [entries.length]); // ← Peligroso: puede re-ejecutar seed
```

#### 🟡 **Cálculo de Día Actual con Locale Incorrecto**
- **Archivo:** [DashboardHoy.tsx](file:///Users/mauroociappina/Desktop/app%20fitness/src/components/DashboardHoy.tsx#L35-L37)
- **Descripción:** Usa `Intl.DateTimeFormat('es-ES')` pero las rutinas en [routines.ts](file:///Users/mauroociappina/Desktop/app%20fitness/src/logic/routines.ts) tienen días como "LUNES", "MIÉRCOLES" (con tilde).
- **Reproducción:** Verificar que el matching funciona para "MIÉRCOLES".

---

### 2.3 Persistencia y Base de Datos

#### 🔴 **Índice Duplicado en Dexie**
- **Archivo:** [database.ts](file:///Users/mauroociappina/Desktop/app%20fitness/src/db/database.ts#L56)
- **Descripción:** `'++id, fecha, &fecha'` define `fecha` dos veces (como índice normal y como índice único).

```typescript
this.version(9).stores({
  entries: '++id, fecha, &fecha' // ← Redundante y potencialmente problemático
});
```

#### 🟠 **Migración Destructiva sin Backup**
- **Archivo:** [database.ts](file:///Users/mauroociappina/Desktop/app%20fitness/src/db/database.ts#L57-L62)
- **Descripción:** La migración borra `cenaLimpia` sin preservar el valor ni convertirlo a `cenaTipo`.

#### 🟠 **deleteEntry Sin Verificación de Existencia**
- **Archivo:** [useFitnessData.ts](file:///Users/mauroociappina/Desktop/app%20fitness/src/hooks/useFitnessData.ts#L200-L209)
- **Descripción:** Si el entry no existe en Supabase pero sí en Dexie, la operación de delete en Supabase fallará silenciosamente.

---

### 2.4 Problemas de UI/UX

#### 🟠 **Comparación "5% menos" Hardcodeada**
- **Archivo:** [HistorialFitness.tsx](file:///Users/mauroociappina/Desktop/app%20fitness/src/components/HistorialFitness.tsx#L136)
- **Descripción:** El texto "Un 5% menos que la semana pasada" es estático, no se calcula realmente.

```typescript
<p style={{ ... }}>
  Un 5% menos que la semana pasada. ¡A mover esas piernas! 🦶
</p> // ← Texto fijo, no hay cálculo real
```

#### 🟠 **Botón "Ver Detalles" Sin Funcionalidad**
- **Archivo:** [RutinaSemanal.tsx](file:///Users/mauroociappina/Desktop/app%20fitness/src/components/RutinaSemanal.tsx#L143-L145)
- **Descripción:** El botón no tiene `onClick` handler.

#### 🟡 **Fase Hardcodeada a Fase 1**
- **Archivos:**
  - [DashboardHoy.tsx](file:///Users/mauroociappina/Desktop/app%20fitness/src/components/DashboardHoy.tsx#L37)
  - [RutinaSemanal.tsx](file:///Users/mauroociappina/Desktop/app%20fitness/src/components/RutinaSemanal.tsx#L16)
- **Descripción:** `phases[0]` siempre usa la Fase 1, sin lógica para cambiar de fase según progreso.

---

### 2.5 Sincronización y Estado

#### 🔴 **Race Condition en addOrUpdateEntry**
- **Archivo:** [useFitnessData.ts](file:///Users/mauroociappina/Desktop/app%20fitness/src/hooks/useFitnessData.ts#L139-L169)
- **Descripción:** Si el usuario hace dos actualizaciones rápidas, la segunda lectura de Dexie puede obtener datos de la primera antes de que se complete el upsert a Supabase.

```typescript
// Línea 160-163: Re-lee de Dexie DESPUÉS de escribir pero ANTES de confirmar Supabase
const updatedLocal = await db.entries.where('fecha').equals(targetDate).first();
// Entre esta línea y el upsert, otro update podría sobrescribir
```

#### 🟠 **Caché de Trends No Se Invalida**
- **Archivo:** [AnaliticaAvanzada.tsx](file:///Users/mauroociappina/Desktop/app%20fitness/src/components/AnaliticaAvanzada.tsx#L37-L48)
- **Descripción:** `useEffect` depende de `entries.length`, pero si se EDITA un entry sin cambiar la cantidad, los trends no se recalculan.

```typescript
useEffect(() => {
  // ...
}, [entries.length]); // ← Solo re-ejecuta si cambia LENGTH, no contenido
```

#### 🟡 **useLiveQuery Sin manejo de Error**
- **Archivo:** [useFitnessData.ts](file:///Users/mauroociappina/Desktop/app%20fitness/src/hooks/useFitnessData.ts#L74)
- **Descripción:** Si Dexie falla (ej: IndexedDB corrupto), `useLiveQuery` devuelve undefined y se asigna `[]`, ocultando el error.

---

### 2.6 Logging, Errores y Observabilidad

#### 🔴 **Errores Silenciados Sistemáticamente**
Múltiples lugares capturan y descartan errores:

| Archivo | Línea | Problema |
|---------|-------|----------|
| [useFitnessData.ts](file:///Users/mauroociappina/Desktop/app%20fitness/src/hooks/useFitnessData.ts#L96-L98) | 96-98 | `catch (e) { }` |
| [useFitnessData.ts](file:///Users/mauroociappina/Desktop/app%20fitness/src/hooks/useFitnessData.ts#L166-L168) | 166-168 | `catch (e) { }` |
| [useFitnessData.ts](file:///Users/mauroociappina/Desktop/app%20fitness/src/hooks/useFitnessData.ts#L195-L197) | 195-197 | `catch (e) { }` |
| [useFitnessData.ts](file:///Users/mauroociappina/Desktop/app%20fitness/src/hooks/useFitnessData.ts#L206-L208) | 206-208 | `catch (e) { }` |
| [ai.service.ts](file:///Users/mauroociappina/Desktop/app%20fitness/src/logic/ai.service.ts#L58-L61) | 58-61 | Solo `console.error` |

#### 🔴 **Sin Métricas ni Telemetría**
- No hay tracking de:
  - Errores de sincronización
  - Latencia de operaciones
  - Uso de features
  - Fallos de IA

#### 🟠 **Console.logs en Producción**
- **Archivo:** [App.tsx](file:///Users/mauroociappina/Desktop/app%20fitness/src/App.tsx#L33-L45)
- `console.log("0²6: Ejecutando Seed...")`
- `console.log("0²6: Historial cargado exitosamente.")`
- Deberían usar un logger con niveles (debug/info/warn/error).

---

## 3. Causas Probables

### Arquitectura
1. **Falta de capa de abstracción para persistencia** - Dexie y Supabase se usan directamente sin un Repository Pattern.
2. **Estado distribuido sin Single Source of Truth** - Dexie es "fuente primaria" pero Supabase tiene datos que pueden divergir.
3. **Ausencia de Event Sourcing** - Cambios no se rastrean, dificultando debug y reconciliación.

### Manejo de Estado
1. **useMemo con dependencias incorrectas** - Varios cálculos no se invalidan correctamente.
2. **useEffect con side effects no controlados** - Sync y seed pueden ejecutar múltiples veces.

### Falta de Validaciones
1. **Entrada de usuario sin sanitización** - Campos numéricos aceptan cualquier valor.
2. **Schema de Supabase no validado client-side** - Posibles errores al crear entries incompletos.

### Errores de Diseño
1. **Configuración hardcodeada** - API keys, fases, objetivos.
2. **Componentes con lógica de negocio** - DashboardHoy, ChatComandos tienen 600+ líneas con lógica mezclada.

---

## 4. Propuesta de Solución

### 4.1 Cambios Técnicos Recomendados

#### Frontend

| Prioridad | Cambio | Archivo(s) Afectados |
|-----------|--------|---------------------|
| P0 | Mover API keys a `.env` | `ai.service.ts` |
| P0 | Implementar retry + exponential backoff para Supabase | `useFitnessData.ts` |
| P1 | Crear `EntrySchema` con Zod para validación | Nuevo: `schemas/entry.ts` |
| P1 | Extraer lógica de sync a custom hook | `hooks/useSyncEngine.ts` |
| P2 | Refactorizar DashboardHoy en sub-componentes | `components/dashboard/*` |

#### Backend (Supabase)

| Prioridad | Cambio |
|-----------|--------|
| P0 | Agregar columnas faltantes del reloj a tabla `entries` |
| P1 | Crear política RLS para autenticación |
| P1 | Agregar trigger para `updated_at` |
| P2 | Implementar Realtime subscriptions |

#### Base de Datos (Dexie)

| Prioridad | Cambio |
|-----------|--------|
| P0 | Corregir índice duplicado `&fecha` |
| P1 | Agregar tabla `sync_queue` para operaciones pendientes |
| P2 | Implementar versionado de schema más robusto |

---

### 4.2 Mejoras de Arquitectura

```
┌──────────────────────────────────────────────────────────────┐
│                     ARQUITECTURA PROPUESTA                   │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌────────────┐    ┌─────────────────┐    ┌──────────────┐  │
│  │ Components │ ──▶│ Custom Hooks    │ ──▶│ Repository   │  │
│  │ (UI Only)  │    │ (State & Logic) │    │ (Data Layer) │  │
│  └────────────┘    └─────────────────┘    └──────────────┘  │
│                                                  │           │
│                           ┌──────────────────────┤           │
│                           ▼                      ▼           │
│                    ┌──────────────┐      ┌──────────────┐   │
│                    │ Dexie (Local)│ ◀──▶ │ Supabase     │   │
│                    │              │      │ (Cloud)      │   │
│                    └──────────────┘      └──────────────┘   │
│                           │                                  │
│                           ▼                                  │
│                    ┌──────────────┐                          │
│                    │ Sync Engine  │                          │
│                    │ (Queue +     │                          │
│                    │  Reconcile)  │                          │
│                    └──────────────┘                          │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```

#### Separación de Responsabilidades
1. **Components:** Solo UI y eventos
2. **Hooks:** Lógica de estado y efectos
3. **Repository:** Abstracción de persistencia
4. **Sync Engine:** Reconciliación offline-first

#### Normalización de Datos
- Extraer `ejercicios` a tabla separada
- Normalizar `cenaTipo` con enum en TypeScript

#### Estrategia de Sincronización
1. **Optimistic UI:** Escribir a Dexie inmediatamente
2. **Queue:** Encolar operación para Supabase
3. **Retry:** 3 intentos con backoff exponencial
4. **Conflict Resolution:** Last-Write-Wins con timestamp

---

### 4.3 Estrategia de Testing

#### Tests Unitarios (Vitest)
- ✅ Ya existen: `fitnessCalculations.test.ts`
- ❌ Faltan:
  - `mapToSupabase` / `mapFromSupabase`
  - Validación de schemas
  - Parsers de NLP fallback

#### Tests de Integración
- Hook `useFitnessData` con mock de Dexie y Supabase
- Flujo completo de CRUD entries

#### Tests E2E (Playwright recomendado)
- Flujo de registro diario completo
- Sincronización offline → online
- Chat con IA (mocked)

---

## 5. Checklist de Correcciones

### P0 - Críticos (Hacer YA)
- [x] Mover `MISTRAL_KEY` a variable de entorno `.env`
- [x] Agregar campos faltantes en `mapToSupabase` (frecuenciaCardiacaMax, etc.)
- [x] Implementar retry logic para operaciones Supabase
- [x] Corregir índice duplicado en `database.ts`
- [x] Agregar error boundaries y logging centralizado

### P1 - Significativos (Sprint actual)
- [x] Crear schema de validación con Zod
- [ ] Refactorizar `useFitnessData` en hooks más pequeños
- [ ] Implementar queue de sincronización
- [ ] Calcular "% vs semana pasada" dinámicamente
- [ ] Agregar funcionalidad al botón "Ver Detalles"

### P2 - Mejoras (Backlog)
- [ ] Implementar Realtime de Supabase para sync
- [ ] Agregar selección de fase dinámica
- [ ] Mejorar regex de parsing NLP
- [ ] Agregar tests unitarios para mappers
- [ ] Refactorizar DashboardHoy en sub-componentes
- [ ] Implementar Sentry o similar para observabilidad

---

## Anexo: Métricas del Análisis

| Métrica | Valor |
|---------|-------|
| **Archivos analizados** | 14 |
| **Líneas de código total** | ~2,800 |
| **Problemas críticos (P0)** | 7 |
| **Problemas significativos (P1)** | 9 |
| **Problemas moderados (P2)** | 6 |
| **Cobertura de tests** | ~15% (solo `fitnessCalculations`) |
| **Componentes > 300 líneas** | 3 (DashboardHoy, ChatComandos, HistorialFitness) |

---

*Documento generado automáticamente. Revisar con el equipo de desarrollo para validar prioridades.*
