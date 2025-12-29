import React, { useMemo } from 'react';
import { useFitnessData } from '../hooks/useFitnessData';
import { TrendingDown, Calendar, AlertCircle } from 'lucide-react';

const PrediccionMeta: React.FC = () => {
  const { entries } = useFitnessData();
  const targetWeight = 85;

  const prediction = useMemo(() => {
    // Tomar los últimos 21 días (3 semanas)
    const recentEntries = [...entries]
      .filter(e => e.peso > 0)
      .slice(0, 21)
      .reverse();

    if (recentEntries.length < 5) return null; // Necesitamos al menos 5 registros para ser algo serios

    // Regresión Lineal Simple: y = mx + b
    // x = tiempo (índice), y = peso
    const n = recentEntries.length;
    let sumX = 0;
    let sumY = 0;
    let sumXY = 0;
    let sumX2 = 0;

    recentEntries.forEach((entry, i) => {
      sumX += i;
      sumY += entry.peso;
      sumXY += i * entry.peso;
      sumX2 += i * i;
    });

    const numeratorM = (n * sumXY) - (sumX * sumY);
    const denominatorM = (n * sumX2) - (sumX * sumX);

    if (denominatorM === 0) return null;

    const m = numeratorM / denominatorM; // Pendiente (kg por día)
    const b = (sumY - m * sumX) / n; // Intercepto

    if (m >= 0) return { status: 'stalled', m }; // No hay pérdida o hay suba

    // Calcular días restantes para llegar a targetWeight
    // Detección de Estancamiento (10 días sin cambios significativos)
    const isStalled = n >= 10 && Math.abs(recentEntries[0].peso - recentEntries[n-1].peso) < 0.2;

    // targetWeight = m * x + b  =>  x = (targetWeight - b) / m
    const daysToTarget = (targetWeight - b) / m;
    const estimatedDate = new Date();
    estimatedDate.setDate(estimatedDate.getDate() + (daysToTarget - n));

    return {
      status: isStalled ? 'stalled' : 'active',
      m,
      daysRemaining: Math.ceil(daysToTarget - n),
      estimatedDate,
      isStalled
    };
  }, [entries]);

  if (!prediction) {
    return (
      <div className="glass" style={{ padding: '1.5rem', border: '1px solid var(--border)' }}>
        <p style={{ display: 'flex', alignItems: 'center', gap: '8px', opacity: 0.7 }}>
          <AlertCircle size={18} />
          Faltan datos (mínimo 5 registros de peso) para el análisis predictivo.
        </p>
      </div>
    );
  }

  return (
    <div className="glass" style={{
      padding: '2rem',
      border: '1px solid var(--primary)',
      background: 'linear-gradient(135deg, rgba(79, 172, 254, 0.1), transparent)'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
        <div>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '4px' }}>
            Predicción <span className="gradient-text">Meta 85kg</span>
          </h3>
          <p style={{ fontSize: '0.8rem', opacity: 0.7 }}>Basado en tu tendencia de las últimas 3 semanas</p>
        </div>
        <div style={{ padding: '8px', background: 'var(--primary)', borderRadius: '12px', boxShadow: '0 0 15px var(--primary-glow)' }}>
          <TrendingDown size={24} color="white" />
        </div>
      </div>

      {prediction.isStalled ? (
        <div style={{ padding: '1.2rem', borderRadius: '12px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid #ef4444', marginTop: '1rem' }}>
          <p style={{ fontWeight: 800, color: '#ef4444', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <AlertCircle size={18} /> METABOLIC REDLINE (Meseta Detectada)
          </p>
          <p style={{ fontSize: '0.85rem', lineHeight: '1.5' }}>
            <strong>Shock Plan:</strong> Mauro, detecto estancamiento de 10 días. Vamos a hacer un "Re-feed" de carbos hoy y mañana bajamos las grasas al mínimo. Aumentá 15 min el cardio nocturno.
          </p>
        </div>
      ) : prediction.status === 'active' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
            <span style={{ fontSize: '3rem', fontWeight: 800, lineHeight: 1 }}>{prediction.daysRemaining}</span>
            <span style={{ fontSize: '1.1rem', fontWeight: 600, opacity: 0.8 }}>días restantes</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="glass" style={{ padding: '1rem', background: 'rgba(255,255,255,0.03)' }}>
              <p style={{ fontSize: '0.7rem', opacity: 0.6, marginBottom: '4px' }}>FECHA ESTIMADA</p>
              <p style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Calendar size={14} color="var(--primary)" />
                {prediction.estimatedDate?.toLocaleDateString('es-ES', { day: 'numeric', month: 'long' })}
              </p>
            </div>
            <div className="glass" style={{ padding: '1rem', background: 'rgba(255,255,255,0.03)' }}>
              <p style={{ fontSize: '0.7rem', opacity: 0.6, marginBottom: '4px' }}>VELOCIDAD</p>
              <p style={{ fontWeight: 700, color: 'var(--success)' }}>
                {Math.abs(prediction.m * 7).toFixed(2)} kg / semana
              </p>
            </div>
          </div>

          <p style={{ fontSize: '0.85rem', lineHeight: '1.5', padding: '1rem', borderRadius: '8px', background: 'rgba(79, 172, 254, 0.05)', border: '1px solid rgba(79, 172, 254, 0.2)' }}>
            <strong>Coach IA:</strong> Vas a buen ritmo. Para asegurar la llegada en {prediction.daysRemaining} días, mantén el déficit y no falles a la caminata.
          </p>
        </div>
      ) : (
        <div style={{ padding: '1rem', borderRadius: '12px', background: 'rgba(255,107,107,0.1)', border: '1px solid rgba(255,107,107,0.2)' }}>
          <p style={{ fontWeight: 700, color: '#ff6b6b', marginBottom: '8px' }}>¡Ajuste Metabólico Requerido!</p>
          <p style={{ fontSize: '0.85rem', opacity: 0.9 }}>
            Tu peso se ha estancado o subido en los últimos días. El Coach IA sugiere reducir 200kcal de la cena y aumentar 15 min la caminata diaria para romper la meseta.
          </p>
        </div>
      )}
    </div>
  );
};

export default PrediccionMeta;
