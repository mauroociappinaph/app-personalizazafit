import React, { useState } from 'react';
import {
  Info,
  Check,
  X,
  Trophy,
  Zap,
  Target,
  Droplets,
  Timer,
  RotateCcw,
  MessageSquare,
  ShieldAlert
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useFitnessData } from '../hooks/useFitnessData';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { phases } from '../logic/routines';

interface ExerciseDetail {
  name: string;
  description: string;
  tips: string[];
}

const exerciseLibrary: Record<string, ExerciseDetail> = {
  'Sentadilla con Silla': { name: 'Sentadilla con Silla', description: 'Usa una silla como referencia para bajar.', tips: ['Mantén la espalda recta', 'No dejes que las rodillas pasen la punta de los pies'] },
  'Paso Atrás': { name: 'Paso Atrás', description: 'Estocada hacia atrás controlada.', tips: ['Baja hasta que la rodilla roce el suelo', 'Mira hacia adelante'] },
  'Puntillas': { name: 'Puntillas', description: 'Eleva los talones para trabajar gemelos.', tips: ['Hazlo lento', 'Mantén el equilibrio'] },
  'Giro Ruso': { name: 'Giro Ruso', description: 'Sentado, gira el torso de lado a lado.', tips: ['Mantén los pies elevados si puedes', 'Exhala en cada giro'] },
  'Rodillas al Pecho': { name: 'Rodillas al Pecho', description: 'Tumbado, lleva las rodillas hacia ti.', tips: ['Aprieta el abdomen bajo', 'No levantes la zona lumbar'] },
  'Plancha con Rodillas': { name: 'Plancha con Rodillas', description: 'Mantén el cuerpo recto apoyado en rodillas.', tips: ['Abdomen contraído', 'No hundas la cadera'] },
};

