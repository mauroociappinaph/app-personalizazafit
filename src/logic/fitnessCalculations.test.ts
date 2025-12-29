import { describe, it, expect } from 'vitest';
import { calculateStreak, calculateAvgWater, calculateRecoveryScore, calculateWeightSuggestion } from './fitnessCalculations';
import { format, subDays, startOfWeek } from 'date-fns';
import { type Entry } from '../db/database';

describe('fitnessCalculations', () => {
  const todayStr = format(new Date(), 'yyyy-MM-dd');
  const yesterdayStr = format(subDays(new Date(), 1), 'yyyy-MM-dd');
  const beforeYesterdayStr = format(subDays(new Date(), 2), 'yyyy-MM-dd');

  describe('calculateStreak', () => {
    it('debe devolver 0 si no hay entries', () => {
      expect(calculateStreak([])).toBe(0);
    });

    it('debe calcular racha de días seguidos', () => {
      const entries: Partial<Entry>[] = [
        { fecha: todayStr, aguaNivel: 2 },
        { fecha: yesterdayStr, rutinaFuerza: true },
        { fecha: beforeYesterdayStr, caminata50min: true }
      ];
      expect(calculateStreak(entries as Entry[])).toBe(3);
    });

    it('debe mantener racha si hoy no hay datos pero ayer sí', () => {
      const entries: Partial<Entry>[] = [
        { fecha: yesterdayStr, aguaNivel: 2 },
        { fecha: beforeYesterdayStr, rutinaFuerza: true }
      ];
      expect(calculateStreak(entries as Entry[])).toBe(2);
    });

    it('debe romper racha si falta un día intermedio', () => {
      const threeDaysAgoStr = format(subDays(new Date(), 3), 'yyyy-MM-dd');
      const entries: Partial<Entry>[] = [
        { fecha: todayStr, aguaNivel: 2 },
        { fecha: beforeYesterdayStr, rutinaFuerza: true },
        { fecha: threeDaysAgoStr, caminata50min: true }
      ];
      // Racha es de 1 (hoy), se rompe ayer.
      expect(calculateStreak(entries as Entry[])).toBe(1);
    });
  });

  describe('calculateAvgWater', () => {
    it('debe devolver "0" si no hay entries en la semana', () => {
      expect(calculateAvgWater([])).toBe("0");
    });

    it('debe calcular el promedio correctamente', () => {
      // Usamos fechas de la semana actual para asegurar que entren en el filtro
      const start = startOfWeek(new Date(), { weekStartsOn: 1 });
      const d1 = format(start, 'yyyy-MM-dd');
      const d2 = format(subDays(new Date(), 0), 'yyyy-MM-dd');

      const entries: Partial<Entry>[] = [
        { fecha: d1, aguaNivel: 2 },
        { fecha: d2, aguaNivel: 4 }
      ];
      expect(calculateAvgWater(entries as Entry[])).toBe("3.0");
    });
  });

  describe('calculateRecoveryScore', () => {
    it('debe devolver 50 por defecto si no hay entry', () => {
      expect(calculateRecoveryScore(undefined)).toBe(50);
    });

    it('debe sumar puntos por buen sueño y baja estres', () => {
      const entry: Partial<Entry> = {
          suenoHoras: 8,
          estresNivel: 1,
          nivelEnergia: 'Alta'
      };
      // 50 (base) + 20 (sueño) + 15 (estrés) + 15 (energía) = 100
      expect(calculateRecoveryScore(entry as Entry)).toBe(100);
    });

    it('debe restar puntos por mal sueño y alto estres', () => {
      const entry: Partial<Entry> = {
          suenoHoras: 5,
          estresNivel: 5,
          nivelEnergia: 'Baja'
      };
      // 50 (base) - 15 (sueño) - 15 (estrés) - 15 (energía) = 5
      expect(calculateRecoveryScore(entry as Entry)).toBe(5);
    });
  });

  describe('calculateWeightSuggestion', () => {
    it('debe sugerir subir +2kg si el esfuerzo fue Facil', () => {
      const result = calculateWeightSuggestion(100, 'Facil');
      expect(result?.weight).toBe(102);
      expect(result?.label).toContain('+2kg');
    });

    it('debe sugerir mantener si el esfuerzo fue Dificil', () => {
      const result = calculateWeightSuggestion(100, 'Dificil');
      expect(result?.weight).toBe(100);
      expect(result?.label).toContain('técnica');
    });

    it('debe sugerir mantener si el esfuerzo fue Medio', () => {
      const result = calculateWeightSuggestion(100, 'Medio');
      expect(result?.weight).toBe(100);
      expect(result?.label).toContain('peso');
    });

    it('debe devolver null si el peso es 0 o null', () => {
      expect(calculateWeightSuggestion(0)).toBeNull();
    });
  });
});
