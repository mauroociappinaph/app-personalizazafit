# Plan de Trabajo (task.md)

## 0. Principios
- Cada tarea referencia 1+ IDs del análisis `INFO_APP2.md` (incluye Hipótesis cuando corresponda).
- Ordenado por prioridad: P0 → P1 → P2 → P3.
- Cada tarea incluye criterios de aceptación verificables y tests.

---

## 1. Tareas priorizadas

### P0 — Bloqueantes (riesgo alto de pérdida/desincronización)

#### TASK-P0-001 — Sincronización continua (no solo mount) con Supabase Realtime + revalidación
- **Prioridad:** P0
- **Owner sugerido:** FE (con soporte BE/DB si hay RLS/ajustes)
- **Relacionado a Issues:** SYNC-01
- **Descripción:**
  - Hoy solo se hace `syncFromCloud()` al montar. Falta sincronización continua entre dispositivos.
- **Pasos de implementación:**
  1. Implementar suscripción Supabase Realtime a la(s) tabla(s) involucradas (entries/activities/etc.).
  2. Al recibir evento (INSERT/UPDATE/DELETE), upsert/merge en Dexie.
  3. Agregar estrategia de **revalidación**: al reconectar/red de vuelta / focus de pestaña, ejecutar `syncFromCloud()` incremental.
  4. Definir política de resolución de conflictos (ej: `updated_at` más reciente gana) y documentarla.
- **Criterios de aceptación:**
  - [ ] Si se crea/modifica una entry desde otro dispositivo, el dashboard se actualiza sin refresh manual.
  - [ ] Al volver de offline → online, se revalida y converge.
  - [ ] No hay loops de sync (evento remoto no dispara re-subida local).
- **Tests a implementar/actualizar:**
  - **Integration:** mock de eventos realtime + verificación de upsert en Dexie.
  - **E2E:** 2 “sesiones” (o emulación) creando entry y verificando actualización.
- **Observabilidad a agregar:**
  - Log `sync.realtime.event_received` con `table`, `action`, `record_id`.
  - Métrica: contador de eventos procesados y fallos de apply.
- **Riesgos y rollout:**
  - Activar detrás de feature-flag `realtimeSync`.
  - Controlar reconexiones y backoff para no saturar.
- **Definición de Done:**
  - Suscripción + apply local + tests + logs mínimos.

---

#### TASK-P0-002 — Implementar SyncQueue (outbox) para offline/online + reintentos
- **Prioridad:** P0
- **Owner sugerido:** FE
- **Relacionado a Issues:** SYNC-02, SYNC-01, (Hipótesis pérdida de datos “cierre de pestaña”)
- **Descripción:**
  - Falta una cola persistente de operaciones para evitar pérdida de datos y para garantizar entrega eventual a Supabase.
- **Pasos de implementación:**
  1. Crear tabla Dexie `sync_queue` (id, type, payload, created_at, status, retries, last_error).
  2. Cada acción del usuario escribe:
     - primero en Dexie (source of truth inmediata)
     - y encola operación en `sync_queue`.
  3. Worker de sync:
     - procesa en orden, con backoff, idempotencia (ver TASK-P0-003).
     - marca `synced_at`/`cloud_status` por entry.
  4. Manejar eventos: `Syncing / Error / Done` para UI (conectar con TASK-P1-003).
- **Criterios de aceptación:**
  - [ ] En modo offline, el usuario puede registrar datos; al volver online se sincroniza automáticamente.
  - [ ] Si se cierra la pestaña tras registrar, al reabrir se retoman operaciones pendientes.
  - [ ] Los reintentos no generan duplicados en Supabase.
- **Tests a implementar/actualizar:**
  - **Unit:** encolado, reintento, backoff, marcado de estados.
  - **E2E:** “offline → registro → cerrar/reabrir → online → converge en Supabase”.
- **Observabilidad a agregar:**
  - Logs `sync.queue.enqueued`, `sync.queue.process_start`, `sync.queue.process_fail`, `sync.queue.process_success`.
  - Métrica: cantidad de pendientes, retries promedio.
- **Riesgos y rollout:**
  - Feature-flag `syncQueue`.
  - Migración Dexie versionada (sin perder datos existentes).
- **Definición de Done:**
  - Cola persistente + procesamiento robusto + e2e + estados visibles.

---

