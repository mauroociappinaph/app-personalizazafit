import { db, type SyncQueueItem } from '../db/database';
import { supabase } from '../db/supabase';
import { logger } from '../utils/logger';

/**
 * SyncEngine: Procesa la cola de sincronización para operaciones offline (TASK-P0-002)
 * Implementa exponential backoff y manejo de errores robusto.
 */

const MAX_RETRIES = 3;
const BASE_DELAY_MS = 1000;

export type SyncStatus = 'idle' | 'syncing' | 'error' | 'done';

interface SyncState {
  status: SyncStatus;
  pendingCount: number;
  lastError?: string;
}

// Estado global de sincronización
let currentSyncState: SyncState = { status: 'idle', pendingCount: 0 };
const listeners: Set<(state: SyncState) => void> = new Set();

const notifyListeners = () => {
  listeners.forEach(fn => fn(currentSyncState));
};

export const subscribeSyncState = (callback: (state: SyncState) => void) => {
  listeners.add(callback);
  callback(currentSyncState); // Notificar estado inicial
  return () => listeners.delete(callback);
};

export const getSyncState = (): SyncState => currentSyncState;

/**
 * Encola una operación para sincronizar con Supabase
 */
export const enqueueSync = async (
  type: 'upsert' | 'delete',
  table: string,
  payload: Record<string, unknown>
): Promise<void> => {
  const item: SyncQueueItem = {
    type,
    table,
    payload,
    createdAt: new Date().toISOString(),
    status: 'pending',
    retries: 0
  };

  await db.syncQueue.add(item);
  logger.info('sync.queue.enqueued', { type, table }, 'SyncEngine');

  // Actualizar contador
  currentSyncState.pendingCount = await db.syncQueue.where('status').anyOf(['pending', 'failed']).count();
  notifyListeners();

  // Iniciar procesamiento
  processSyncQueue();
};

/**
 * Procesa las operaciones pendientes en la cola
 */
let isProcessing = false;

export const processSyncQueue = async (): Promise<void> => {
  if (isProcessing) return;
  isProcessing = true;

  try {
    const pendingItems = await db.syncQueue
      .where('status')
      .anyOf(['pending', 'failed'])
      .and(item => item.retries < MAX_RETRIES)
      .toArray();

    if (pendingItems.length === 0) {
      currentSyncState = { status: 'idle', pendingCount: 0 };
      notifyListeners();
      isProcessing = false;
      return;
    }

    currentSyncState = { status: 'syncing', pendingCount: pendingItems.length };
    notifyListeners();

    for (const item of pendingItems) {
      await processItem(item);
    }

    // Actualizar estado final
    const remaining = await db.syncQueue.where('status').anyOf(['pending', 'failed']).count();
    currentSyncState = {
      status: remaining > 0 ? 'error' : 'done',
      pendingCount: remaining,
      lastError: remaining > 0 ? 'Some operations failed after retries' : undefined
    };
    notifyListeners();

  } catch (e) {
    logger.error('sync.queue.process_error', e, 'SyncEngine');
    currentSyncState = { status: 'error', pendingCount: currentSyncState.pendingCount, lastError: String(e) };
    notifyListeners();
  } finally {
    isProcessing = false;
  }
};

/**
 * Procesa un item individual de la cola
 */
const processItem = async (item: SyncQueueItem): Promise<void> => {
  logger.info('sync.queue.process_start', { id: item.id, type: item.type }, 'SyncEngine');

  // Marcar como procesando
  await db.syncQueue.update(item.id!, { status: 'processing' });

  try {
    if (item.type === 'upsert') {
      const { error } = await supabase.from(item.table).upsert(item.payload, { onConflict: 'fecha' });
      if (error) throw new Error(error.message);
    } else if (item.type === 'delete') {
      const fecha = item.payload.fecha as string;
      const { error } = await supabase.from(item.table).delete().eq('fecha', fecha);
      if (error) throw new Error(error.message);
    }

    // Éxito: eliminar de la cola
    await db.syncQueue.delete(item.id!);
    logger.info('sync.queue.process_success', { id: item.id }, 'SyncEngine');

    // Actualizar entry con estado synced
    if (item.type === 'upsert' && item.payload.fecha) {
      await db.entries.where('fecha').equals(item.payload.fecha as string).modify({
        cloudStatus: 'synced',
        syncedAt: new Date().toISOString()
      });
    }

  } catch (e) {
    const errorMsg = e instanceof Error ? e.message : String(e);
    logger.warn('sync.queue.process_fail', { id: item.id, error: errorMsg, retries: item.retries }, 'SyncEngine');

    // Incrementar retries y delay
    const newRetries = item.retries + 1;
    await db.syncQueue.update(item.id!, {
      status: newRetries >= MAX_RETRIES ? 'failed' : 'pending',
      retries: newRetries,
      lastError: errorMsg
    });

    // Exponential backoff delay
    if (newRetries < MAX_RETRIES) {
      const delay = BASE_DELAY_MS * Math.pow(2, newRetries - 1);
      await new Promise(r => setTimeout(r, delay));
    }
  }
};

/**
 * Fuerza un reintento de todas las operaciones fallidas
 */
export const retryFailedSync = async (): Promise<void> => {
  await db.syncQueue.where('status').equals('failed').modify({ status: 'pending', retries: 0 });
  processSyncQueue();
};

/**
 * Inicia el procesamiento de la cola al cargar la app
 */
export const initSyncEngine = (): void => {
  logger.info('SyncEngine initialized', null, 'SyncEngine');

  // Procesar pendientes al inicio
  processSyncQueue();

  // Escuchar eventos de red
  if (typeof window !== 'undefined') {
    window.addEventListener('online', () => {
      logger.info('Network online, processing sync queue', null, 'SyncEngine');
      processSyncQueue();
    });

    // Revalidar al volver a la pestaña
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        processSyncQueue();
      }
    });
  }
};
