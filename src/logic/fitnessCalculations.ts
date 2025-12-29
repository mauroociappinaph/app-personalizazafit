import { format, subDays, startOfWeek, endOfWeek, isWithinInterval } from 'date-fns';
import { type Entry } from '../db/database';

/**
 * Calcula la racha de consistencia basada en actividad o registro de datos.
 */
export const calculateStreak = (entries: Entry[]) => {
  let streak = 0;
  let checkDate = new Date();

  // Ordenar por fecha descendente
  const sorted = [...entries].sort((a, b) => b.fecha.localeCompare(a.fecha));

  for (let i = 0; i < 365; i++) {
    const dStr = format(checkDate, 'yyyy-MM-dd');
    const entry = sorted.find(e => e.fecha === dStr);

    if (entry) {
      const hasWork = entry.rutinaFuerza || entry.caminata50min || (entry.caminataMinutos && entry.caminataMinutos >= 15);
      const hasData = entry.aguaNivel > 0 || entry.peso > 0 || entry.estadoAnimo !== 3 || entry.nivelEnergia;

      if (hasWork || hasData) {
        streak += 1;
      } else if (i === 0) {
        // Hoy no hay nada aún, no cortamos racha
      } else {
        break;
      }
    } else {
      if (i === 0) {
        // Si hoy no hay registro, seguimos
      } else {
        break;
      }
    }
    checkDate = subDays(checkDate, 1);
  }
  return Math.floor(streak);
};

/**
 * Calcula el promedio de agua de la semana actual.
 */
export const calculateAvgWater = (entries: Entry[]) => {
  const today = new Date();
  const start = startOfWeek(today, { weekStartsOn: 1 });
  const end = endOfWeek(today, { weekStartsOn: 1 });

  const weekEntries = entries.filter(e => {
    const d = new Date(e.fecha + 'T00:00:00');
    return isWithinInterval(d, { start, end });
  });

  return weekEntries.length > 0
    ? (weekEntries.reduce((acc, curr) => acc + (curr.aguaNivel || 0), 0) / weekEntries.length).toFixed(1)
    : "0";
};

/**
 * Calcula un score de recuperación de 0 a 100 basado en biofeedback.
 */
export const calculateRecoveryScore = (entry?: Entry) => {
  if (!entry) return 50; // Neutral

  let score = 50;

  // Sueño (Peso: 40%) - Ideal 8h
  const sueno = entry.suenoHoras || 7;
  if (sueno >= 8) score += 20;
  else if (sueno >= 7) score += 10;
  else if (sueno < 6) score -= 15;

  // Estrés (Peso: 30%) - Ideal 1 o 2
  const estres = entry.estresNivel || 3;
  if (estres <= 2) score += 15;
  else if (estres >= 4) score -= 15;

  // Energía (Peso: 30%) - Ideal Alta
  const energia = entry.nivelEnergia || 'Media';
  if (energia === 'Alta') score += 15;
  else if (energia === 'Baja') score -= 15;

  return Math.min(100, Math.max(0, score));
};

/**
 * Provee una recomendación semántica basada en el recovery score.
 */
export const getRecoveryRecommendation = (score: number) => {
  if (score >= 85) return {
    label: "¡A POR TODO!",
    desc: "Cuerpo recuperado al máximo. Hoy es el día para buscar un nuevo PR.",
    color: "var(--success)"
  };
  if (score >= 65) return {
    label: "INTENSIDAD NORMAL",
    desc: "Nivel de recuperación óptimo. Seguí el plan al pie de la letra.",
    color: "var(--primary)"
  };
  if (score >= 40) return {
    label: "MANTENIMIENTO",
    desc: "Recuperación parcial. Bajá un poco las cargas y enfócate en técnica.",
    color: "#f59e0b"
  };
  return {
    label: "SESIÓN DE RECO",
    desc: "Fatiga alta detectada. Hoy hacé solo cardio suave o descanso activo.",
    color: "#ef4444"
  };
};
/**
 * Calcula la sugerencia de peso basada en el esfuerzo previo.
 */
export const calculateWeightSuggestion = (lastWeight: number, lastEffort?: 'Facil' | 'Medio' | 'Dificil') => {
  if (!lastWeight) return null;

  if (lastEffort === 'Facil') {
    return {
      weight: lastWeight + 2,
      label: "¡Subí +2kg! 🚀",
      color: "var(--success)"
    };
  }

  if (lastEffort === 'Dificil') {
    return {
      weight: lastWeight,
      label: "Mantené y pulí técnica ⚖️",
      color: "#f59e0b"
    };
  }

  return {
    weight: lastWeight,
    label: "Mantené el peso ✅",
    color: "var(--primary)"
  };
};
