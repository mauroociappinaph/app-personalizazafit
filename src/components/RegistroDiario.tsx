import React, { useState, useEffect } from 'react';
import { useFitnessData } from '../hooks/useFitnessData';
import {
  Scale,
  Ruler,
  Utensils,
  Smile,
  Save,
  TrendingDown
} from 'lucide-react';

const RegistroMedicion: React.FC = () => {
  const { todayEntry, addOrUpdateEntry, getCinturaTrend } = useFitnessData();

  const [formData, setFormData] = useState({
    peso: '',
    cintura: '',
    cenaTipo: 'Limpia' as 'Limpia' | 'Moderada' | 'Libre',
    estadoAnimo: 3,
    comentarios: ''
  });

  useEffect(() => {
    if (todayEntry) {
      setFormData({
        peso: todayEntry.peso.toString(),
        cintura: todayEntry.cintura.toString(),
        cenaTipo: todayEntry.cenaTipo || 'Limpia',
        estadoAnimo: todayEntry.estadoAnimo,
        comentarios: todayEntry.comentarios
      });
    }
  }, [todayEntry]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addOrUpdateEntry({
      peso: parseFloat(formData.peso) || 0,
      cintura: parseFloat(formData.cintura) || 0,
      cenaTipo: formData.cenaTipo,
      estadoAnimo: formData.estadoAnimo,
      comentarios: formData.comentarios
    });
  };

  const trend = getCinturaTrend();

  return (
    <div style={{ marginBottom: '3rem' }}>
      <h2 className="gradient-text" style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '1.5rem' }}>B. Formulario de Medición</h2>

      <form onSubmit={handleSubmit} className="glass" style={{ padding: '2rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem' }} role="group" aria-label="Formulario de medición diaria" aria-pressed="false">

        {/* Métricas Físicas */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', color: 'var(--text-muted)' }}>
              <Scale size={18} /> Peso Actual (kg)
            </label>
            <input
              type="text"
              value={formData.peso}
              onChange={e => setFormData({ ...formData, peso: e.target.value })}
              placeholder="Ej: 95.9"
            />
          </div>
          <div>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', color: 'var(--text-muted)' }}>
              <Ruler size={18} /> Cintura al Ombligo (cm)
            </label>
            <input
              type="text"
              value={formData.cintura}
              onChange={e => setFormData({ ...formData, cintura: e.target.value })}
              placeholder="Ej: 100.5"
            />
            {trend && (
              <p style={{ marginTop: '8px', color: 'var(--success)', fontSize: '0.85rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                <TrendingDown size={14} /> {trend}
              </p>
            )}
          </div>
        </div>

        {/* Alimentación y Ánimo */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', color: 'var(--text-muted)' }}>
              <Utensils size={18} /> Tipo de Cena
            </label>
            <div style={{ display: 'flex', gap: '10px' }}>
              {(['Limpia', 'Moderada', 'Libre'] as const).map(tipo => (
                <button
                  key={tipo}
                  type="button"
                  onClick={() => setFormData({ ...formData, cenaTipo: tipo })}
                  style={{
                    flex: 1,
                    padding: '10px 0',
                    borderRadius: '10px',
                    background: formData.cenaTipo === tipo ? (tipo === 'Limpia' ? 'var(--success)' : tipo === 'Moderada' ? '#f59e0b' : '#ef4444') : 'rgba(255,255,255,0.05)',
                    border: 'none',
                    color: formData.cenaTipo === tipo ? 'white' : 'inherit',
                    fontWeight: 700,
                    fontSize: '0.7rem',
                    transition: 'all 0.2s'
                  }}
                >
                  {tipo === 'Limpia' ? '🥗 Limpia' : tipo === 'Moderada' ? '⚖️ Moderada' : '🍔 Libre'}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label id="mood-label" style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', color: 'var(--text-muted)' }}>
              <Smile size={18} /> Estado de Ánimo
            </label>
            <div role="radiogroup" aria-labelledby="mood-label" style={{ display: 'flex', gap: '10px' }}>
              {[1, 2, 3, 4, 5].map(val => (
                <button
                  key={val}
                  type="button"
                  role="radio"
                  aria-label={val === 1 ? 'Muy triste' : val === 2 ? 'Triste' : val === 3 ? 'Neutral' : val === 4 ? 'Contento' : 'Muy contento'}
                  aria-checked={formData.estadoAnimo === val}
                  aria-pressed={formData.estadoAnimo === val}
                  onClick={() => setFormData({ ...formData, estadoAnimo: val })}
                  style={{
                    flex: 1,
                    background: formData.estadoAnimo === val ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
                    padding: '8px',
                    fontSize: '1.2rem',
                    border: '1px solid ' + (formData.estadoAnimo === val ? 'var(--primary)' : 'var(--border)')
                  }}
                >
                  {val === 1 && '😢'}
                  {val === 2 && '😕'}
                  {val === 3 && '😐'}
                  {val === 4 && '🙂'}
                  {val === 5 && '🤩'}
                </button>
              ))}
            </div>
          </div>

          <div>
            <textarea
              value={formData.comentarios}
              onChange={e => setFormData({ ...formData, comentarios: e.target.value })}
              placeholder="Notas del día (almuerzo, antojos...)"
              style={{ width: '100%', minHeight: '80px', background: 'rgba(15, 23, 42, 0.5)', border: '1px solid var(--border)', borderRadius: '12px', padding: '12px', color: 'white', resize: 'none' }}
            />
          </div>
        </div>

        <button type="submit" style={{ gridColumn: '1 / -1', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
          <Save size={20} /> Guardar Medición del Día
        </button>
      </form>
    </div>
  );
};

export default RegistroMedicion;
