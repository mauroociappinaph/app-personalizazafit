import React from 'react';
import { motion } from 'framer-motion';
import { Star, Trophy, Footprints } from 'lucide-react';
import { useFitnessData } from '../hooks/useFitnessData';

const Logros: React.FC = () => {
  const { streak, entries } = useFitnessData();

  const totalKm = entries.reduce((acc, curr) => acc + (curr.caminataMinutos * 0.08), 0); // Estimación 80m/min
  const totalReps = entries.reduce((acc, curr) => acc + (curr.rutinaReps || 0), 0);

  const milestones = [
    {
      id: 'streak_7',
      label: '7 Días de Fuego',
      desc: 'Mantén una racha de 7 días consistentes.',
      icon: FlameIcon,
      achieved: streak >= 7,
      color: '#ff6b6b'
    },
    {
      id: 'clean_10',
      label: 'Cena de Acero',
      desc: '10 cenas limpias registradas.',
      icon: Star,
      achieved: entries.filter(e => e.cenaTipo === 'Limpia').length >= 10,
      color: '#4facfe'
    },
    {
      id: 'km_100',
      label: 'Nómada del Asfalto',
      desc: '100km caminados en total.',
      icon: Footprints,
      achieved: totalKm >= 100,
      color: '#00f2fe'
    },
    {
      id: 'reps_1000',
      label: 'Titán de Hierro',
      desc: '1000 repeticiones de fuerza.',
      icon: DumbbellIcon,
      achieved: totalReps >= 1000,
      color: '#f9d423'
    },
    {
      id: 'goal_reached',
      label: 'Misión Cumplida',
      desc: 'Llegar a los 85kg.',
      icon: Trophy,
      achieved: entries.some(e => e.peso <= 85 && e.peso > 0),
      color: '#a8ff78'
    }
  ];

  return (
    <div style={{ marginTop: '4rem' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.8rem', fontWeight: 800 }}>Tus <span className="gradient-text">Milestones</span></h2>
        <p style={{ opacity: 0.7 }}>Logros desbloqueados en tu camino a los 85kg.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1.5rem' }}>
        {milestones.map(m => (
          <motion.div
            key={m.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass"
            style={{
              padding: '1.5rem',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              gap: '12px',
              border: m.achieved ? `1px solid ${m.color}` : '1px solid var(--border)',
              background: m.achieved ? `${m.color}10` : 'transparent',
              boxShadow: m.achieved ? `0 0 20px ${m.color}20` : 'none',
              filter: m.achieved ? 'none' : 'grayscale(1)',
              opacity: m.achieved ? 1 : 0.5,
              transition: 'all 0.5s ease'
            }}
          >
            <div style={{
              width: '60px',
              height: '60px',
              borderRadius: '50%',
              background: m.achieved ? m.color : 'rgba(255,255,255,0.05)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: m.achieved ? `0 0 15px ${m.color}` : 'none'
            }}>
              <m.icon size={30} color={m.achieved ? 'white' : 'var(--text-muted)'} />
            </div>
            <div>
              <p style={{ fontWeight: 800, fontSize: '1rem', color: m.achieved ? m.color : 'inherit' }}>{m.label}</p>
              <p style={{ fontSize: '0.75rem', opacity: 0.6, marginTop: '4px' }}>{m.desc}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

// Helper icons because lucide names differ slightly or for consistency
const FlameIcon = (props: any) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>
);

const DumbbellIcon = (props: any) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6.5 6.5 11 11"/><path d="m21 21-1-1"/><path d="m3 3 1 1"/><path d="m18 22 4-4"/><path d="m2 6 4-4"/><path d="m3 10 7-7"/><path d="m14 21 7-7"/></svg>
);

export default Logros;
