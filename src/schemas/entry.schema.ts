import { z } from 'zod';

/**
 * Schema de validación para Entry de fitness usando Zod
 * Define tipos estrictos y validaciones para todos los campos
 */

// Enums para campos con valores fijos
export const CenaTipoSchema = z.enum(['Limpia', 'Moderada', 'Libre']);
export const NivelEnergiaSchema = z.enum(['Baja', 'Media', 'Alta']);
export const EsfuerzoSchema = z.enum(['Facil', 'Medio', 'Dificil']);

// Schema para los campos de ejercicios
export const EjerciciosCargaSchema = z.record(z.string(), z.number().nonnegative());
export const EjerciciosEsfuerzoSchema = z.record(z.string(), EsfuerzoSchema);
export const EjerciciosNotasSchema = z.record(z.string(), z.string());

// Schema principal de Entry
export const EntrySchema = z.object({
  // ID (opcional en creación, presente en actualización)
  id: z.number().optional(),

  // Fecha obligatoria en formato YYYY-MM-DD
  fecha: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Formato de fecha inválido. Usar YYYY-MM-DD'),

  // Métricas Corporales
  peso: z.number().min(30, 'Peso mínimo 30kg').max(300, 'Peso máximo 300kg').default(0),
  cintura: z.number().min(40, 'Cintura mínima 40cm').max(200, 'Cintura máxima 200cm').default(0),
  grasaCorporal: z.number().min(1).max(60).optional(),

  // Actividad Física
  rutinaFuerza: z.boolean().default(false),
  rutinaReps: z.number().nonnegative().default(0),
  caminata50min: z.boolean().default(false),
  caminataMinutos: z.number().nonnegative().max(480, 'Máximo 8 horas').default(0),
  pasosTotales: z.number().nonnegative().max(100000, 'Máximo 100k pasos').default(0),
  distanciaKm: z.number().nonnegative().max(100, 'Máximo 100km').optional(),
  caloriasReloj: z.number().nonnegative().max(10000, 'Máximo 10k calorías').default(0),
  semanaDescarga: z.boolean().optional(),

  // Métricas del Reloj
  frecuenciaCardiacaMedia: z.number().min(30).max(220).optional(),
  frecuenciaCardiacaMax: z.number().min(30).max(250).optional(),
  velocidadMedia: z.number().nonnegative().max(50).optional(),
  cadenciaMedia: z.number().nonnegative().max(300).optional(),
  ritmoPromedio: z.number().nonnegative().default(0),
  vo2Max: z.number().min(10).max(100).optional(),

  // Alimentación
  cenaTipo: CenaTipoSchema.optional(),
  proteinaG: z.number().nonnegative().max(500, 'Máximo 500g proteína').optional(),
  aguaNivel: z.number().min(0, 'Mínimo 0L').max(10, 'Máximo 10L').default(0),

  // Biofeedback
  estadoAnimo: z.number().min(1, 'Mínimo 1').max(5, 'Máximo 5').default(3),
  suenoHoras: z.number().min(0).max(24).optional(),
  estresNivel: z.number().min(1).max(5).optional(),
  nivelEnergia: NivelEnergiaSchema.optional(),

  // Otros
  comentarios: z.string().max(1000, 'Máximo 1000 caracteres').default(''),
  ejerciciosCompletados: z.array(z.string()).default([]),
  ejerciciosCarga: EjerciciosCargaSchema.optional(),
  ejerciciosEsfuerzo: EjerciciosEsfuerzoSchema.optional(),
  ejerciciosNotas: EjerciciosNotasSchema.optional(),
  fotoUrl: z.string().url().optional().or(z.literal('')),
});

// Schema para crear un nuevo entry (sin id)
export const CreateEntrySchema = EntrySchema.omit({ id: true });

// Schema para actualizar un entry (todos opcional excepto fecha)
export const UpdateEntrySchema = EntrySchema.partial().required({ fecha: true });

// Schema parcial para updates incrementales
export const PartialEntrySchema = EntrySchema.partial();

// Tipos derivados de los schemas
export type Entry = z.infer<typeof EntrySchema>;
export type CreateEntry = z.infer<typeof CreateEntrySchema>;
export type UpdateEntry = z.infer<typeof UpdateEntrySchema>;
export type PartialEntry = z.infer<typeof PartialEntrySchema>;
export type CenaTipo = z.infer<typeof CenaTipoSchema>;
export type NivelEnergia = z.infer<typeof NivelEnergiaSchema>;
export type Esfuerzo = z.infer<typeof EsfuerzoSchema>;

/**
 * Valida un entry y retorna el resultado parseado o los errores
 */
export const validateEntry = (data: unknown): { success: true; data: Entry } | { success: false; errors: z.ZodError } => {
  const result = EntrySchema.safeParse(data);
  if (result.success) {
    return { success: true, data: result.data };
  }
  return { success: false, errors: result.error };
};

/**
 * Valida datos parciales para un update
 */
export const validatePartialEntry = (data: unknown): { success: true; data: PartialEntry } | { success: false; errors: z.ZodError } => {
  const result = PartialEntrySchema.safeParse(data);
  if (result.success) {
    return { success: true, data: result.data };
  }
  return { success: false, errors: result.error };
};

/**
 * Parsea y sanitiza datos de entry, retornando defaults para campos faltantes
 */
export const parseEntry = (data: unknown): Entry => {
  return EntrySchema.parse(data);
};

/**
 * Intenta parsear, retorna null si falla (útil para validación silenciosa)
 */
export const safeParseEntry = (data: unknown): Entry | null => {
  const result = EntrySchema.safeParse(data);
  return result.success ? result.data : null;
};

export default EntrySchema;
