import React from 'react';
import { motion } from 'framer-motion';
import { Calendar as CalendarIcon, Clock, Dumbbell, Zap, CheckCircle2 } from 'lucide-react';
import { format, startOfWeek, addDays, isSameDay } from 'date-fns';
import { es } from 'date-fns/locale';
import { useFitnessData } from '../hooks/useFitnessData';

import { phases } from '../logic/routines';

const RutinaSemanal: React.FC = () => {
  const { entries } = useFitnessData();
  const currentDay = format(new Date(), 'EEEE', { locale: es }).toUpperCase();

  // Usar la rutina de la Fase 1
  const startOfCurrWeek = startOfWeek(new Date(), { weekStartsOn: 1 });
  const weeklySchedule = phases[0].routine.map(item => ({
    ...item,
    icon: item.focus === 'Descanso' || item.focus === 'Descanso Activo' ? CalendarIcon : (item.focus === 'Piernas' || item.day === 'JUEVES' || item.focus === 'Brazos' ? Dumbbell : Zap)
  }));

  // Lógica de consistencia real
  const completedCount = entries.filter(e => e.rutinaFuerza || e.caminata50min).length;
  const consistencyPercent = entries.length > 0 ? Math.round((completedCount / entries.length) * 100) : 0;

  return (
    <div style={{ paddingBottom: '3rem' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '2.5rem', fontWeight: 800 }}>Tu <span className="gradient-text">Semana</span></h2>
        <p style={{ opacity: 0.7 }}>Visualiza tu progreso semanal y mantén la racha.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
        {weeklySchedule.map((item, idx) => {
          const isToday = item.day === currentDay;

          return (
            <motion.div
              key={idx}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.05 }}
              className="glass"
              style={{
                padding: '1.5rem',
                border: isToday ? '2px solid var(--primary)' : '1px solid var(--border)',
                background: isToday ? 'rgba(79, 172, 254, 0.05)' : 'rgba(255,255,255,0.02)',
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem'
              }}
            >
              {isToday && (
                <div style={{
                  position: 'absolute',
                  top: '-12px',
                  right: '20px',
                  background: 'var(--primary)',
                  color: 'white',
                  padding: '4px 12px',
                  borderRadius: '20px',
                  fontSize: '0.7rem',
                  fontWeight: 900,
                  boxShadow: '0 0 15px var(--primary-glow)'
                }}>
                  HOY
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <h3 style={{ fontSize: '0.8rem', fontWeight: 700, opacity: 0.5, letterSpacing: '1px' }}>{item.day}</h3>
                  <p style={{ fontSize: '1.2rem', fontWeight: 800, color: isToday ? 'var(--primary)' : 'inherit' }}>{item.focus}</p>
                </div>
                <div style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '12px',
                  background: isToday ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <item.icon size={20} color={isToday ? 'white' : 'var(--text-muted)'} />
                </div>
              </div>

              <div style={{ flex: 1 }}>
                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {item.exercises.map((ex, i) => (
                    <li key={i} style={{ fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '8px', opacity: 0.8 }}>
                      <div style={{ width: '4px', height: '4px', borderRadius: '50%', background: 'var(--primary)' }} />
                      {ex}
                    </li>
                  ))}
                </ul>
              </div>

              <div style={{
                marginTop: '1rem',
                paddingTop: '1rem',
                borderTop: '1px solid var(--border)',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '0.75rem',
                fontWeight: 600,
              }}>
                {(() => {
                  const dayDate = addDays(startOfCurrWeek, idx);
                  const entryForDay = entries.find(e => isSameDay(new Date(e.fecha), dayDate));
                  const isDone = entryForDay?.rutinaFuerza || (entryForDay?.ejerciciosCompletados && entryForDay.ejerciciosCompletados.length > 0);
                  const isTodayActive = isToday && !isDone;

                  if (isDone) return <><CheckCircle2 size={16} color="var(--success)" /> <span style={{ color: 'var(--success)' }}>Completado</span></>;
                  if (item.focus === 'Descanso' || item.focus === 'Descanso Activo') return <><CalendarIcon size={16} color="var(--text-muted)" /> <span style={{ color: 'var(--text-muted)' }}>Descanso</span></>;
                  if (isTodayActive) return <><Clock size={16} color="var(--primary)" /> <span style={{ color: 'var(--primary)' }}>En curso...</span></>;
                  return <><CalendarIcon size={16} color="var(--text-muted)" /> <span style={{ color: 'var(--text-muted)' }}>Pendiente</span></>;
                })()}
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="glass" style={{ marginTop: '2rem', padding: '2rem', display: 'flex', alignItems: 'center', gap: '20px' }}>
        <div style={{
          width: '60px',
          height: '60px',
          borderRadius: '50%',
          background: 'rgba(16, 185, 129, 0.1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          border: '1px solid var(--success)'
        }}>
          <Trophy size={30} color="var(--success)" />
        </div>
        <div>
          <h3 style={{ fontWeight: 800 }}>Consistencia Histórica</h3>
          <p style={{ opacity: 0.7, fontSize: '0.9rem' }}>Has completado objetivos en el {consistencyPercent}% de tus días registrados. ¡Sigue así!</p>
        </div>
        <button style={{ marginLeft: 'auto', background: 'var(--primary)', color: 'white', border: 'none', padding: '0.8rem 1.5rem', borderRadius: '12px', fontWeight: 700 }}>
          Ver Detalles
        </button>
      </div>
    </div>
  );
};

const Trophy = (props: any) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>
);

export default RutinaSemanal;
