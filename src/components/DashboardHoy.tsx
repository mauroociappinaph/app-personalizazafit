import { useFitnessData } from '../hooks/useFitnessData';
import { getRecoveryRecommendation } from '../logic/fitnessCalculations';
import {
  Droplets,
  CheckCircle2,
  Footprints,
  MessageSquare,
  Moon,
  Brain,
  Zap,
  GraduationCap,
  Scale,
  Flame,
  Info,
  Dumbbell,
  Coffee,
  Watch,
  Heart,
  Activity,
  Trash2,
  RotateCcw,
  ShieldAlert,
  Bell
} from 'lucide-react';
import { motion } from 'framer-motion';
import ChatComandos from './ChatComandos';
import PrediccionMeta from './PrediccionMeta';
import Logros from './Logros';

import { phases } from '../logic/routines';

const DashboardHoy: React.FC = () => {
  const { todayEntry, addOrUpdateEntry, streak, recoveryScore } = useFitnessData();

  const todayNameES = new Intl.DateTimeFormat('es-ES', { weekday: 'long' }).format(new Date()).toUpperCase();
  // Obtener la rutina de la Fase 1 (asumimos Mauro está en la 1 por ahora)
  const todayRoutine = phases[0].routine.find(r => r.day === todayNameES) || { focus: 'Descanso', exercises: ['Día de relax'] };

  const aguaActual = todayEntry?.aguaNivel || 0;
  const aguaObjetivo = 3;
  const percentage = (aguaActual / aguaObjetivo) * 100;
  const burnFat = todayEntry?.caminata50min && todayEntry?.cenaTipo === 'Limpia';

  const currentHour = new Date().getHours();
  const showReminder = currentHour >= 12 && (aguaActual === 0 || (todayEntry?.pasosTotales || 0) === 0);

  const handleAddWater = () => {
    addOrUpdateEntry({ aguaNivel: Math.min(aguaObjetivo, aguaActual + 0.5) });
  };

  const toggleTask = (field: 'rutinaFuerza' | 'caminata50min') => {
    addOrUpdateEntry({ [field]: !todayEntry?.[field] });
  };

  const eliteTips = [
    "Prioriza la proteína en la cena para reparar tejido muscular mientras dormís.",
    "Si dormiste menos de 6 horas, hoy evitá los récords personales (PRs) de fuerza.",
    "La caminata después de las pesas optimiza la quema de ácidos grasos libres.",
    "El cortisol alto por estrés bloquea la pérdida de grasa abdominal."
  ];
  const dailyTip = eliteTips[new Date().getDay() % eliteTips.length];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', marginBottom: '3rem' }}>

      {/* Header Info */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 className="gradient-text" style={{ fontSize: '2.5rem', fontWeight: 800 }}>Dashboard Hoy</h2>
          <p style={{ color: 'var(--text-muted)' }}>Mantenete enfocado en el objetivo 85kg.</p>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {todayEntry?.semanaDescarga && (
             <div className="glass shadow-neon" style={{ padding: '0.8rem 1rem', display: 'flex', alignItems: 'center', gap: '8px', border: '1px solid var(--success)', background: 'rgba(16, 185, 129, 0.1)' }}>
                <ShieldAlert className="animate-pulse" color="var(--success)" size={20} />
                <span style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--success)' }}>MODO DESCARGA</span>
             </div>
          )}
          <div className="glass" style={{ padding: '0.8rem 1.5rem', display: 'flex', alignItems: 'center', gap: '12px', border: '1px solid var(--primary)', background: 'linear-gradient(135deg, rgba(79, 172, 254, 0.1), transparent)' }}>
            <Flame color="#ff6b6b" fill="#ff6b6b" size={24} />
            <div>
              <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Días de Consistencia</p>
              <p style={{ fontSize: '1.2rem', fontWeight: 800 }}>{streak} Pt {streak < 5 ? '🌱' : '🔥'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Focus Mode - Jerarquía Dinámica */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass"
        style={{
          padding: '1.5rem',
          background: 'linear-gradient(135deg, rgba(79, 172, 254, 0.15), rgba(0, 242, 254, 0.05))',
          border: '1px solid rgba(79, 172, 254, 0.3)',
          borderRadius: '20px',
          display: 'flex',
          gap: '20px',
          alignItems: 'center',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <div style={{
          position: 'absolute', top: '-20px', right: '-20px', opacity: 0.1, transform: 'rotate(15deg)'
        }}>
          {currentHour < 12 ? <Coffee size={120} /> : currentHour < 19 ? <Dumbbell size={120} /> : <Moon size={120} />}
        </div>

        <div style={{
          width: '60px', height: '60px', borderRadius: '15px', background: 'var(--primary)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          boxShadow: '0 0 20px rgba(79, 172, 254, 0.4)'
        }}>
          {currentHour < 12 ? <Coffee size={30} color="white" /> : currentHour < 19 ? <Dumbbell size={30} color="white" /> : <Moon size={30} color="white" />}
        </div>

        <div style={{ flex: 1, zIndex: 1 }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 900, marginBottom: '5px' }}>
            {currentHour < 12 ? "Foco Mañana: Energía & Agua" : currentHour < 19 ? "Foco Tarde: Entrenamiento de Élite" : "Foco Noche: Recuperación Profunda"}
          </h3>
          <p style={{ fontSize: '0.85rem', opacity: 0.8, maxWidth: '80%' }}>
            {currentHour < 12
              ? "Arrancá con 2 vasos de agua y visualizá tu entrenamiento de hoy. La hidratación temprana activa tu metabolismo."
              : currentHour < 19
              ? "Es momento de darlo todo. No olvides registrar tus cargas para la sobrecarga progresiva."
              : "Priorizá una cena limpia y evitá pantallas 1h antes de dormir. La recuperación es donde ocurre el progreso."
            }
          </p>
        </div>

        <button
          onClick={() => {
            const el = document.getElementById('chat-input-focus');
            el?.focus();
          }}
          className="shadow-neon"
          style={{
            padding: '10px 20px', fontSize: '0.8rem', fontWeight: 800, borderRadius: '12px',
            background: 'var(--primary)', color: 'white', border: 'none'
          }}
        >
          {currentHour < 12 ? "Hidratar 💧" : currentHour < 19 ? "¡A Entrenar! 🏋️‍♂️" : "Relax 🧘‍♂️"}
        </button>
      </motion.div>

      {/* Grid de Widgets Principales */}

      {showReminder && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass shadow-neon"
          style={{
            padding: '1.2rem 1.5rem',
            background: 'linear-gradient(90deg, rgba(79, 172, 254, 0.1), rgba(0, 242, 254, 0.1))',
            border: '1px solid var(--primary)',
            borderRadius: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '15px'
          }}
        >
          <div style={{ background: 'var(--primary)', padding: '10px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Bell size={20} color="white" className="animate-bounce" />
          </div>
          <div style={{ flex: 1 }}>
            <h4 style={{ fontSize: '0.9rem', fontWeight: 800, marginBottom: '2px' }}>Check de Adherencia: ¡Media Mañana! ☀️</h4>
            <p style={{ fontSize: '0.8rem', opacity: 0.8 }}>
              {aguaActual === 0 && (todayEntry?.pasosTotales || 0) === 0
                ? "Mauro, todavía no registraste agua ni actividad. ¡Movéte un poco y hydrate!"
                : aguaActual === 0
                ? "Gran actividad, pero no te olvides del agua. ¡Tomá un vaso ahora!"
                : "Hidratación OK, ¡pero faltan los pasos de hoy! ¿Salimos a caminar?"}
            </p>
          </div>
          <button
            onClick={() => {
              const chatElement = document.getElementById('chat-input-focus');
              if (chatElement) chatElement.focus();
            }}
            style={{ padding: '8px 15px', fontSize: '0.75rem', fontWeight: 800, borderRadius: '10px' }}
          >
            Registrar 📝
          </button>
        </motion.div>
      )}

      {/* Grid de Widgets Principales */}
      {/* Recovery Score Section - NUEVO */}
      <div className="glass" style={{
        padding: '1.5rem',
        background: 'linear-gradient(135deg, rgba(255,255,255,0.02), rgba(255,255,255,0.05))',
        borderLeft: `5px solid ${getRecoveryRecommendation(recoveryScore).color}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '0.5rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{ position: 'relative', width: '60px', height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg style={{ position: 'absolute', width: '60px', height: '60px', transform: 'rotate(-90deg)' }}>
              <circle cx="30" cy="30" r="26" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="4" />
              <motion.circle
                cx="30" cy="30" r="26" fill="none"
                stroke={getRecoveryRecommendation(recoveryScore).color}
                strokeWidth="4"
                strokeDasharray="163"
                initial={{ strokeDashoffset: 163 }}
                animate={{ strokeDashoffset: 163 - (163 * recoveryScore) / 100 }}
              />
            </svg>
            <span style={{ fontSize: '1rem', fontWeight: 900 }}>{recoveryScore}%</span>
          </div>
          <div>
            <p style={{ fontSize: '0.7rem', fontWeight: 800, color: getRecoveryRecommendation(recoveryScore).color, letterSpacing: '1px' }}>
              RECOVERY: {getRecoveryRecommendation(recoveryScore).label}
            </p>
            <p style={{ fontSize: '0.85rem', opacity: 0.8, marginTop: '2px' }}>
              {getRecoveryRecommendation(recoveryScore).desc}
            </p>
          </div>
        </div>
        <div style={{ opacity: 0.3 }}>
          <Zap size={30} color={getRecoveryRecommendation(recoveryScore).color} />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        {/* Selector de Energía - Versión Compacta */}
        <div className="glass" style={{ padding: '1.2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <h3 style={{ fontSize: '0.85rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px', opacity: 0.8 }}>
            <Coffee size={16} color="var(--primary)" /> BATERÍA HOY
          </h3>
          <div style={{ display: 'flex', gap: '8px' }}>
            {(['Baja', 'Media', 'Alta'] as const).map(lvl => (
              <button
                key={lvl}
                onClick={() => addOrUpdateEntry({ nivelEnergia: lvl })}
                style={{
                  flex: 1, padding: '10px 0', borderRadius: '10px',
                  background: todayEntry?.nivelEnergia === lvl ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
                  border: 'none', color: todayEntry?.nivelEnergia === lvl ? 'white' : 'inherit',
                  fontWeight: 700, fontSize: '0.7rem', transition: 'all 0.2s'
                }}
              >
                {lvl === 'Baja' ? '🪫' : lvl === 'Media' ? '⚡' : '🔋'}
              </button>
            ))}
          </div>
        </div>

        {/* Registro de Comida - Versión Compacta */}
        <div className="glass" style={{ padding: '1.2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <h3 style={{ fontSize: '0.85rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px', opacity: 0.8 }}>
            <Scale size={16} color="var(--primary)" /> COMIDA
          </h3>
          <div style={{ display: 'flex', gap: '8px' }}>
            {(['Limpia', 'Moderada', 'Libre'] as const).map(tipo => (
              <button
                key={tipo}
                onClick={() => addOrUpdateEntry({ cenaTipo: tipo })}
                style={{
                  flex: 1, padding: '10px 0', borderRadius: '10px',
                  background: todayEntry?.cenaTipo === tipo ? (tipo === 'Limpia' ? 'var(--success)' : tipo === 'Moderada' ? '#f59e0b' : '#ef4444') : 'rgba(255,255,255,0.05)',
                  border: 'none', color: todayEntry?.cenaTipo === tipo ? 'white' : 'inherit',
                  fontWeight: 700, fontSize: '0.7rem', transition: 'all 0.2s'
                }}
              >
                {tipo === 'Limpia' ? '🥗' : tipo === 'Moderada' ? '⚖️' : '🍔'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {todayEntry?.nivelEnergia === 'Baja' && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass shadow-neon"
          style={{ fontSize: '0.85rem', color: '#f59e0b', fontWeight: 700, background: 'rgba(245, 158, 11, 0.1)', padding: '12px 1rem', borderRadius: '12px', borderLeft: '4px solid #f59e0b', display: 'flex', alignItems: 'center', gap: '12px' }}
        >
          <Info size={18} />
          Coach: "Hoy solo hacé 20 min de caminata y cumplí con la proteína. Descansá Mauro."
        </motion.div>
      )}

      {/* Widget Educación IA */}
      <div className="glass" style={{
        padding: '1.2rem',
        background: 'rgba(79, 172, 254, 0.05)',
        borderLeft: '4px solid var(--primary)',
        display: 'flex',
        alignItems: 'center',
        gap: '15px'
      }}>
        <div style={{ background: 'var(--primary)', padding: '10px', borderRadius: '12px' }}>
          <GraduationCap color="white" size={24} />
        </div>
        <div>
          <h4 style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '4px' }}>SABÍAS QUE...</h4>
          <p style={{ fontSize: '0.9rem', opacity: 0.9 }}>{dailyTip}</p>
        </div>
      </div>

      {/* Chat Conversacional - PRINCIPAL */}
      <div style={{ marginBottom: '1rem' }}>
        <h3 style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1rem' }}>
          <MessageSquare size={20} color="var(--primary)" /> Registro por Chat
        </h3>
        <ChatComandos />
      </div>

      {/* Widget de Predicción de Meta */}
      <PrediccionMeta />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>

        {/* Agua Circle */}
        <div className="glass" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1.5rem', textAlign: 'center' }}>
          <h3 style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Droplets size={20} color="var(--primary)" /> Hidratación
          </h3>

          <div style={{ position: 'relative', width: 160, height: 160 }}>
            <svg style={{ transform: 'rotate(-90deg)', width: '100%', height: '100%' }}>
              <circle
                cx="80" cy="80" r="70"
                fill="transparent"
                stroke="rgba(255,255,255,0.05)"
                strokeWidth="10"
              />
              <motion.circle
                cx="80" cy="80" r="70"
                fill="transparent"
                stroke="var(--primary)"
                strokeWidth="10"
                strokeDasharray="440"
                initial={{ strokeDashoffset: 440 }}
                animate={{ strokeDashoffset: 440 - (440 * Math.min(100, percentage)) / 100 }}
                transition={{ duration: 1 }}
                strokeLinecap="round"
              />
            </svg>
            <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <span style={{ fontSize: '2rem', fontWeight: 800 }}>{aguaActual}L</span>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>de {aguaObjetivo}L</span>
            </div>
          </div>

          <button onClick={handleAddWater} disabled={aguaActual >= aguaObjetivo} style={{ width: '100%' }}>
            +500ml
          </button>
        </div>

        {/* Tarjetas de Tareas */}
        <div className="glass" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <h3 style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CheckCircle2 size={20} color="var(--success)" /> Tareas del Día
          </h3>

          <div
            onClick={() => toggleTask('rutinaFuerza')}
            className="glass"
            style={{
              padding: '1rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              background: todayEntry?.rutinaFuerza ? 'rgba(16, 185, 129, 0.1)' : 'var(--card-bg)',
              borderColor: todayEntry?.rutinaFuerza ? 'var(--success)' : 'var(--border)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <Dumbbell size={20} color={todayEntry?.rutinaFuerza ? 'var(--success)' : 'var(--text-muted)'} />
              <div>
                <p style={{ fontWeight: 600 }}>Rutina de Fuerza</p>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Hoy: Abdominales</p>
              </div>
            </div>
            {todayEntry?.rutinaFuerza && <CheckCircle2 color="var(--success)" fill="var(--success)" stroke="#fff" size={24} />}
          </div>

          <div
            className="glass"
            style={{
              padding: '1.2rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem',
              background: todayEntry?.caminataMinutos && todayEntry.caminataMinutos >= 50 ? 'rgba(16, 185, 129, 0.1)' : 'var(--card-bg)',
              borderColor: todayEntry?.caminataMinutos && todayEntry.caminataMinutos >= 50 ? 'var(--success)' : 'var(--border)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Footprints size={20} color={todayEntry?.caminataMinutos ? 'var(--success)' : 'var(--text-muted)'} />
                <div>
                  <p style={{ fontWeight: 600 }}>Caminata Diaria</p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Meta: 50 min</p>
                </div>
              </div>
              {todayEntry?.caminataMinutos && todayEntry.caminataMinutos >= 50 ? (
                <CheckCircle2 color="var(--success)" fill="var(--success)" stroke="#fff" size={24} />
              ) : (
                <span style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--primary)' }}>{todayEntry?.caminataMinutos || 0} / 50m</span>
              )}
            </div>

            <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden' }}>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(100, ((todayEntry?.caminataMinutos || 0) / 50) * 100)}%` }}
                style={{ height: '100%', background: 'var(--success)' }}
              />
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              {[15, 30, 50].map(mins => (
                <button
                  key={mins}
                  onClick={() => addOrUpdateEntry({ caminataMinutos: mins, caminata50min: mins >= 50 })}
                  style={{
                    flex: 1,
                    padding: '8px',
                    fontSize: '0.7rem',
                    borderRadius: '8px',
                    background: todayEntry?.caminataMinutos === mins ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
                    border: 'none',
                    color: todayEntry?.caminataMinutos === mins ? 'white' : 'inherit',
                    fontWeight: 700
                  }}
                >
                  +{mins} min
                </button>
              ))}
              <button
                onClick={() => addOrUpdateEntry({ caminataMinutos: 0, caminata50min: false })}
                style={{ padding: '8px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: 'none' }}
              >
                <RotateCcw size={14} />
              </button>
            </div>
          </div>

          {/* Registro Detallado del Reloj - EDITABLE Y ELIMINABLE */}
          {(Number(todayEntry?.distanciaKm) > 0 ||
            Number(todayEntry?.frecuenciaCardiacaMedia) > 0 ||
            Number(todayEntry?.pasosTotales) > 0 ||
            Number(todayEntry?.caloriasReloj) > 0 ||
            Number(todayEntry?.velocidadMedia) > 0) && (
            <div className="glass" style={{
              padding: '1.2rem',
              background: 'rgba(79, 172, 254, 0.05)',
              border: '1px solid var(--primary)',
              borderRadius: '16px',
              position: 'relative'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1rem', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Watch size={18} color="var(--primary)" />
                  <h4 style={{ fontSize: '0.85rem', fontWeight: 800 }}>Métricas del Reloj</h4>
                </div>
                <button
                  onClick={() => addOrUpdateEntry({
                    distanciaKm: 0,
                    frecuenciaCardiacaMedia: 0,
                    pasosTotales: 0,
                    caloriasReloj: 0,
                    velocidadMedia: 0
                  })}
                  style={{ background: 'transparent', border: 'none', padding: '4px', cursor: 'pointer', opacity: 0.5 }}
                >
                  <Trash2 size={16} color="#ef4444" />
                </button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                {[
                  { icon: <Activity size={14} color="var(--primary)" />, label: 'Distancia', value: todayEntry?.distanciaKm, unit: 'km', field: 'distanciaKm' },
                  { icon: <Heart size={14} color="#ef4444" />, label: 'Pulse', value: todayEntry?.frecuenciaCardiacaMedia, unit: 'bpm', field: 'frecuenciaCardiacaMedia' },
                  { icon: <Flame size={14} color="#f59e0b" />, label: 'Calorías', value: todayEntry?.caloriasReloj, unit: 'kcal', field: 'caloriasReloj' },
                  { icon: <Footprints size={14} color="var(--success)" />, label: 'Pasos', value: todayEntry?.pasosTotales, unit: '', field: 'pasosTotales' },
                  { icon: <Zap size={14} color="#3b82f6" />, label: 'Velocidad', value: todayEntry?.velocidadMedia, unit: 'km/h', field: 'velocidadMedia' },
                ].filter(m => Number(m.value) > 0).map(m => (
                  <div key={m.field} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {m.icon}
                    <div style={{ flex: 1 }}>
                      <p style={{ fontSize: '0.65rem', opacity: 0.6 }}>{m.label}</p>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <input
                          type="number"
                          defaultValue={m.value}
                          onBlur={(e) => addOrUpdateEntry({ [m.field]: parseFloat(e.target.value) || 0 })}
                          style={{
                            background: 'transparent',
                            border: 'none',
                            borderBottom: '1px solid rgba(255,255,255,0.1)',
                            color: 'inherit',
                            fontSize: '0.9rem',
                            fontWeight: 700,
                            width: '50px',
                            outline: 'none',
                            padding: '0'
                          }}
                        />
                        <span style={{ fontSize: '0.7rem', opacity: 0.5 }}>{m.unit}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Registro de Comida se movió arriba por jerarquía visual */}

          {burnFat && (
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              style={{
                padding: '1rem',
                background: 'linear-gradient(45deg, #f59e0b, #ef4444)',
                borderRadius: '12px',
                color: 'white',
                textAlign: 'center',
                fontWeight: 700,
                boxShadow: '0 4px 15px rgba(239, 68, 68, 0.3)'
              }}
            >
              ¡Hoy quemaste grasa rebelde! 🔥
            </motion.div>
          )}
        </div>

        {/* Biofeedback: Sueño y Estrés */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div className="glass" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <h3 style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Scale size={20} color="var(--primary)" /> Macros & Biofeedback
            </h3>

            {/* Proteína */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                <span style={{ fontWeight: 700 }}>Proteína (Foco Músculo)</span>
                <span>{todayEntry?.proteinaG || 0}g / 160g</span>
              </div>
              <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(100, ((todayEntry?.proteinaG || 0) / 160) * 100)}%` }}
                  style={{ height: '100%', background: 'var(--success)' }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <p style={{ fontSize: '0.75rem', opacity: 0.6, display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <Moon size={14} /> Sueño (Horas)
                </p>
                <div style={{ display: 'flex', gap: '5px' }}>
                  {[6, 7, 8, 9].map(h => (
                    <button
                      key={h}
                      onClick={() => addOrUpdateEntry({ suenoHoras: h })}
                      style={{
                        flex: 1, padding: '8px 0', fontSize: '0.8rem',
                        background: todayEntry?.suenoHoras === h ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
                        border: 'none', borderRadius: '8px', color: todayEntry?.suenoHoras === h ? 'white' : 'inherit'
                      }}
                    >{h}h</button>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <p style={{ fontSize: '0.75rem', opacity: 0.6, display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <Brain size={14} /> Estrés (1-5)
                </p>
                <div style={{ display: 'flex', gap: '5px' }}>
                  {[1, 2, 3, 4, 5].map(lvl => (
                    <button
                      key={lvl}
                      onClick={() => addOrUpdateEntry({ estresNivel: lvl })}
                      style={{
                        flex: 1, padding: '8px 0', fontSize: '0.8rem',
                        background: todayEntry?.estresNivel === lvl ? (lvl > 3 ? '#ef4444' : 'var(--success)') : 'rgba(255,255,255,0.05)',
                        border: 'none', borderRadius: '8px', color: todayEntry?.estresNivel === lvl ? 'white' : 'inherit'
                      }}
                    >{lvl}</button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="glass" style={{ padding: '1.5rem', background: 'rgba(255,255,255,0.02)', borderLeft: '4px solid var(--primary)' }}>
        <h4 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Info size={18} color="var(--primary)" /> Referencia de Hoy ({todayNameES})
        </h4>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', fontSize: '0.9rem' }}>
          <div>
            <p style={{ fontWeight: 700, color: 'var(--primary)', marginBottom: '4px' }}>{todayRoutine.focus}:</p>
            {todayRoutine.exercises.map((ex, i) => (
              <p key={i}>{i + 1}. {ex}</p>
            ))}
            {todayRoutine.focus !== 'Descanso' && (
              <p style={{ marginTop: '4px', fontSize: '0.8rem', opacity: 0.7 }}>* Seguí el plan de Phase 1.</p>
            )}
          </div>
          <div>
            <p style={{ fontWeight: 700, color: 'var(--primary)', marginBottom: '4px' }}>Cardio:</p>
            <p>{todayRoutine.focus === 'Descanso' ? 'Caminata suave opcional.' : 'CAMINATA: 50 minutos (Obligatorio).'}</p>
          </div>
        </div>
      </div>

      {/* Sección de Logros */}
      <Logros />
    </div>
  );
};

export default DashboardHoy;