#### TASK-P0-003 — Idempotencia + unicidad en nube para evitar duplicados y permitir upsert seguro
- **Prioridad:** P0
- **Owner sugerido:** DB/BE (Supabase) + FE para upsert correcto
- **Relacionado a Issues:** SYNC-02, DATA-01, Invariantes (Entry única por fecha)
- **Descripción:**
  - Para que SyncQueue y reintentos sean seguros, Supabase debe rechazar duplicados y permitir upsert determinístico.
- **Pasos de implementación:**
  1. En Supabase/Postgres: crear constraint UNIQUE (idealmente por usuario):
     - ejemplo conceptual: `UNIQUE(user_id, fecha)`
  2. Alinear FE para usar `upsert` con `onConflict: 'user_id,fecha'` (o el equivalente real).
  3. Definir/usar `updated_at` y/o `client_operation_id` para resolver conflictos.
- **Criterios de aceptación:**
  - [ ] No se pueden crear dos entries para la misma fecha (por usuario) en Supabase.
  - [ ] Reintentos repetidos no generan filas extra.
  - [ ] Conflictos se resuelven consistentemente (documentado).
- **Tests a implementar/actualizar:**
  - **Integration:** upsert repetido → 1 fila final.
  - **DB test (si aplica):** constraint funciona.
- **Observabilidad a agregar:**
  - Loggear errores de constraint con contexto (sin PII).
- **Riesgos y rollout:**
  - Migración en Supabase: validar datos existentes antes (posible deduplicación).
- **Definición de Done:**
  - Constraint + upsert FE + tests.

---

#### TASK-P0-004 — Atomicidad local: transacciones Dexie para escrituras relacionadas
- **Prioridad:** P0
- **Owner sugerido:** FE
- **Relacionado a Issues:** SYNC-02
- **Descripción:**
  - Evitar estados parciales en IndexedDB (ej: entry creada sin activity asociada o viceversa).
- **Pasos de implementación:**
  1. Identificar operaciones multi-tabla (entries + activities + etc.).
  2. Envolver en `db.transaction('rw', ...)` y asegurar rollback si falla.
  3. Integrar con SyncQueue: solo encolar si la transacción local fue exitosa.
- **Criterios de aceptación:**
  - [ ] Si falla una parte de la escritura local, no queda data parcial.
  - [ ] No se encolan operaciones cuando falló la persistencia local.
- **Tests a implementar/actualizar:**
  - **Unit:** simular error a mitad y verificar rollback lógico.
- **Observabilidad a agregar:**
  - Log `dexie.tx.fail` + `dexie.tx.rollback`.
- **Riesgos y rollout:**
  - Migración mínima; principalmente refactor.
- **Definición de Done:**
  - Operaciones críticas transaccionales + tests.

---

#### TASK-P0-005 — E2E crítico de sincronización (offline/online + multi-device)
- **Prioridad:** P0
- **Owner sugerido:** QA / FE
- **Relacionado a Issues:** SYNC-01, SYNC-02, LOG-01, Hipótesis pérdida de datos
- **Descripción:**
  - Cubrir el flujo que más riesgo tiene: registrar offline y converger con nube.
- **Pasos de implementación:**
  1. Montar Playwright con modo offline/online.
  2. Script: offline → registrar peso/agua/actividad → cerrar/reabrir → online → verificar que aparece en UI y en Supabase (mock o env de test).
  3. Agregar caso de fallo de red intermedio y reintentos.
- **Criterios de aceptación:**
  - [ ] Test estable y repetible.
  - [ ] Detecta regresiones de sync.
- **Observabilidad a agregar:**
  - Captura de logs del browser/console en artefactos del pipeline.
- **Definición de Done:**
  - Suite mínima E2E para flujos críticos pasando en CI.

---

### P1 — Alta prioridad (consistencia/diagnóstico)

#### TASK-P1-001 — Completar y validar mapeo a Supabase (schema parity)
- **Prioridad:** P1
- **Owner sugerido:** FE (con apoyo DB si cambia schema)
- **Relacionado a Issues:** DATA-01
- **Descripción:**
  - Campos omitidos en `mapToSupabase` pueden romper integridad y generar divergencias local/nube.
- **Pasos de implementación:**
  1. Enumerar campos de modelos Dexie vs columnas Supabase.
  2. Completar `mapToSupabase` y su inversa (si existe) `mapFromSupabase`.
  3. Añadir validación previa a envío (ej: required fields, tipos).
- **Criterios de aceptación:**
  - [ ] Todos los campos esperados se persisten en Supabase.
  - [ ] Al sincronizar de nube a local, no se pierden atributos.
- **Tests a implementar/actualizar:**
  - **Unit:** snapshot de mapping (input → output).
  - **Integration:** roundtrip local → cloud → local mantiene equivalencia.
