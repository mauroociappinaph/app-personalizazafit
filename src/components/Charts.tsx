import React, { useState } from 'react';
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
  Filler,
} from 'chart.js';
import { Line, Chart } from 'react-chartjs-2';
import { useFitnessData } from '../hooks/useFitnessData';
import { type Entry } from '../db/database';
import { Camera, Activity, Zap, TrendingDown, Trash2, Edit2, X, Check, Moon } from 'lucide-react';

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

const SeccionVisual: React.FC = () => {
  const { entries, deleteEntry, updateEntry } = useFitnessData();
  const [activeChart, setActiveChart] = useState<'evolution' | 'activity' | 'biofeedback' | 'performance'>('evolution');
  const [editingEntry, setEditingEntry] = useState<Entry | null>(null);

  const labels = [...entries].reverse().map(e => e.fecha);

  // Data Evolución (Peso vs Cintura)
  const evolutionData = {
    labels,
    datasets: [
      {
        label: 'Peso (kg)',
        data: [...entries].reverse().map(e => e.peso),
        borderColor: '#4facfe',
        backgroundColor: 'rgba(79, 172, 254, 0.1)',
        fill: true,
        tension: 0.4,
        yAxisID: 'y',
      },
      {
        label: 'Cintura (cm)',
        data: [...entries].reverse().map(e => e.cintura),
        borderColor: '#00f2fe',
        backgroundColor: 'transparent',
        borderDash: [5, 5],
        pointStyle: 'rectRot',
        pointRadius: 6,
        tension: 0.4,
        yAxisID: 'y1',
      },
    ],
  };

  // Data Actividad (Pasos vs Calorías)
  const activityData = {
    labels,
    datasets: [
      {
        type: 'bar' as const,
        label: 'Pasos Totales',
        data: [...entries].reverse().map(e => e.pasosTotales || 0),
        backgroundColor: 'rgba(16, 185, 129, 0.5)',
        borderRadius: 8,
        yAxisID: 'y',
      },
      {
        type: 'line' as const,
        label: 'Calorías Activas',
        data: [...entries].reverse().map(e => e.caloriasReloj || 0),
        borderColor: '#f59e0b',
        borderWidth: 3,
        fill: false,
        tension: 0.3,
        yAxisID: 'y1',
      },
    ],
  };

  // Data Biofeedback (Sueño vs Estrés)
  const biofeedbackData = {
    labels,
    datasets: [
      {
        label: 'Calidad de Sueño (h)',
        data: [...entries].reverse().map(e => e.suenoHoras || 0),
        borderColor: '#a8ff78',
        backgroundColor: 'rgba(168, 255, 120, 0.1)',
        tension: 0.4,
        yAxisID: 'y',
      },
      {
        label: 'Nivel de Estrés (1-5)',
        data: [...entries].reverse().map(e => e.estresNivel || 0),
        borderColor: '#ff6b6b',
        borderDash: [5, 5],
        tension: 0.4,
        yAxisID: 'y1',
      },
    ],
  };

  // Data Rendimiento (RPE Promedio)
  const performanceData = {
    labels,
    datasets: [
      {
        type: 'bar' as const,
        label: 'Intensidad Percibida (RPE)',
        data: [...entries].reverse().map(e => {
          const values = Object.values(e.ejerciciosEsfuerzo || {});
          if(values.length === 0) return 0;
          const map: Record<string, number> = { 'Facil': 1, 'Medio': 2, 'Dificil': 3 };
          return values.reduce((acc, curr) => acc + map[curr], 0) / values.length;
        }),
        backgroundColor: 'rgba(245, 158, 11, 0.7)',
        borderRadius: 4,
      },
      {
        type: 'line' as const,
        label: 'Proteína Consumida (g)',
        data: [...entries].reverse().map(e => e.proteinaG || 0),
        borderColor: '#4facfe',
        yAxisID: 'y1',
      }
    ],
  };

  const commonOptions = {
    responsive: true,
    interaction: { mode: 'index' as const, intersect: false },
    scales: {
      y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8' } },
      y1: { position: 'right' as const, grid: { drawOnChartArea: false }, ticks: { color: '#94a3b8' } },
      x: { grid: { display: false }, ticks: { color: '#94a3b8' } }
    },
    plugins: { legend: { labels: { color: '#94a3b8' } } }
  };

  const getTitle = () => {
    switch(activeChart) {
      case 'evolution': return 'Tendencia: Peso vs Cintura';
      case 'activity': return 'Rendimiento: Pasos vs Calorías';
      case 'biofeedback': return 'Bienestar: Sueño vs Estrés';
      case 'performance': return 'Entrenamiento: Intensidad vs Proteína';
    }
  };

  const getIcon = () => {
    switch(activeChart) {
      case 'evolution': return <TrendingDown size={18} color="var(--primary)" />;
      case 'activity': return <Activity size={18} color="var(--primary)" />;
      case 'biofeedback': return <Moon size={18} color="#a8ff78" />;
      case 'performance': return <Zap size={18} color="#f59e0b" />;
    }
  };

  return (
    <div style={{ paddingBottom: '5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h2 className="gradient-text" style={{ fontSize: '1.8rem', fontWeight: 800 }}>C. Sección Visual y Análisis</h2>
        <div className="glass" style={{ display: 'flex', gap: '5px', padding: '5px' }}>
          {(['evolution', 'activity', 'biofeedback', 'performance'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveChart(tab)}
              style={{
                background: activeChart === tab ? 'var(--primary)' : 'transparent',
                fontSize: '0.7rem', padding: '8px 12px', textTransform: 'capitalize'
              }}
            >
              {tab === 'evolution' ? 'Evolución' : tab === 'activity' ? 'Actividad' : tab === 'biofeedback' ? 'Bienestar' : 'Rendimiento'}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))', gap: '2rem' }}>

        {/* Gráfico Principal */}
        <div className="glass" style={{ padding: '2rem' }}>
          <h4 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            {getIcon()}
            {getTitle()}
          </h4>
          {activeChart === 'evolution' && <Line data={evolutionData} options={commonOptions} />}
          {activeChart === 'activity' && <Chart type="bar" data={activityData} options={commonOptions} />}
          {activeChart === 'biofeedback' && <Line data={biofeedbackData} options={commonOptions} />}
          {activeChart === 'performance' && <Chart type="bar" data={performanceData} options={commonOptions} />}
        </div>

        {/* Resumen de Métricas de Salud */}
        <div className="glass" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Zap size={18} color="#f59e0b" /> Promedios y Salud (Últimos 7 días)
          </h4>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="glass" style={{ padding: '1rem', textAlign: 'center', background: 'rgba(255,255,255,0.02)' }}>
              <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>RITMO CARDÍACO</p>
              <p style={{ fontSize: '1.5rem', fontWeight: 800 }}>{entries[0]?.ritmoPromedio || '--'} <span style={{ fontSize: '0.8rem' }}>BPM</span></p>
            </div>
            <div className="glass" style={{ padding: '1rem', textAlign: 'center', background: 'rgba(255,255,255,0.02)' }}>
              <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>PASOS DAILY</p>
              <p style={{ fontSize: '1.5rem', fontWeight: 800 }}>{entries[0]?.pasosTotales || '--'}</p>
            </div>
          </div>

          <div className="glass" style={{ padding: '1.5rem', borderLeft: '4px solid #f59e0b' }}>
            <h5 style={{ fontSize: '0.9rem', marginBottom: '8px' }}>Galería de Transformación</h5>
             <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', height: '100px' }}>
                <div style={{ background: 'rgba(255,255,255,0.05)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Camera size={20} opacity={0.2} />
                </div>
                <div style={{ border: '1px dashed var(--border)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ fontSize: '0.7rem', opacity: 0.5 }}>+ Subir</span>
                </div>
             </div>
          </div>
        </div>
      </div>

      {/* Tabla Desglosada (Métricas Faltantes) */}
      <div className="glass" style={{ marginTop: '2rem', padding: '2rem', overflowX: 'auto' }}>
        <h4 style={{ marginBottom: '1.5rem' }}>Historial Detallado</h4>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
          <thead>
            <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--border)', color: 'var(--text-muted)' }}>
              <th style={{ padding: '12px' }}>Fecha</th>
              <th style={{ padding: '12px' }}>Peso</th>
              <th style={{ padding: '12px' }}>Cintura</th>
              <th style={{ padding: '12px' }}>Calorías</th>
              <th style={{ padding: '12px' }}>Reps</th>
              <th style={{ padding: '12px' }}>Minutos</th>
              <th style={{ padding: '12px' }}>Ritmo</th>
              <th style={{ padding: '12px' }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {entries.slice(0, 10).map(e => (
              <tr key={e.id} style={{ borderBottom: '1px solid var(--border)' }}>
                <td style={{ padding: '12px' }}>{e.fecha}</td>
                <td style={{ padding: '12px', fontWeight: 600 }}>{e.peso} kg</td>
                <td style={{ padding: '12px' }}>{e.cintura} cm</td>
                <td style={{ padding: '12px', color: '#f59e0b' }}>{e.caloriasReloj} kcal</td>
                <td style={{ padding: '12px' }}>{e.rutinaReps}</td>
                <td style={{ padding: '12px' }}>{e.caminataMinutos} min</td>
                <td style={{ padding: '12px' }}>{e.ritmoPromedio} bpm</td>
                <td style={{ padding: '12px', display: 'flex', gap: '8px' }}>
                  <button
                    onClick={() => setEditingEntry(e)}
                    style={{ background: 'rgba(79, 172, 254, 0.1)', color: 'var(--primary)', padding: '6px', borderRadius: '8px' }}
                  >
                    <Edit2 size={14} />
                  </button>
                  <button
                    onClick={() => e.id && deleteEntry(e.id)}
                    style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--error)', padding: '6px', borderRadius: '8px' }}
                  >
                    <Trash2 size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal de Edición */}
      {editingEntry && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
          background: 'rgba(0,0,0,0.8)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center',
          backdropFilter: 'blur(5px)'
        }}>
          <div className="glass" style={{ width: '90%', maxWidth: '500px', padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontWeight: 800 }}>Editar Registro: {editingEntry.fecha}</h3>
              <button onClick={() => setEditingEntry(null)} style={{ background: 'transparent', padding: '5px' }}>
                <X size={20} />
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Peso (kg)</label>
                <input
                  type="number" step="0.1"
                  value={editingEntry.peso}
                  onChange={e => setEditingEntry({...editingEntry, peso: parseFloat(e.target.value)})}
                />
              </div>
              <div>
                <label style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Cintura (cm)</label>
                <input
                  type="number"
                  value={editingEntry.cintura}
                  onChange={e => setEditingEntry({...editingEntry, cintura: parseFloat(e.target.value)})}
                />
              </div>
              <div>
                <label style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Calorías</label>
                <input
                  type="number"
                  value={editingEntry.caloriasReloj}
                  onChange={e => setEditingEntry({...editingEntry, caloriasReloj: parseInt(e.target.value)})}
                />
              </div>
              <div>
                <label style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Pasos</label>
                <input
                  type="number"
                  value={editingEntry.pasosTotales}
                  onChange={e => setEditingEntry({...editingEntry, pasosTotales: parseInt(e.target.value)})}
                />
              </div>
              <div>
                <label style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Reps Rutina</label>
                <input
                  type="number"
                  value={editingEntry.rutinaReps}
                  onChange={e => setEditingEntry({...editingEntry, rutinaReps: parseInt(e.target.value)})}
                />
              </div>
              <div>
                <label style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Minutos Caminata</label>
                <input
                  type="number"
                  value={editingEntry.caminataMinutos}
                  onChange={e => setEditingEntry({...editingEntry, caminataMinutos: parseInt(e.target.value)})}
                />
              </div>
            </div>

            <button
              onClick={async () => {
                if (editingEntry.id) {
                  await updateEntry(editingEntry.id, editingEntry);
                  setEditingEntry(null);
                }
              }}
              style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
            >
              <Check size={18} /> Guardar Cambios
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default SeccionVisual;
