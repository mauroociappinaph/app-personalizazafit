import React, { useEffect, useState } from 'react';
import { Watch, AlertCircle } from 'lucide-react';
import { useFitnessData } from '../hooks/useFitnessData';

const SincroReloj: React.FC = () => {
  const { todayEntry, addOrUpdateEntry } = useFitnessData();

  const [data, setData] = useState({
    ritmoBasal: 60,
    caloriasActivas: 500,
    vo2Max: 40,
  });

  useEffect(() => {
    if (todayEntry) {
      setData({
        ritmoBasal: todayEntry.frecuenciaCardiacaMedia || 60,
        caloriasActivas: todayEntry.caloriasReloj || 500,
        vo2Max: todayEntry.vo2Max || 40,
      });
    }
  }, [todayEntry]);

  const objetivos = {
    ritmoBasal: 55,
    caloriasActivas: 600,
    vo2Max: 45,
  };

  const calculateDiff = (val: number, obj: number, inverse = false) => {
    const diff = val - obj;
    const isGood = inverse ? diff <= 0 : diff >= 0;
    return (
      <span style={{ color: isGood ? 'var(--success)' : 'var(--error)', fontWeight: 600 }}>
        {diff > 0 ? `+${diff}` : diff} {isGood ? '✅' : '⚠️'}
      </span>
    );
  };

  const handleUpdate = (field: string, value: number) => {
    const mapping: any = {
      ritmoBasal: 'frecuenciaCardiacaMedia',
      caloriasActivas: 'caloriasReloj',
      vo2Max: 'vo2Max'
    };
    addOrUpdateEntry({ [mapping[field]]: value });
  };

  return (
    <div>
      <div style={{ marginBottom: '2rem' }}>
        <h2 className="gradient-text" style={{ fontSize: '2.5rem', fontWeight: 800 }}>Sincro Reloj</h2>
        <p style={{ color: 'var(--text-muted)' }}>Tus datos persistentes y conectados con el sistema central.</p>
      </div>

      <div className="glass" style={{ padding: '2rem', marginBottom: '2rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem' }}>
          <div className="glass" style={{ padding: '1.5rem', background: 'rgba(255,255,255,0.03)' }}>
            <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Watch size={20} color="var(--primary)" /> Datos Actuales
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Ritmo Cardíaco Basal (BPM)</label>
                <input
                  type="number"
                  value={data.ritmoBasal}
                  onChange={e => {
                    const val = parseInt(e.target.value);
                    setData({...data, ritmoBasal: val});
                    handleUpdate('ritmoBasal', val);
                  }}
                />
              </div>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Gasto Calórico Activo</label>
                <input
                  type="number"
                  value={data.caloriasActivas}
                  onChange={e => {
                    const val = parseInt(e.target.value);
                    setData({...data, caloriasActivas: val});
                    handleUpdate('caloriasActivas', val);
                  }}
                />
              </div>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>VO2 Max</label>
                <input
                  type="number"
                  value={data.vo2Max}
                  onChange={e => {
                    const val = parseInt(e.target.value);
                    setData({...data, vo2Max: val});
                    handleUpdate('vo2Max', val);
                  }}
                />
              </div>
            </div>
          </div>

          <div className="glass" style={{ padding: '1.5rem', background: 'rgba(255,255,255,0.03)' }}>
            <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <AlertCircle size={20} color="var(--primary-glow)" /> Comparativa vs Objetivo
            </h3>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--border)' }}>
                  <th style={{ padding: '12px 0' }}>Métrica</th>
                  <th style={{ padding: '12px 0' }}>Objetivo</th>
                  <th style={{ padding: '12px 0' }}>Diferencia</th>
                </tr>
              </thead>
              <tbody>
                <tr style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '12px 0' }}>Ritmo Basal</td>
                  <td style={{ padding: '12px 0' }}>{objetivos.ritmoBasal}</td>
                  <td style={{ padding: '12px 0' }}>{calculateDiff(data.ritmoBasal, objetivos.ritmoBasal, true)}</td>
                </tr>
                <tr style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '12px 0' }}>Gasto Activo</td>
                  <td style={{ padding: '12px 0' }}>{objetivos.caloriasActivas}</td>
                  <td style={{ padding: '12px 0' }}>{calculateDiff(data.caloriasActivas, objetivos.caloriasActivas)}</td>
                </tr>
                <tr style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '12px 0' }}>VO2 Max</td>
                  <td style={{ padding: '12px 0' }}>{objetivos.vo2Max}</td>
                  <td style={{ padding: '12px 0' }}>{calculateDiff(data.vo2Max, objetivos.vo2Max)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SincroReloj;
