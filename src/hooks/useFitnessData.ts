import { db, type Entry } from '../db/database';
import { supabase } from '../db/supabase';
import { format } from 'date-fns';
import { useMemo, useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { calculateStreak, calculateAvgWater, calculateRecoveryScore, calculateWeightSuggestion } from '../logic/fitnessCalculations';
import { validatePartialEntry } from '../schemas/entry.schema';
import { logger } from '../utils/logger';
import { enqueueSync } from '../logic/syncEngine';

// Mapeo de camelCase a snake_case para Supabase
const mapToSupabase = (entry: Partial<Entry>) => {
  const mapping: any = {
    fecha: entry.fecha,
    peso: entry.peso,
    cintura: entry.cintura,
    grasa_corporal: entry.grasaCorporal,
    rutina_fuerza: entry.rutinaFuerza,
    rutina_reps: entry.rutinaReps,
    caminata_50min: entry.caminata50min,
    caminata_minutos: entry.caminataMinutos,
    pasos_totales: entry.pasosTotales,
    distancia_km: entry.distanciaKm,
    calorias_reloj: entry.caloriasReloj,
    semana_descarga: entry.semanaDescarga,
    frecuencia_cardiaca_media: entry.frecuenciaCardiacaMedia,
    frecuencia_cardiaca_max: entry.frecuenciaCardiacaMax,
    velocidad_media: entry.velocidadMedia,
    cadencia_media: entry.cadenciaMedia,
    ritmo_promedio: entry.ritmoPromedio,
    vo2_max: entry.vo2Max,
    proteina_g: entry.proteinaG,
    agua_nivel: entry.aguaNivel,
    estado_animo: entry.estadoAnimo,
    sueno_horas: entry.suenoHoras,
    estres_nivel: entry.estresNivel,
    nivel_energia: entry.nivelEnergia,
    cena_tipo: entry.cenaTipo,
    comentarios: entry.comentarios,
    ejercicios_completados: entry.ejerciciosCompletados,
    ejercicios_carga: entry.ejerciciosCarga,
    ejercicios_esfuerzo: entry.ejerciciosEsfuerzo,
    ejercicios_notas: entry.ejerciciosNotas,
    foto_url: entry.fotoUrl
  };
  Object.keys(mapping).forEach(key => mapping[key] === undefined && delete mapping[key]);
  return mapping;
};

const mapFromSupabase = (item: any): Entry => ({
  id: item.id,
  fecha: item.fecha,
  peso: item.peso || 0,
  cintura: item.cintura || 0,
  grasaCorporal: item.grasa_corporal,
  rutinaFuerza: item.rutina_fuerza || false,
  rutinaReps: item.rutina_reps || 0,
  caminata50min: item.caminata_50min || false,
  caminataMinutos: item.caminata_minutos || 0,
  pasosTotales: item.pasos_totales || 0,
  distanciaKm: item.distancia_km || 0,
  caloriasReloj: item.calorias_reloj || 0,
  semanaDescarga: item.semana_descarga || false,
  frecuenciaCardiacaMedia: item.frecuencia_cardiaca_media,
  frecuenciaCardiacaMax: item.frecuencia_cardiaca_max,
  velocidadMedia: item.velocidad_media,
  cadenciaMedia: item.cadencia_media,
  ritmoPromedio: item.ritmo_promedio || 0,
  vo2Max: item.vo2_max,
  proteinaG: item.proteina_g || 0,
  aguaNivel: item.agua_nivel || 0,
  estadoAnimo: item.estado_animo || 3,
  suenoHoras: item.sueno_horas || 7,
  estresNivel: item.estres_nivel || 3,
  nivelEnergia: item.nivel_energia,
  cenaTipo: item.cena_tipo,
  comentarios: item.comentarios || '',
  ejerciciosCompletados: item.ejercicios_completados || [],
  ejerciciosCarga: item.ejercicios_carga || {},
  ejerciciosEsfuerzo: item.ejercicios_esfuerzo || {},
  ejerciciosNotas: item.ejercicios_notas || {},
  fotoUrl: item.foto_url
});

export const useFitnessData = () => {
  // Dexie es la fuente de verdad primaria y reactiva
  const entries = useLiveQuery(() => db.entries.orderBy('fecha').reverse().toArray()) || [];

  // Sincronización inicial desde Supabase -> Dexie
  // Sincronización inicial y periódica (TASK-P0-001)
  const syncFromCloud = async () => {
    try {
      const { data, error } = await supabase.from('entries').select('*');
      if (error) return;

      if (data && data.length > 0) {
        const cloudEntries = data.map(mapFromSupabase);
        await db.transaction('rw', [db.entries], async () => {
          for (const entry of cloudEntries) {
            const existing = await db.entries.where('fecha').equals(entry.fecha).first();
            if (existing) {
              await db.entries.put({ ...entry, id: existing.id, cloudStatus: 'synced', syncedAt: new Date().toISOString() });
            } else {
              await db.entries.add({ ...entry, cloudStatus: 'synced', syncedAt: new Date().toISOString() });
            }
          }
        });
        logger.info('sync.cloud.success', { count: data.length }, 'Sync');
      }
    } catch (e) {
      logger.warn('sync.cloud.failed', e, 'Sync');
    }
  };

  useEffect(() => {
    syncFromCloud();

    // Revalidar al volver a la pestaña (TASK-P0-001)
    const handleFocus = () => {
      if (document.visibilityState === 'visible') {
        syncFromCloud();
      }
    };
    document.addEventListener('visibilitychange', handleFocus);
    return () => document.removeEventListener('visibilitychange', handleFocus);
  }, []);

  // Suscripción en tiempo real a cambios en Supabase (TASK-P0-001)
  useEffect(() => {
    const channel = supabase
      .channel('entries-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'entries' },
        async (payload) => {
          logger.info(`Realtime event received: ${payload.eventType}`, payload, 'Sync');

          try {
            if (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') {
              const entry = mapFromSupabase(payload.new);
              const existing = await db.entries.where('fecha').equals(entry.fecha).first();
              if (existing) {
                await db.entries.put({ ...entry, id: existing.id });
              } else {
                await db.entries.add(entry);
              }
            } else if (payload.eventType === 'DELETE') {
              const deletedFecha = (payload.old as { fecha?: string })?.fecha;
              if (deletedFecha) {
                const existing = await db.entries.where('fecha').equals(deletedFecha).first();
                if (existing?.id) {
                  await db.entries.delete(existing.id);
                }
              }
            }
          } catch (e) {
            logger.error('Error applying realtime event to Dexie', e, 'Sync');
          }
        }
      )
      .subscribe((status) => {
        logger.info(`Realtime subscription status: ${status}`, null, 'Sync');
      });

    // Cleanup on unmount
    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const todayEntry = useMemo(() => {
    const todayStr = format(new Date(), 'yyyy-MM-dd');
    return entries.find(e => e.fecha === todayStr);
  }, [entries]);

  const streak = useMemo(() => calculateStreak(entries), [entries]);
  const avgWater = useMemo(() => calculateAvgWater(entries), [entries]);
  const recoveryScore = useMemo(() => calculateRecoveryScore(todayEntry), [todayEntry]);

  const lastWeightsData = useMemo(() => {
    const weights: Record<string, number> = {};
    const efforts: Record<string, 'Facil' | 'Medio' | 'Dificil'> = {};
    const todayStr = format(new Date(), 'yyyy-MM-dd');
    const pastEntries = entries.filter(e => e.fecha !== todayStr);

    pastEntries.forEach(entry => {
      if (entry.ejerciciosCarga) {
        Object.entries(entry.ejerciciosCarga).forEach(([ex, weight]) => {
          if (weights[ex] === undefined && weight > 0) {
            weights[ex] = weight;
            if (entry.ejerciciosEsfuerzo && entry.ejerciciosEsfuerzo[ex]) {
              efforts[ex] = entry.ejerciciosEsfuerzo[ex];
            }
          }
        });
      }
    });

    const suggestions: Record<string, any> = {};
    Object.keys(weights).forEach(ex => {
      suggestions[ex] = calculateWeightSuggestion(weights[ex], efforts[ex]);
    });

    return { weights, efforts, suggestions };
  }, [entries]);

  const addOrUpdateEntry = async (data: Partial<Entry>, dateStr?: string) => {
    const targetDate = dateStr || format(new Date(), 'yyyy-MM-dd');

    // Validar datos con Zod antes de persistir
    const validation = validatePartialEntry({ ...data, fecha: targetDate });
    if (!validation.success) {
      logger.warn('Validation failed for entry data', validation.errors.issues, 'Validation');
      // Continuar de todas formas, pero loguear el warning
    }

    // 1. Persistir y Encolar Atómicamente (TASK-P0-004)
    await db.transaction('rw', [db.entries, db.syncQueue], async () => {
      const existing = await db.entries.where('fecha').equals(targetDate).first();
      if (existing) {
        await db.entries.update(existing.id!, data);
      } else {
        await db.entries.add({
          ...data,
          fecha: targetDate,
          ejerciciosCompletados: [],
          ejerciciosCarga: {},
          ejerciciosEsfuerzo: {},
          ejerciciosNotas: {},
          comentarios: ''
        } as Entry);
      }

      const updatedLocal = await db.entries.where('fecha').equals(targetDate).first();
      if (updatedLocal) {
        const supabaseData = mapToSupabase(updatedLocal);
        await enqueueSync('upsert', 'entries', supabaseData);
      }
    });
  };

  const getCinturaTrend = () => {
    if (entries.length < 2) return null;
    const current = entries[0].cintura;
    const previous = entries[1].cintura;
    return current < previous ? "¡La panza se está achatando! 📉" : null;
  };

  return {
    entries,
    todayEntry,
    lastWeights: lastWeightsData.weights,
    suggestedWeights: lastWeightsData.suggestions,
    streak,
    avgWater,
    recoveryScore,
    loading: false,
    addOrUpdateEntry,
    getCinturaTrend,
    updateEntry: async (id: number, data: Partial<Entry>) => {
      await db.transaction('rw', [db.entries, db.syncQueue], async () => {
        await db.entries.update(id, data);
        const updated = await db.entries.get(id);
        if (updated) {
          await enqueueSync('upsert', 'entries', mapToSupabase(updated));
        }
      });
    },
    deleteEntry: async (id: number) => {
      await db.transaction('rw', [db.entries, db.syncQueue], async () => {
        const entry = await db.entries.get(id);
        await db.entries.delete(id);
        if (entry) {
          await enqueueSync('delete', 'entries', { fecha: entry.fecha });
        }
      });
    },
    exportData: async () => {
      const allEntries = await db.entries.toArray();
      const dataStr = JSON.stringify(allEntries, null, 2);
      const blob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `fitness_backup_${format(new Date(), 'yyyy-MM-dd')}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };
};
