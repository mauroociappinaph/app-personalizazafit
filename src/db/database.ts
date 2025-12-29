import Dexie, { type Table } from 'dexie';

export interface Entry {
  id?: number;
  fecha: string; // YYYY-MM-DD

  // Métricas Corporales (Body)
  peso: number;
  cintura: number;
  grasaCorporal?: number; // % estimado por IA

  // Actividad Física (Activity)
  rutinaFuerza: boolean;
  rutinaReps: number;
  caminata50min: boolean;
  caminataMinutos: number;
  pasosTotales: number;
  distanciaKm?: number;
  caloriasReloj: number;
  semanaDescarga?: boolean; // Modo recuperación/deload

  // Métricas Detalladas de Reloj (Watch)
  frecuenciaCardiacaMedia?: number;
  frecuenciaCardiacaMax?: number;
  velocidadMedia?: number;
  cadenciaMedia?: number;
  ritmoPromedio: number;
  vo2Max?: number;

  // Alimentación (Nutrition)
  cenaTipo?: 'Limpia' | 'Moderada' | 'Libre';
  proteinaG?: number;
  aguaNivel: number; // 0 to 3 (liters)

  // Biofeedback & Estado Mental (Vitals)
  estadoAnimo: number; // 1-5
  suenoHoras?: number;
  estresNivel?: number; // 1-5
  nivelEnergia?: 'Baja' | 'Media' | 'Alta';

  // Otros
  comentarios: string;
  ejerciciosCompletados: string[];
  ejerciciosCarga?: Record<string, number>;
  ejerciciosEsfuerzo?: Record<string, 'Facil' | 'Medio' | 'Dificil'>;
  ejerciciosNotas?: Record<string, string>;
  fotoUrl?: string;

  // Sync metadata (TASK-P0-002)
  cloudStatus?: 'pending' | 'synced' | 'error';
  syncedAt?: string;
}

// SyncQueue para operaciones offline (TASK-P0-002)
export interface SyncQueueItem {
  id?: number;
  type: 'upsert' | 'delete';
  table: string;
  payload: Record<string, unknown>;
  createdAt: string;
  status: 'pending' | 'processing' | 'failed';
  retries: number;
  lastError?: string;
}

export class FitnessDatabase extends Dexie {
  entries!: Table<Entry>;
  syncQueue!: Table<SyncQueueItem>;

  constructor() {
    super('FitnessDatabase');

    // Version 10: Original schema
    this.version(10).stores({
      entries: '++id, &fecha'
    }).upgrade(trans => {
       // Migración para limpiar cenaLimpia si existiera
       return trans.table('entries').toCollection().modify(entry => {
         delete (entry as any).cenaLimpia;
       });
    });

    // Version 11: Add sync_queue table (TASK-P0-002)
    this.version(11).stores({
      entries: '++id, &fecha',
      syncQueue: '++id, status, createdAt'
    });
  }
}

export const db = new FitnessDatabase();
