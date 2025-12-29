import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Camera, Zap, Maximize2 } from 'lucide-react';

const FotosProgreso: React.FC = () => {
  const [photos, setPhotos] = useState<{ frontal?: string; perfil?: string; espalda?: string }>({});
  const [sliderPos, setSliderPos] = useState(50);
  const [isComparing, setIsComparing] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<{ bf: string, note: string } | null>(null);

  const handleAnalizar = () => {
    // Simulando análisis multimodal de Gemini
    setTimeout(() => {
      setAiAnalysis({
        bf: "22.5%",
        note: "Veo mayor definición en el serrato y menos tejido adiposo periumbilical. Estás en la zona óptima para pérdida de grasa."
      });
    }, 1500);
  };

  const handleUpload = (type: 'frontal' | 'perfil' | 'espalda') => (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotos(prev => ({ ...prev, [type]: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const PhotoCard = ({ type, label }: { type: 'frontal' | 'perfil' | 'espalda', label: string }) => (
    <div className="glass" style={{
      position: 'relative',
      aspectRatio: '3/4',
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      border: '1px solid var(--border)',
      background: 'rgba(255, 255, 255, 0.03)'
    }}>
      {photos[type] ? (
        <>
          <img src={photos[type]} alt={label} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          <div style={{ position: 'absolute', bottom: 10, left: 10, background: 'rgba(0,0,0,0.5)', padding: '4px 8px', borderRadius: '4px', fontSize: '0.7rem' }}>
            {label}
          </div>
        </>
      ) : (
        <label style={{ cursor: 'pointer', textAlign: 'center', padding: '1rem' }}>
          <Camera size={32} color="var(--primary)" style={{ marginBottom: '10px' }} />
          <p style={{ fontSize: '0.8rem', opacity: 0.7 }}>Subir {label}</p>
          <input type="file" hidden accept="image/*" onChange={handleUpload(type)} />
        </label>
      )}
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '2rem', fontWeight: 800 }}>Evolución <span className="gradient-text">Visual</span></h2>
          <p style={{ opacity: 0.7 }}>Tu cuerpo cuenta la historia que la báscula no ve.</p>
        </div>
        <button
          onClick={handleAnalizar}
          className="glass"
          style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', background: 'var(--primary)', border: 'none', color: 'white', padding: '0.8rem 1.5rem' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Zap size={18} fill="white" />
            Analizar con Gemini
          </div>
          {aiAnalysis && <span style={{ fontSize: '0.7rem', opacity: 0.8, marginTop: '4px' }}>Last Analysis: {aiAnalysis.bf} BF%</span>}
        </button>
      </div>

      {aiAnalysis && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass"
          style={{ padding: '1.5rem', border: '1px solid var(--success)', background: 'rgba(16, 185, 129, 0.05)' }}
        >
          <div style={{ display: 'flex', gap: '15px', alignItems: 'flex-start' }}>
            <div style={{ background: 'var(--success)', padding: '12px', borderRadius: '12px', textAlign: 'center', minWidth: '80px' }}>
              <p style={{ fontSize: '0.6rem', color: 'white', fontWeight: 900 }}>BODY FAT</p>
              <p style={{ fontSize: '1.4rem', fontWeight: 800, color: 'white' }}>{aiAnalysis.bf}</p>
            </div>
            <div>
              <h4 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: '5px' }}>Análisis del Coach IA</h4>
              <p style={{ fontSize: '0.9rem', opacity: 0.9 }}>{aiAnalysis.note}</p>
            </div>
          </div>
        </motion.div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
        <PhotoCard type="frontal" label="Vista Frontal" />
        <PhotoCard type="perfil" label="Vista de Perfil" />
        <PhotoCard type="espalda" label="Vista de Espalda" />
      </div>

      {/* Slider de comparación */}
      <div className="glass" style={{ padding: '2rem', marginTop: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Maximize2 size={20} color="var(--primary)" />
            Comparador Antes y Después
          </h3>
          <div style={{ display: 'flex', gap: '10px' }}>
             <button onClick={() => setIsComparing(!isComparing)} className="nav-item">
                {isComparing ? 'Cerrar Comparador' : 'Activar Slider'}
             </button>
          </div>
        </div>

        {isComparing && (
          <div style={{ position: 'relative', width: '100%', maxWidth: '800px', margin: '0 auto', aspectRatio: '16/9', overflow: 'hidden', borderRadius: '12px' }}>
            {/* Mock images for now */}
            <div style={{ position: 'absolute', inset: 0, background: '#111', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#444' }}>
              Suba fotos para comparar (Mock)
            </div>

            <div style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: `${sliderPos}%`,
              height: '100%',
              overflow: 'hidden',
              borderRight: '2px solid white',
              zIndex: 2
            }}>
               <div style={{ width: '800px', height: '100%', background: 'linear-gradient(45deg, #1a1a1a, #2a2a2a)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ position: 'absolute', top: 20, left: 20, background: 'var(--primary)', padding: '4px 10px', borderRadius: '4px' }}>Antes</span>
               </div>
            </div>

            <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', background: 'linear-gradient(45deg, #2a2a2a, #3a3a3a)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ position: 'absolute', top: 20, right: 20, background: 'var(--success)', padding: '4px 10px', borderRadius: '4px' }}>Hoy</span>
            </div>

            <input
              type="range"
              min="0"
              max="100"
              value={sliderPos}
              onChange={(e) => setSliderPos(parseInt(e.target.value))}
              style={{
                position: 'absolute',
                top: '50%',
                left: '-5px',
                width: 'calc(100% + 10px)',
                zIndex: 3,
                opacity: 0,
                cursor: 'ew-resize'
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default FotosProgreso;