- **Observabilidad a agregar:**
  - Loggear payload shape (sin datos sensibles) cuando falle validación.
- **Definición de Done:**
  - Mapping completo + tests.

---

#### TASK-P1-002 — Logger centralizado + no silenciar errores en hooks
- **Prioridad:** P1
- **Owner sugerido:** FE
- **Relacionado a Issues:** LOG-01
- **Descripción:**
  - Hoy hay errores silenciosos; dificulta debug y oculta fallos de sync/persistencia.
- **Pasos de implementación:**
  1. Crear módulo `logger` con niveles (debug/info/warn/error).
  2. Reemplazar `catch {}` o `console.log` disperso por logger estándar.
  3. Definir formato: `event`, `context` (hook, userId hash, entryId), `error`.
  4. (Opcional) Integrar con una herramienta (Sentry/LogRocket) si existe, o dejar preparado.
- **Criterios de aceptación:**
  - [ ] Errores en sync/persistencia quedan loggeados con contexto.
  - [ ] No hay catches vacíos en rutas críticas.
- **Tests a implementar/actualizar:**
  - **Unit:** logger no rompe app y respeta niveles.
- **Observabilidad a agregar:**
  - Evento `sync.error` con stack + correlación.
- **Definición de Done:**
  - Logger + reemplazo en puntos críticos + revisión de hooks.

---

#### TASK-P1-003 — Estados de sincronización visibles en UI (feedback y recuperación)
- **Prioridad:** P1
- **Owner sugerido:** FE + UX-minded QA
- **Relacionado a Issues:** SYNC-01, SYNC-02, LOG-01, Propuesta “Events”
- **Descripción:**
  - El usuario necesita feedback: “guardado local”, “sincronizando”, “error”, “reintentar”.
- **Pasos de implementación:**
  1. Definir estado global de sync (`idle/syncing/error/done` + `pendingCount`).
  2. Mostrar indicador sutil en dashboard + banner en error con acción “Reintentar”.
  3. Mantener UX: no bloquear registro, pero sí informar “guardado localmente”.
- **Criterios de aceptación:**
  - [ ] Si hay pendientes, la UI lo muestra.
  - [ ] Si falla Supabase, el usuario ve un mensaje claro y puede reintentar.
  - [ ] No se pierden inputs ni se “resetea” el formulario por error de red.
- **Tests a implementar/actualizar:**
  - **E2E:** simular fallo de red → aparece estado error + reintento funciona.
- **Observabilidad a agregar:**
  - Log `ui.sync_state.changed`.
- **Definición de Done:**
  - Estados + componentes UI + tests.

---

### P2 — Mejoras importantes (UX, performance, calidad)

#### TASK-P2-001 — Fase activa no hardcodeada: `currentPhase` persistido y selector
- **Prioridad:** P2
- **Owner sugerido:** FE + UX-minded QA
- **Relacionado a Issues:** UX-01
- **Descripción:**
  - `phases[0]` hardcodeado rompe la progresión real.
- **Pasos de implementación:**
  1. Definir modelo `currentPhase` (perfil usuario o settings local).
  2. Persistirlo (Dexie y/o Supabase).
  3. Actualizar `DashboardHoy` para usar fase activa.
  4. Agregar UI mínima: selector o lógica derivada de progreso (según regla definida).
- **Criterios de aceptación:**
  - [ ] La rutina cambia según fase activa.
  - [ ] La fase persiste al recargar.
- **Tests a implementar/actualizar:**
  - **Unit:** selector de fase / cálculo fase por progreso.
  - **E2E:** cambiar fase → dashboard refleja.
- **Definición de Done:**
  - Fase activa implementada + persistencia + tests.

---

#### TASK-P2-002 — Trends: reemplazar texto estático por cálculo real del historial
- **Prioridad:** P2
- **Owner sugerido:** FE
- **Relacionado a Issues:** UX-02
- **Descripción:**
  - “% estático” reduce credibilidad del producto y puede confundir.
- **Pasos de implementación:**
  1. Definir fórmula (ej: últimos 7 días vs 7 anteriores).
  2. Implementar cálculo con manejo de edge cases (sin datos, pocos datos).
  3. Mostrar estado vacío y explicación breve si no alcanza data.
- **Criterios de aceptación:**
  - [ ] El % cambia según datos reales.
  - [ ] Con historial insuficiente, UI muestra mensaje claro (no número inventado).
- **Tests a implementar/actualizar:**
  - **Unit:** dataset sintético → % esperado.
