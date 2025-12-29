import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles, Camera, Scale, Droplets, Dumbbell, Flame, Activity, Moon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useFitnessData } from '../hooks/useFitnessData';
import { format, subDays } from 'date-fns';
import { aiService } from '../logic/ai.service';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: Date;
  image?: string;
  macros?: {
    kcal: number;
    protein: number;
    carbs: number;
    fat: number;
  };
  status?: 'optimal' | 'warning' | 'danger';
}

const ChatComandos: React.FC = () => {
  const { addOrUpdateEntry } = useFitnessData();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: '¡Hola Mauro! Soy tu asistente 0²6. Mandame una foto de tu comida o escribí lo que hiciste hoy (ej: "95.5kg hoy", "entrene pecho", "tome 2L agua").',
      sender: 'ai',
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [pendingData, setPendingData] = useState<any | null>(null);
  const [pendingDate, setPendingDate] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Fallback parsing logic (Original Regex)
  const processInputFallback = (text: string) => {
    const data: any = {};
    const lower = text.toLowerCase();

    const pesoMatch = lower.match(/(\d{2,3}[.,]\d+)\s*(kg)?/);
    if (pesoMatch) data.peso = parseFloat(pesoMatch[1].replace(',', '.'));

    const aguaMatch = lower.match(/(\d+([.,]\d+)?)\s*(l|litros)/);
    if (aguaMatch) data.aguaNivel = parseFloat(aguaMatch[1].replace(',', '.'));

    const protMatch = lower.match(/(\d+)\s*g?\s*proteina/);
    if (protMatch) data.proteinaG = parseInt(protMatch[1]);

    const suenoMatch = lower.match(/(\d+)\s*h?(\s*horas)?/);
    if (suenoMatch && lower.includes('dormi')) data.suenoHoras = parseInt(suenoMatch[1]);

    const estresMatch = lower.match(/estres\s*(\d)/);
    if (estresMatch) data.estresNivel = parseInt(estresMatch[1]);

    if (lower.includes('entrene') || lower.includes('pesas') || lower.includes('rutina')) data.rutinaFuerza = true;
    if (lower.includes('camine') || lower.includes('caminata') || lower.includes('pasos')) data.caminata50min = true;

    let targetDateStr = format(new Date(), 'yyyy-MM-dd');
    if (lower.includes('ayer')) targetDateStr = format(subDays(new Date(), 1), 'yyyy-MM-dd');

    return { data, targetDateStr };
  };

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim() && !image) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      text: input,
      sender: 'user',
      timestamp: new Date(),
      image: image || undefined
    };

    setMessages((prev: Message[]) => [...prev, userMsg]);
    const currentInput = input;
    setInput('');
    setImage(null);
    setIsAiLoading(true);

    try {
      let extractedData: any = null;
      let targetDateStr = format(new Date(), 'yyyy-MM-dd');
      let responseText = 'No pude entender bien ese comando, Mauro. ¿Me lo repetís con más detalle?';

      if (userMsg.image) {
        // Uso de Gemini Vision para analizar la foto
        const visionResult = await aiService.analyzeMealPhoto(userMsg.image);

        if (visionResult) {
          extractedData = {
            cenaTipo: visionResult.cenaTipo,
            comentarios: visionResult.descripcion,
            proteinaG: visionResult.protein // Guardar la proteína en la DB
          };

          responseText = `He analizado tu plato: **${visionResult.descripcion}**.
          Estimación: **${visionResult.kcal} kcal** | **${visionResult.protein}g Prot** | **${visionResult.carbs}g Carb** | **${visionResult.fat}g Grasas**.
          ¿Confirmás que la registre como cena '${visionResult.cenaTipo}'?`;

          userMsg.macros = {
            kcal: visionResult.kcal,
            protein: visionResult.protein,
            carbs: visionResult.carbs,
            fat: visionResult.fat
          };
        } else {
          responseText = "Tuve un problema analizando la imagen, Mauro. ¿Me podrías decir qué comiste?";
        }
      } else {
        // Uso de Gemini para NLP (Brain 2.0)
        const aiResult = await aiService.parseNaturalLanguage(currentInput);

        if (aiResult && aiResult.data) {
          extractedData = aiResult.data;
          const { fecha, ...rest } = extractedData;
          extractedData = rest;
          targetDateStr = fecha || targetDateStr;

          if (Object.keys(extractedData).length > 0 || aiResult.respuestaHumana) {
            responseText = aiResult.respuestaHumana || `Perfecto Mauro, registré los datos para el ${targetDateStr}.`;
          }
        } else {
          // Fallback a Regex si Gemini falla o no tiene API Key
          const fallback = processInputFallback(currentInput);
          extractedData = fallback.data;
          targetDateStr = fallback.targetDateStr;
          if (Object.keys(extractedData).length > 0) {
            responseText = `(Fallback Mode) He extraído datos para ${targetDateStr}. ¿Confirmás?`;
          }
        }
      }

      setPendingData(extractedData);
      setPendingDate(targetDateStr);
      setMessages((prev: Message[]) => [...prev, {
        id: (Date.now() + 1).toString(),
        text: responseText,
        sender: 'ai',
        timestamp: new Date()
      }]);
    } catch (error) {
      console.error(error);
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleConfirm = async () => {
    if (pendingData && pendingDate) {
      await addOrUpdateEntry(pendingData, pendingDate);
      setMessages((prev: Message[]) => [...prev, {
        id: Date.now().toString(),
        text: '¡Listo! Datos guardados en tu historial. 🚀',
        sender: 'ai',
        timestamp: new Date()
      }]);
      setPendingData(null);
      setPendingDate(null);
    }
  };

  const handleCancel = () => {
    setMessages((prev: Message[]) => [...prev, {
      id: Date.now().toString(),
      text: 'No hay problema. Si querés corregirlo, escribime de nuevo con los datos correctos.',
      sender: 'ai',
      timestamp: new Date()
    }]);
    setPendingData(null);
    setPendingDate(null);
  };

  return (
    <div className="glass" style={{ height: '500px', display: 'flex', flexDirection: 'column', overflow: 'hidden', border: '1px solid var(--primary)' }}>
      {/* Header */}
      <div style={{ padding: '1rem', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '10px', background: 'rgba(79, 172, 254, 0.05)' }}>
        <div style={{ width: '32px', height: '32px', background: 'var(--primary)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Sparkles size={18} color="white" />
        </div>
        <div>
          <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>Asistente "Plan 95 a 85"</h3>
          <p style={{ fontSize: '0.7rem', color: 'var(--success)' }}>Registro inteligente y flexible</p>
        </div>
      </div>

      {/* Messages area */}
      <div ref={scrollRef} style={{ flex: 1, overflowY: 'auto', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <AnimatePresence initial={false}>
          {messages.map(m => (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              style={{
                alignSelf: m.sender === 'user' ? 'flex-end' : 'flex-start',
                maxWidth: '80%',
                display: 'flex',
                gap: '10px',
                flexDirection: m.sender === 'user' ? 'row-reverse' : 'row'
              }}
            >
              <div style={{
                width: '30px', height: '30px', borderRadius: '50%', background: m.sender === 'user' ? 'var(--card-bg)' : 'var(--primary)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, border: '1px solid var(--border)'
              }}>
                {m.sender === 'user' ? <User size={16} /> : <Bot size={16} />}
              </div>
              <div style={{
                padding: '0.8rem 1rem',
                borderRadius: '16px',
                background: m.sender === 'user' ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
                color: m.sender === 'user' ? 'white' : 'var(--text)',
                fontSize: '0.9rem',
                lineHeight: '1.4'
              }}>
                {m.image && (
                  <img src={m.image} alt="comida" style={{ width: '100%', borderRadius: '8px', marginBottom: '8px' }} />
                )}
                {m.text}

                {m.macros && (
                  <div className="glass" style={{ marginTop: '1rem', padding: '1rem', background: 'rgba(255,255,255,0.05)' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', textAlign: 'center', fontSize: '0.75rem' }}>
                      <div><p style={{ opacity: 0.6 }}>Kcal</p><p style={{ fontWeight: 800 }}>{m.macros.kcal}</p></div>
                      <div><p style={{ opacity: 0.6 }}>Prot</p><p style={{ fontWeight: 800 }}>{m.macros.protein}g</p></div>
                      <div><p style={{ opacity: 0.6 }}>Carb</p><p style={{ fontWeight: 800 }}>{m.macros.carbs}g</p></div>
                      <div><p style={{ opacity: 0.6 }}>Grasa</p><p style={{ fontWeight: 800 }}>{m.macros.fat}g</p></div>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {isAiLoading && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            style={{ alignSelf: 'flex-start', display: 'flex', gap: '10px' }}
          >
            <div style={{
              width: '30px', height: '30px', borderRadius: '50%', background: 'var(--primary)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
            }}>
              <Sparkles size={16} color="white" className="animate-pulse" />
            </div>
            <div style={{ padding: '0.8rem 1rem', borderRadius: '16px', background: 'rgba(255,255,255,0.05)', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              <motion.span
                animate={{ opacity: [0.4, 1, 0.4] }}
                transition={{ repeat: Infinity, duration: 1.5 }}
              >
                Analizando con Gemini... 🧠
              </motion.span>
            </div>
          </motion.div>
        )}
      </div>

      {/* Input & Commands */}
      <div style={{ padding: '1.2rem', borderTop: '1px solid var(--border)', background: 'rgba(0,0,0,0.2)' }}>

        {/* Confirmation Widget */}
        <AnimatePresence>
          {pendingData && (
            <motion.div
              initial={{ opacity: 0, scaleY: 0 }}
              animate={{ opacity: 1, scaleY: 1 }}
              exit={{ opacity: 0, scaleY: 0 }}
              style={{
                background: 'rgba(79, 172, 254, 0.1)',
                border: '1px solid var(--primary)',
                borderRadius: '12px',
                padding: '1rem',
                marginBottom: '1rem',
                transformOrigin: 'bottom'
              }}
            >
              <p style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '8px', textTransform: 'uppercase' }}>
                Confirmar Registro ({pendingDate}):
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
                {Object.entries(pendingData).map(([key, val]) => (
                  <div key={key} className="glass" style={{ padding: '4px 10px', fontSize: '0.75rem', borderRadius: '8px' }}>
                    <span style={{ opacity: 0.6 }}>{key}: </span>
                    <span style={{ fontWeight: 700 }}>{val === true ? 'Sí' : (val as any)}</span>
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  onClick={handleConfirm}
                  style={{ flex: 1, padding: '8px', fontSize: '0.8rem', fontWeight: 800, background: 'var(--success)' }}
                >
                  Confirmar ✅
                </button>
                <button
                  onClick={handleCancel}
                  style={{ flex: 1, padding: '8px', fontSize: '0.8rem', fontWeight: 800, background: 'rgba(255,255,255,0.05)', color: 'var(--error)', border: '1px solid var(--error)' }}
                >
                  Corregir ❌
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div style={{ display: 'flex', gap: '8px', marginBottom: '1rem', overflowX: 'auto', paddingBottom: '8px', scrollbarWidth: 'none' }}>
          {[
            { text: "95.5kg hoy", icon: <Scale size={12} />, color: 'var(--primary)' },
            { text: "2L agua", icon: <Droplets size={12} />, color: '#3b82f6' },
            { text: "Entrene pecho", icon: <Dumbbell size={12} />, color: 'var(--success)' },
            { text: "Cene limpio", icon: <Flame size={12} />, color: '#f59e0b' },
            { text: "2.34km", icon: <Activity size={12} />, color: '#ec4899' },
            { text: "Dormi 7h", icon: <Moon size={12} />, color: '#8b5cf6' }
          ].map(cmd => (
            <motion.button
              key={cmd.text}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setInput(cmd.text)}
              style={{
                display: 'flex', alignItems: 'center', gap: '6px', whiteSpace: 'nowrap', fontSize: '0.7rem', padding: '8px 14px', borderRadius: '20px',
                background: 'rgba(255,255,255,0.05)', border: '1px solid ' + cmd.color, cursor: 'pointer', color: cmd.color, fontWeight: 700
              }}
            >
              {cmd.icon} {cmd.text}
            </motion.button>
          ))}
        </div>

        <form onSubmit={handleSend} style={{ display: 'flex', gap: '10px' }}>
          <input
            type="file"
            id="food-upload"
            hidden
            accept="image/*"
            onChange={handleImageUpload}
          />
          <label htmlFor="food-upload" style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '40px', height: '40px', borderRadius: '12px', background: image ? 'var(--primary)' : 'rgba(255,255,255,0.05)' }}>
            <Camera size={20} color={image ? 'white' : 'var(--text-muted)'} />
          </label>

          <div style={{ flex: 1, position: 'relative' }}>
            <input
              type="text"
              id="chat-input-focus"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder={image ? "Describe tu foto..." : "Escribe aquí..."}
              style={{ width: '100%', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border)', borderRadius: '12px', padding: '10px 15px' }}
            />
            {image && (
              <div style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', width: '24px', height: '24px', borderRadius: '4px', overflow: 'hidden', border: '1px solid var(--primary)' }}>
                <img src={image} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
            )}
          </div>

          <button type="submit" style={{ padding: '0 15px', borderRadius: '12px' }}>
            <Send size={18} />
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatComandos;
