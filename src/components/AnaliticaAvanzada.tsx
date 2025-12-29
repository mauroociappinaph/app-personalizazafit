import React, { useState, useEffect, useMemo } from 'react';
import { useFitnessData } from '../hooks/useFitnessData';
import { aiService } from '../logic/ai.service';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';
import { motion } from 'framer-motion';
import { TrendingDown, Brain, Zap, Calendar, Target } from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const AnaliticaAvanzada: React.FC = () => {
  const { entries } = useFitnessData();
  const [trends, setTrends] = useState<any>(null);
  const [loadingTrends, setLoadingTrends] = useState(false);

  useEffect(() => {
    const getTrends = async () => {
      // Bajar el umbral de 5 a 3 para que los datos reales de Mauro activen los insights
      if (entries.length >= 3) {
        setLoadingTrends(true);
        const result = await aiService.analyzeTrends(entries);
        setTrends(result);
        setLoadingTrends(false);
      }
    };
    getTrends();
  }, [entries.length]);

  // Datos para Gráfico de Peso
  const pesoData = useMemo(() => {
    const last30 = [...entries].reverse().slice(-30);
    return {
      labels: last30.map(e => e.fecha.split('-').slice(1).reverse().join('/')),
      datasets: [
        {
          label: 'Peso (kg)',
          data: last30.map(e => e.peso),
          borderColor: '#4facfe',
          backgroundColor: 'rgba(79, 172, 254, 0.1)',
          fill: true,
          tension: 0.4,
          pointRadius: 4,
          pointBackgroundColor: '#4facfe'
        }
      ]
    };
  }, [entries]);

  // Datos para Gráfico de Pasos
  const pasosData = useMemo(() => {
    const last7 = [...entries].reverse().slice(-7);
    return {
      labels: last7.map(e => e.fecha.split('-').slice(1).reverse().join('/')),
      datasets: [
        {
          label: 'Pasos',
          data: last7.map(e => e.pasosTotales),
          backgroundColor: 'rgba(0, 242, 254, 0.5)',
          borderRadius: 8
        }
      ]
    };
  }, [entries]);

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#1a1a1a',
        titleColor: '#4facfe',
        bodyColor: '#fff',
        borderColor: 'rgba(79, 172, 254, 0.3)',
        borderWidth: 1
      }
    },
    scales: {
      y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: 'rgba(255,255,255,0.5)' } },
      x: { grid: { display: false }, ticks: { color: 'rgba(255,255,255,0.5)' } }
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', paddingBottom: '3rem' }}>
      <header>
        <h2 className="gradient-text" style={{ fontSize: '2.5rem', fontWeight: 800 }}>Analítica Brain 2.0</h2>
        <p style={{ color: 'var(--text-muted)' }}>Análisis proactivo de tu evolución física.</p>
      </header>

      {/* Grid Superior: Predicciones & Fatiga */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="glass" style={{ padding: '1.5rem', borderLeft: '4px solid var(--primary)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1rem' }}>
            <Target color="var(--primary)" />
            <h4 style={{ fontWeight: 800 }}>Camino a 85kg 🔮</h4>
          </div>
          {loadingTrends ? <p className="animate-pulse">Calculando tendencia...</p> : (
            <div>
              <p style={{ fontSize: '1.2rem', fontWeight: 900, color: 'var(--text)' }}>{trends?.prediccionPeso || 'Sigue registrando para predecir'}</p>
              <p style={{ fontSize: '0.8rem', opacity: 0.6, marginTop: '5px' }}>Pronóstico basado en tu ritmo de pérdida actual.</p>
            </div>
          )}
        </motion.div>

        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }} className="glass" style={{ padding: '1.5rem', borderLeft: '4px solid #ff6b6b' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1rem' }}>
            <Zap color="#ff6b6b" />
            <h4 style={{ fontWeight: 800 }}>Riesgo de Fatiga ⚠️</h4>
          </div>
          {loadingTrends ? <p className="animate-pulse">Analizando biofeedback...</p> : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
              <div style={{ fontSize: '2rem', fontWeight: 900, color: trends?.riesgoFatiga > 3 ? '#ff6b6b' : 'var(--success)' }}>
                {trends?.riesgoFatiga || '-'}/5
              </div>
              <p style={{ fontSize: '0.8rem', opacity: 0.8 }}>{trends?.correlaciones || 'Sin datos suficientes para detectar patrones.'}</p>
            </div>
          )}
        </motion.div>
      </div>

      {/* Gráficos */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem' }}>
        <div className="glass" style={{ padding: '1.5rem' }}>
          <h4 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <TrendingDown size={18} color="var(--primary)" /> Evolución de Peso (30d)
          </h4>
          <Line data={pesoData} options={chartOptions} />
        </div>

        <div className="glass" style={{ padding: '1.5rem' }}>
          <h4 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Calendar size={18} color="var(--secondary)" /> Actividad Semanal (Pasos)
          </h4>
          <Bar data={pasosData} options={chartOptions} />
        </div>
      </div>

      {/* Insights de la IA */}
      <div className="glass shadow-neon" style={{ padding: '2rem', background: 'linear-gradient(135deg, rgba(79, 172, 254, 0.05), transparent)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '1.5rem' }}>
          <Brain color="var(--primary)" size={32} />
          <div>
            <h3 style={{ fontWeight: 900 }}>Insights del Coach IA</h3>
            <p style={{ fontSize: '0.8rem', opacity: 0.6 }}>Análisis profundo de tus patrones de comportamiento.</p>
          </div>
        </div>

        {loadingTrends ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            {[1, 2, 3].map(i => <div key={i} className="animate-pulse" style={{ height: '50px', background: 'rgba(255,255,255,0.05)', borderRadius: '10px' }} />)}
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '1rem' }}>
            {trends?.insights?.map((insight: string, idx: number) => (
              <motion.div
                key={idx}
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: idx * 0.1 }}
                style={{ display: 'flex', gap: '15px', padding: '1rem', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', alignItems: 'center', border: '1px solid rgba(255,255,255,0.05)' }}
              >
                <div style={{ color: 'var(--primary)', fontWeight: 900 }}>0{idx + 1}</div>
                <p style={{ fontSize: '0.9rem', lineHeight: '1.4' }}>{insight}</p>
              </motion.div>
            ))}
            {!trends && <p style={{ opacity: 0.5, textAlign: 'center' }}>Registra al menos 5 días para activar los insights personalizados.</p>}
          </div>
        )}
      </div>
    </div>
  );
};

export default AnaliticaAvanzada;
