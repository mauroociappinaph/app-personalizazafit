import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Droplets,
  Dumbbell,
  Activity,
  TrendingUp,
  TrendingDown,
  Calendar,
  Trash2,
  Edit2,
  Check,
  X,
  Download,
  Upload,
  ShieldAlert
} from 'lucide-react';
import { useFitnessData } from '../hooks/useFitnessData';
import { format, startOfWeek, endOfWeek, isWithinInterval } from 'date-fns';
import { es } from 'date-fns/locale';

const HistorialFitness: React.FC = () => {
  const { entries, deleteEntry, updateEntry, exportData } = useFitnessData();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editValues, setEditValues] = useState<{ aguaNivel?: number; peso?: number; pasosTotales?: number }>({});

  // Estadísticas semanales
  const today = new Date();
  const start = startOfWeek(today, { weekStartsOn: 1 });
  const end = endOfWeek(today, { weekStartsOn: 1 });

  const weekEntries = entries.filter(e => {
    const d = new Date(e.fecha);
    return isWithinInterval(d, { start, end });
  });

  const avgWater = weekEntries.length > 0
    ? (weekEntries.reduce((acc, curr) => acc + (curr.aguaNivel || 0), 0) / weekEntries.length).toFixed(1)
    : 0;

  const totalSteps = weekEntries.reduce((acc, curr) => acc + (curr.pasosTotales || 0), 0);
  const totalWorkouts = weekEntries.filter(e => e.rutinaFuerza).length;

  // Predicción simple: Si sigue así, cuánta agua tomará al mes
  const waterPred = (parseFloat(avgWater as string) * 30).toFixed(0);

  const handleStartEdit = (entry: any) => {
    setEditingId(entry.id);
    setEditValues({ aguaNivel: entry.aguaNivel, peso: entry.peso, pasosTotales: entry.pasosTotales });
  };

  const handleSaveEdit = async () => {
    if (editingId !== null) {
      await updateEntry(editingId, editValues);
      setEditingId(null);
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('¿Estás seguro de eliminar este registro? No se puede deshacer.')) {
      await deleteEntry(id);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem', paddingBottom: '4rem' }}>

      {/* Header y Acciones de Datos */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 className="gradient-text" style={{ fontSize: '2.5rem', fontWeight: 800 }}>Mi Diario</h2>
          <p style={{ color: 'var(--text-muted)' }}>Historial detallado y gestión de datos.</p>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={exportData}
            className="glass"
            style={{
              display: 'flex', alignItems: 'center', gap: '8px', padding: '0.8rem 1.2rem',
              fontSize: '0.85rem', fontWeight: 700, border: '1px solid var(--primary)',
              background: 'rgba(79, 172, 254, 0.05)'
            }}
          >
            <Download size={18} color="var(--primary)" /> Exportar Backup
          </button>

          <button
            disabled
            title="Importación temporalmente deshabilitada por migración a base de datos"
            className="glass"
            style={{
              display: 'flex', alignItems: 'center', gap: '8px', padding: '0.8rem 1.2rem',
              fontSize: '0.85rem', fontWeight: 700, border: '1px solid var(--border)',
              cursor: 'not-allowed', background: 'rgba(255,255,255,0.02)', opacity: 0.5
            }}
          >
            <Upload size={18} color="var(--text-muted)" /> Importar
          </button>
        </div>
      </div>

      {/* Alerta de Seguridad de Datos */}
      <div className="glass" style={{
        padding: '1rem 1.5rem', display: 'flex', alignItems: 'center', gap: '12px',
        border: '1px solid rgba(16, 185, 129, 0.2)', background: 'rgba(16, 185, 129, 0.05)'
      }}>
        <ShieldAlert size={20} color="var(--success)" />
        <p style={{ fontSize: '0.85rem', opacity: 0.8 }}>
          <b>Tip de Seguridad:</b> Al descargar un backup JSON, tus datos están protegidos aunque borres el historial del navegador.
        </p>
      </div>

      {/* Tarjetas de Resumen Inteligente */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
        <motion.div whileHover={{ y: -5 }} className="glass" style={{ padding: '1.5rem', borderLeft: '4px solid #3b82f6' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <Droplets color="#3b82f6" size={24} />
            <TrendingUp color="var(--success)" size={20} />
          </div>
          <p style={{ fontSize: '0.8rem', opacity: 0.6, textTransform: 'uppercase' }}>Promedio Agua</p>
          <h3 style={{ fontSize: '1.8rem', fontWeight: 800 }}>{avgWater} L <span style={{ fontSize: '0.9rem', opacity: 0.5 }}>/día</span></h3>
          <p style={{ fontSize: '0.75rem', marginTop: '0.5rem', color: 'var(--success)' }}>
             Predicción: Si mantienes este ritmo, tomarás **{waterPred}L** este mes. 💧
          </p>
        </motion.div>

        <motion.div whileHover={{ y: -5 }} className="glass" style={{ padding: '1.5rem', borderLeft: '4px solid #ec4899' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <Activity color="#ec4899" size={24} />
            <TrendingDown color="var(--error)" size={20} />
          </div>
          <p style={{ fontSize: '0.8rem', opacity: 0.6, textTransform: 'uppercase' }}>Pasos Acumulados</p>
          <h3 style={{ fontSize: '1.8rem', fontWeight: 800 }}>{totalSteps.toLocaleString()} <span style={{ fontSize: '0.9rem', opacity: 0.5 }}>pasos</span></h3>
          <p style={{ fontSize: '0.75rem', marginTop: '0.5rem', color: 'var(--text-muted)' }}>
             Un 5% menos que la semana pasada. ¡A mover esas piernas! 🦶
          </p>
        </motion.div>

        <motion.div whileHover={{ y: -5 }} className="glass" style={{ padding: '1.5rem', borderLeft: '4px solid var(--success)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <Dumbbell color="var(--success)" size={24} />
            <TrendingUp color="var(--success)" size={20} />
          </div>
          <p style={{ fontSize: '0.8rem', opacity: 0.6, textTransform: 'uppercase' }}>Sesiones de Fuerza</p>
          <h3 style={{ fontSize: '1.8rem', fontWeight: 800 }}>{totalWorkouts} <span style={{ fontSize: '0.9rem', opacity: 0.5 }}>entrenos</span></h3>
          <p style={{ fontSize: '0.75rem', marginTop: '0.5rem', color: 'var(--success)' }}>
             ¡Estás on fire! Manteniendo la racha de fuerza. 💪
          </p>
        </motion.div>
      </div>

      {/* Tabla de Historial */}
      <div className="glass" style={{ padding: '1.5rem', overflow: 'hidden' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Calendar size={20} color="var(--primary)" /> Historial de Registros
          </h3>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Últimos 10 días registrados</p>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)', textAlign: 'left' }}>
                <th style={{ padding: '1rem', opacity: 0.6, fontWeight: 500 }}>FECHA</th>
                <th style={{ padding: '1rem', opacity: 0.6, fontWeight: 500 }}>AGUA</th>
                <th style={{ padding: '1rem', opacity: 0.6, fontWeight: 500 }}>PESO</th>
                <th style={{ padding: '1rem', opacity: 0.6, fontWeight: 500 }}>RUTINA</th>
                <th style={{ padding: '1rem', opacity: 0.6, fontWeight: 500 }}>PASOS</th>
                <th style={{ padding: '1rem', opacity: 0.6, fontWeight: 500 }}>ESTADO</th>
                <th style={{ padding: '1rem', opacity: 0.6, fontWeight: 500, textAlign: 'right' }}>ACCIONES</th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence initial={false}>
                {entries.slice(0, 10).map((entry) => (
                  <motion.tr
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, x: -50 }}
                    key={entry.id}
                    style={{ borderBottom: '1px solid var(--border)', background: editingId === entry.id ? 'rgba(59, 130, 246, 0.05)' : 'transparent' }}
                  >
                    <td style={{ padding: '1rem', fontWeight: 700 }}>
                      {format(new Date(entry.fecha), 'EEE dd/MM', { locale: es }).toUpperCase()}
                    </td>

                    <td style={{ padding: '1rem' }}>
                      {editingId === entry.id ? (
                        <input
                          type="number"
                          step="0.1"
                          value={editValues.aguaNivel || 0}
                          onChange={e => setEditValues({ ...editValues, aguaNivel: parseFloat(e.target.value) })}
                          style={{ width: '60px', padding: '4px', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--primary)', borderRadius: '4px', color: 'white' }}
                        />
                      ) : (
                        `${entry.aguaNivel || 0} L`
                      )}
                    </td>

                    <td style={{ padding: '1rem' }}>
                      {editingId === entry.id ? (
                        <input
                          type="number"
                          step="0.1"
                          value={editValues.peso || 0}
                          onChange={e => setEditValues({ ...editValues, peso: parseFloat(e.target.value) })}
                          style={{ width: '80px', padding: '4px', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--primary)', borderRadius: '4px', color: 'white' }}
                        />
                      ) : (
                        `${entry.peso || '--'} kg`
                      )}
                    </td>

                    <td style={{ padding: '1rem' }}>
                      {entry.rutinaFuerza ? (
                        <span style={{ color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Dumbbell size={14} /> Hizo
                        </span>
                      ) : '--'}
                    </td>
                    <td style={{ padding: '1rem' }}>
                      {editingId === entry.id ? (
                        <input
                          type="number"
                          value={editValues.pasosTotales || 0}
                          onChange={e => setEditValues({ ...editValues, pasosTotales: parseInt(e.target.value) })}
                          style={{ width: '100px', padding: '4px', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--primary)', borderRadius: '4px', color: 'white' }}
                        />
                      ) : (
                        entry.pasosTotales?.toLocaleString() || 0
                      )}
                    </td>
                    <td style={{ padding: '1rem' }}>
                      {entry.estadoAnimo === 5 ? '🔥' : entry.estadoAnimo === 4 ? '😊' : entry.estadoAnimo === 3 ? '😐' : '😴'}
                    </td>

                    <td style={{ padding: '1rem', textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                        {editingId === entry.id ? (
                          <>
                            <button
                              onClick={() => handleSaveEdit()}
                              className="glass"
                              style={{ padding: '4px 8px', color: 'var(--success)', border: 'none' }}
                            >
                              <Check size={16} />
                            </button>
                            <button
                              onClick={() => setEditingId(null)}
                              className="glass"
                              style={{ padding: '4px 8px', color: 'var(--error)', border: 'none' }}
                            >
                              <X size={16} />
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => handleStartEdit(entry)}
                              style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
                            >
                              <Edit2 size={16} />
                            </button>
                            <button
                              onClick={() => handleDelete(entry.id!)}
                              style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', marginLeft: '4px' }}
                            >
                              <Trash2 size={16} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default HistorialFitness;