const PlanRutinas: React.FC = () => {
  const { todayEntry, lastWeights, suggestedWeights, addOrUpdateEntry } = useFitnessData();
  const [activePhase, setActivePhase] = useState<number>(1);
  const [selectedExercise, setSelectedExercise] = useState<ExerciseDetail | null>(null);

  const completedToday = todayEntry?.ejerciciosCompletados || [];


  const [restTime, setRestTime] = useState<number | null>(null);

  const adjustTimer = (seconds: number) => {
    setRestTime(prev => (prev !== null ? Math.max(0, prev + seconds) : null));
  };

  const startTimer = (seconds: number) => {
    setRestTime(seconds);
    const interval = setInterval(() => {
      setRestTime(prev => {
        if (prev === null || prev <= 1) {
          clearInterval(interval);
          return null;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const toggleExercise = async (exName: string, dayExercises: string[]) => {
    let newCompleted = [...completedToday];
    if (newCompleted.includes(exName)) {
      newCompleted = newCompleted.filter(name => name !== exName);
    } else {
      newCompleted.push(exName);
    }

    // Si se marca como hecho, activar timer
    if (!completedToday.includes(exName)) {
      startTimer(60);
    }

    // Verificar si todos los ejercicios del bloque proporcionado están hechos
    const allDone = dayExercises.every(ex => newCompleted.includes(ex));

    await addOrUpdateEntry({
      ejerciciosCompletados: newCompleted,
      rutinaFuerza: allDone
    });
  };

  const handleUpdateWeight = async (exName: string, weight: number) => {
    const currentWeights = todayEntry?.ejerciciosCarga || {};
    await addOrUpdateEntry({
      ejerciciosCarga: { ...currentWeights, [exName]: weight }
    });
  };

  const handleUpdateRPE = async (exName: string, rpe: 'Facil' | 'Medio' | 'Dificil') => {
    const currentRPE = todayEntry?.ejerciciosEsfuerzo || {};
    await addOrUpdateEntry({
      ejerciciosEsfuerzo: { ...currentRPE, [exName]: rpe }
    });
  };

  const handleUpdateNote = async (exName: string, note: string) => {
    const currentNotes = todayEntry?.ejerciciosNotas || {};
    await addOrUpdateEntry({
      ejerciciosNotas: { ...currentNotes, [exName]: note }
    });
  };

  const currentDayName = format(new Date(), 'EEEE', { locale: es }).toUpperCase();
  const currentPhase = phases[activePhase - 1];

  return (
    <div style={{ paddingBottom: '4rem' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h2 className="gradient-text" style={{ fontSize: '2.5rem', fontWeight: 800 }}>Plan de Rutinas</h2>
        <p style={{ color: 'var(--text-muted)' }}>Mantenete enfocado. Haz clic en el ejercicio para detalles o en el check para completar.</p>
      </div>

      {/* Deload Week Toggle - NUEVO */}
      <div
        className="glass"
        onClick={() => addOrUpdateEntry({ semanaDescarga: !todayEntry?.semanaDescarga })}
        style={{
          marginBottom: '2rem',
          padding: '1rem 1.5rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          cursor: 'pointer',
          background: todayEntry?.semanaDescarga ? 'rgba(16, 185, 129, 0.1)' : 'rgba(255,255,255,0.02)',
          border: `1px solid ${todayEntry?.semanaDescarga ? 'var(--success)' : 'var(--border)'}`,
          borderRadius: '16px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <ShieldAlert size={20} color={todayEntry?.semanaDescarga ? 'var(--success)' : 'var(--text-muted)'} />
          <div>
            <p style={{ fontWeight: 800, fontSize: '0.9rem' }}>MODO DESCARGA (DELOAD)</p>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {todayEntry?.semanaDescarga
                ? 'Activo: Recuperación estratégica. Bajamos volumen e intensidad.'
                : 'Inactivo: Entrenamiento regular de progresión.'}
            </p>
          </div>
        </div>
        <div style={{
          width: '44px',
          height: '24px',
          background: todayEntry?.semanaDescarga ? 'var(--success)' : 'rgba(255,255,255,0.1)',
          borderRadius: '20px',
          position: 'relative'
        }}>
          <motion.div
            animate={{ x: todayEntry?.semanaDescarga ? 22 : 2 }}
            style={{ width: '20px', height: '20px', background: 'white', borderRadius: '50%', position: 'absolute', top: '2px' }}
          />
        </div>
      </div>

      {/* Phase Selector */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
        {phases.map(p => (
          <button
            key={p.id}
            onClick={() => setActivePhase(p.id)}
            style={{
              background: activePhase === p.id ? p.color : 'rgba(255,255,255,0.05)',
              color: activePhase === p.id ? 'white' : 'var(--text-muted)',
              border: '1px solid ' + (activePhase === p.id ? p.color : 'var(--border)'),
              padding: '12px 24px',
              borderRadius: '12px',
              fontWeight: 700,
              fontSize: '0.9rem',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            Fase {p.id}
            <span style={{ fontSize: '0.6rem', opacity: 0.8 }}>{p.goal}</span>
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>

        {/* Goal & Rules Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="glass" style={{ padding: '1.5rem', borderLeft: `4px solid ${currentPhase.color}` }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '0.5rem' }}>
               <Trophy size={20} color={currentPhase.color} />
               <h3 style={{ fontSize: '1.2rem', fontWeight: 800 }}>{currentPhase.title}</h3>
            </div>
            <p style={{ fontSize: '0.9rem', color: currentPhase.color, fontWeight: 700, marginBottom: '1rem' }}>{currentPhase.subtitle}</p>
            <div className="glass" style={{ padding: '0.8rem', background: 'rgba(255,255,255,0.03)', marginBottom: '1rem' }}>
               <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Objetivo Principal</p>
               <p style={{ fontWeight: 700, letterSpacing: '0.5px' }}>{currentPhase.goal}</p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Droplets size={18} color="var(--primary)" />
                <span style={{ fontSize: '0.85rem' }}>Hidratación Estricta (3L+)</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Zap size={18} color="var(--primary)" />
                <span style={{ fontSize: '0.85rem' }}>Cardio Post-Entreno</span>
              </div>
            </div>
          </div>

          <div className="glass" style={{ padding: '1.5rem' }}>
            <h4 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Target size={18} color="var(--success)" /> Reglas de la Fase
            </h4>
            <ul style={{ listStyle: 'none', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              {todayEntry?.semanaDescarga ? (
                <>
                  <li style={{ marginBottom: '8px', display: 'flex', alignItems: 'start', gap: '8px', color: 'var(--success)', fontWeight: 700 }}>
                    <span>⚡</span> REDUCE SERIES: Haz solo 1 o 2 series por ejercicio.
                  </li>
                  <li style={{ marginBottom: '8px', display: 'flex', alignItems: 'start', gap: '8px', color: 'var(--success)', fontWeight: 700 }}>
                    <span>📉</span> BAJA INTENSIDAD: Usa un 20% menos de peso de lo habitual.
                  </li>
                  <li style={{ marginBottom: '8px', display: 'flex', alignItems: 'start', gap: '8px', color: 'var(--success)', fontWeight: 700 }}>
                    <span>🧘</span> PRIORIZA TÉCNICA: Movimientos lentos y controlados.
                  </li>
                </>
              ) : (
                currentPhase.rules.map((rule, idx) => (
                  <li key={idx} style={{ marginBottom: '8px', display: 'flex', alignItems: 'start', gap: '8px' }}>
                    <span style={{ color: 'var(--success)' }}>✓</span> {rule}
                  </li>
                ))
              )}
            </ul>
          </div>
        </div>

        {/* Weekly Calendar / Exercises */}
        <div className="glass" style={{ padding: '1.5rem' }}>
          <h4 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
             Calendario Semanal
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {currentPhase.routine.map((day, idx) => {
              const isToday = day.day === currentDayName || (day.day === 'LUNES' && currentDayName === 'MONDAY'); // Fallback simple para locale

              return (
                <div key={idx} style={{
                  padding: '1.2rem',
                  background: isToday ? 'rgba(79, 172, 254, 0.05)' : 'rgba(255,255,255,0.02)',
                  borderRadius: '16px',
                  border: `1px solid ${isToday ? 'var(--primary)' : 'var(--border)'}`,
                  position: 'relative',
                  overflow: 'hidden'
                }}>
                  {isToday && (
                    <div style={{ position: 'absolute', top: 0, right: 0, background: 'var(--primary)', color: 'white', padding: '2px 10px', fontSize: '0.6rem', fontWeight: 900 }}>
                      HOY
                    </div>
                  )}
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.8rem' }}>
                    <span style={{ fontWeight: 800, fontSize: '0.8rem', color: isToday ? 'var(--primary)' : 'var(--text-muted)' }}>{day.day}</span>
                    <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>{day.focus}</span>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {day.exercises.map((ex, i) => {
                      const isDone = completedToday.includes(ex);
                      return (
                        <div
                          key={i}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '8px 12px',
                            borderRadius: '10px',
                            background: isDone ? 'rgba(16, 185, 129, 0.1)' : 'transparent',
                            transition: 'all 0.3s ease'
                          }}
                        >
                          <span
                            onClick={() => setSelectedExercise(exerciseLibrary[ex] || { name: ex, description: 'Sin descripción aún.', tips: [] })}
                            style={{
                              fontSize: '0.9rem',
                              cursor: 'pointer',
                              textDecoration: isDone ? 'line-through' : 'none',
                              color: isDone ? 'var(--text-muted)' : 'var(--text)',
                              flex: 1
                            }}
                          >
                            {ex}
                          </span>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', alignItems: 'flex-end' }}>
                             <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                                <div style={{ display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.05)', borderRadius: '6px', padding: '0 8px' }}>
                                    <input
                                      type="number"
                                      placeholder="kg"
                                      value={todayEntry?.ejerciciosCarga?.[ex] || ''}
                                      onChange={(e) => handleUpdateWeight(ex, parseFloat(e.target.value))}
                                      style={{ width: '40px', background: 'transparent', border: 'none', padding: '4px 0', fontSize: '0.8rem', textAlign: 'center' }}
                                    />
                                    <span style={{ fontSize: '0.7rem', opacity: 0.5 }}>kg</span>
                                </div>
                                {lastWeights?.[ex] && (
                                   <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                                      <div style={{ fontSize: '0.65rem', opacity: 0.7, color: 'var(--primary)', fontWeight: 700 }}>
                                        Último: {lastWeights[ex]}kg
                                      </div>
                                      {suggestedWeights?.[ex] && (
                                        <div style={{
                                          fontSize: '0.65rem',
                                          color: suggestedWeights[ex].color,
                                          fontWeight: 800,
                                          background: 'rgba(255,255,255,0.05)',
                                          padding: '2px 4px',
                                          borderRadius: '4px',
                                          marginTop: '2px'
                                        }}>
                                          {suggestedWeights[ex].label} (Sug: {suggestedWeights[ex].weight}kg)
                                        </div>
                                      )}
                                   </div>
                                 )}
                                <button
                                  onClick={() => toggleExercise(ex, day.exercises)}
                                  style={{
                                    width: '24px',
                                    height: '24px',
                                    borderRadius: '6px',
                                    padding: 0,
                                    background: isDone ? 'var(--success)' : 'rgba(255,255,255,0.1)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                  }}
                                >
                                  {isDone && <Check size={16} color="white" />}
                                </button>
                             </div>

                             {/* RPE y Notas */}
                             <div style={{ display: 'flex', gap: '5px' }}>
                                {(['Facil', 'Medio', 'Dificil'] as const).map(lvl => (
                                  <button
                                    key={lvl}
                                    onClick={() => handleUpdateRPE(ex, lvl)}
                                    style={{
                                      fontSize: '0.6rem',
                                      padding: '2px 6px',
                                      borderRadius: '4px',
                                      background: todayEntry?.ejerciciosEsfuerzo?.[ex] === lvl
                                        ? (lvl === 'Dificil' ? '#ef4444' : lvl === 'Medio' ? 'var(--primary)' : 'var(--success)')
                                        : 'rgba(255,255,255,0.05)',
                                      border: 'none',
                                      color: todayEntry?.ejerciciosEsfuerzo?.[ex] === lvl ? 'white' : 'inherit'
                                    }}
                                  >
                                    {lvl}
                                  </button>
                                ))}
                             </div>
                             <div style={{ display: 'flex', alignItems: 'center', gap: '5px', width: '100%' }}>
                                <MessageSquare size={12} opacity={0.5} />
                                <input
                                  placeholder="Notas técnica..."
                                  value={todayEntry?.ejerciciosNotas?.[ex] || ''}
                                  onChange={(e) => handleUpdateNote(ex, e.target.value)}
                                  style={{ width: '120px', background: 'transparent', border: 'none', borderBottom: '1px solid var(--border)', fontSize: '0.7rem', padding: '2px 0' }}
                                />
                             </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Floating Timer */}
      <AnimatePresence>
        {restTime !== null && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            style={{
              position: 'fixed',
              bottom: '30px',
              right: '30px',
              zIndex: 100,
              display: 'flex',
              alignItems: 'center',
              gap: '15px',
              padding: '1rem 1.5rem',
              background: 'rgba(0,0,0,0.8)',
              backdropFilter: 'blur(20px)',
              borderRadius: '20px',
              border: '1px solid var(--primary)',
              boxShadow: '0 10px 40px rgba(0,0,0,0.5), 0 0 20px var(--primary-glow)',
            }}
          >
            <div style={{ position: 'relative', width: '45px', height: '45px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Timer size={24} color="var(--primary)" />
                <svg style={{ position: 'absolute', top: 0, left: 0, width: '45px', height: '45px', transform: 'rotate(-90deg)' }}>
                  <circle
                    cx="22.5" cy="22.5" r="20"
                    fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="3"
                  />
                  <motion.circle
                    cx="22.5" cy="22.5" r="20"
                    fill="none" stroke="var(--primary)" strokeWidth="3"
                    strokeDasharray="126"
                    initial={{ strokeDashoffset: 126 }}
                    animate={{ strokeDashoffset: 126 - (126 * restTime) / 60 }}
                  />
                </svg>
            </div>
            <div>
              <p style={{ fontSize: '0.65rem', fontWeight: 900, opacity: 0.5, letterSpacing: '1px' }}>DESCANSO</p>
              <p style={{ fontSize: '1.5rem', fontWeight: 900, fontFamily: 'monospace' }}>{restTime}s</p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
               <button
                onClick={() => adjustTimer(30)}
                style={{ fontSize: '0.6rem', padding: '2px 6px', background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '4px' }}
               >+30s</button>
               <button
                onClick={() => adjustTimer(-10)}
                style={{ fontSize: '0.6rem', padding: '2px 6px', background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '4px' }}
               >-10s</button>
            </div>
            <button
              onClick={() => setRestTime(null)}
              style={{ padding: '8px', background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '10px' }}
            >
              <RotateCcw size={18} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Exercise Detail Modal */}
      <AnimatePresence>
        {selectedExercise && (
          <div style={{
            position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
            background: 'rgba(0,0,0,0.85)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center',
            backdropFilter: 'blur(8px)'
          }}>
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="glass"
              style={{ width: '90%', maxWidth: '450px', padding: '2rem', border: '1px solid var(--primary)' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h3 style={{ fontSize: '1.4rem', fontWeight: 800 }} className="gradient-text">{selectedExercise.name}</h3>
                <button onClick={() => setSelectedExercise(null)} style={{ background: 'transparent', padding: '5px' }}>
                  <X size={20} />
                </button>
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                 <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: '1.6' }}>{selectedExercise.description}</p>
              </div>

              {selectedExercise.tips.length > 0 && (
                <div className="glass" style={{ padding: '1rem', background: 'rgba(79, 172, 254, 0.05)' }}>
                  <h4 style={{ fontSize: '0.8rem', fontWeight: 800, marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <Info size={14} color="var(--primary)" /> TIPS PROFESIONALES
                  </h4>
                  <ul style={{ listStyle: 'none', fontSize: '0.85rem' }}>
                    {selectedExercise.tips.map((tip, idx) => (
                      <li key={idx} style={{ marginBottom: '5px', display: 'flex', gap: '8px' }}>
                        <span style={{ color: 'var(--primary)' }}>•</span> {tip}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <button
                onClick={() => setSelectedExercise(null)}
                style={{ width: '100%', marginTop: '2rem' }}
              >
                Entendido
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default PlanRutinas;