- **Definición de Done:**
  - Cálculo dinámico + estados vacíos + tests.

---

#### TASK-P2-003 — Performance: validar hipótesis >100 entries y evitar bloqueo del hilo principal
- **Prioridad:** P2
- **Owner sugerido:** FE
- **Relacionado a Issues:** Hipótesis performance Analítica Avanzada
- **Descripción:**
  - Riesgo de degradación por procesamiento pesado en UI.
- **Pasos de implementación:**
  1. Medir: tiempo de render + tiempo de cálculo con 100/500/1000 entries.
  2. Si se confirma:
     - paginación/virtualización de listas
     - mover cálculo pesado a Web Worker
     - memoización y selectors
- **Criterios de aceptación:**
  - [ ] No hay “freezes” perceptibles al abrir historial con 500 entries (umbral definido por métricas internas).
  - [ ] Render estable con paginación/virtualización (si aplica).
- **Tests a implementar/actualizar:**
  - **Perf test básico:** mediciones en dev/CI (al menos script reproducible).
- **Definición de Done:**
  - Hipótesis confirmada/descartada con evidencia + fix si corresponde.

---

#### TASK-P2-004 — Refactor: separar Dexie/Supabase de hooks (Repository Pattern)
- **Prioridad:** P2
- **Owner sugerido:** FE
- **Relacionado a Issues:** Propuesta arquitectura (Repository Pattern), LOG-01 (mejora mantenibilidad)
- **Descripción:**
  - Reducir complejidad en hooks y centralizar reglas de sync/persistencia.
- **Pasos de implementación:**
  1. Crear `FitnessRepository` con métodos: `createEntry`, `updateEntry`, `syncNow`, `subscribeCloud`.
  2. Hooks solo consumen repository + estados.
  3. Aislar mapping y validaciones en capa de datos.
- **Criterios de aceptación:**
  - [ ] Hooks quedan “thin” (sin lógica de negocio pesada).
  - [ ] SyncQueue y logger integran sin duplicación.
- **Tests a implementar/actualizar:**
  - **Unit:** repository methods.
- **Definición de Done:**
  - Repository en uso en rutas críticas.

---

#### TASK-P2-005 — Ajuste de índices Dexie y migración segura
- **Prioridad:** P2
- **Owner sugerido:** FE
- **Relacionado a Issues:** Propuesta “índices redundantes”
- **Descripción:**
  - Revisar `entries: '++id, &fecha'` y asegurar que el índice soporta queries reales sin duplicar.
- **Pasos de implementación:**
  1. Revisar queries existentes (por fecha, rango, etc.).
  2. Ajustar índices a lo mínimo necesario.
  3. Migración Dexie versionada (sin pérdida).
- **Criterios de aceptación:**
  - [ ] No se rompe lectura/escritura post-migración.
  - [ ] Queries principales mantienen performance aceptable.
- **Tests a implementar/actualizar:**
  - **Integration:** migración desde DB existente de prueba.
- **Definición de Done:**
  - Índices revisados + migración + test.

---

### P3 — Hardening / prevención

#### TASK-P3-001 — Revisión final de secretos: prevenir regresión de exposición de keys
- **Prioridad:** P3
- **Owner sugerido:** FE/DevOps
- **Relacionado a Issues:** SEC-01 (mencionado como mitigado)
- **Descripción:**
  - Aunque esté mitigado, asegurar que no vuelva a ocurrir.
- **Pasos de implementación:**
  1. Añadir regla en CI: escaneo básico (gitleaks o similar) o checklist pre-merge.
  2. Documentar dónde deben vivir las keys (.env + variables de deploy).
- **Criterios de aceptación:**
  - [ ] CI falla si se commitean secretos comunes.
- **Definición de Done:**
  - Protección automatizada activa.

---

## 2. Quick wins (alto impacto, bajo esfuerzo)
- **QW-01 (P1/P2):** Reemplazar catches vacíos por logger + mensajes mínimos en UI (LOG-01).
- **QW-02 (P2):** Trends dinámicos con estados vacíos claros (UX-02).
- **QW-03 (P2):** Remover hardcode `phases[0]` y al menos leer fase desde storage local (UX-01) como primer paso.

---

## 3. Deuda técnica y mejoras UX (no-blocking)
- Documentar reglas de conflicto (cloud vs local) y “source of truth” por entidad.
- Estandarizar mensajes de error: lenguaje humano + acción (“Reintentar”, “Guardar localmente”, etc.).
- Agregar pantalla/section “Estado de sincronización” para troubleshooting (útil para soporte).

---
