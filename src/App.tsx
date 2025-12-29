import { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Watch,
  Dumbbell,
  ChevronLeft,
  Camera,
  Calendar,
  TrendingUp // Added TrendingUp icon
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardHoy from './components/DashboardHoy';
import SeccionVisual from './components/Charts';
import SincroReloj from './components/SincroReloj';
import PlanRutinas from './components/PlanRutinas';
import FotosProgreso from './components/FotosProgreso';
import RutinaSemanal from './components/RutinaSemanal';
import HistorialFitness from './components/HistorialFitness';
import { History as HistoryIcon } from 'lucide-react';
import AnaliticaAvanzada from './components/AnaliticaAvanzada';
import ErrorBoundary from './components/ErrorBoundary';
import { useFitnessData } from './hooks/useFitnessData';
import { type Entry } from './db/database';
import { logger } from './utils/logger';
import { initSyncEngine } from './logic/syncEngine';

function App() {
  const { addOrUpdateEntry, entries } = useFitnessData();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Inicializar motor de sincronización (TASK-P0-002)
  useEffect(() => {
    initSyncEngine();
  }, []);

  useEffect(() => {
    const seedInitialData = async () => {
      // Inyectar datos solo si la DB está vacía o casi vacía
      if (entries.length < 2) {
        logger.info('Ejecutando Seed de Datos Reales...', null, 'App');
        const mauroHistory: Partial<Entry>[] = [
          { fecha: "2025-12-24", peso: 96.5, aguaNivel: 2, pasosTotales: 8500, rutinaFuerza: false, cintura: 102, comentarios: "Inicio" },
          { fecha: "2025-12-25", peso: 96.8, aguaNivel: 1.5, pasosTotales: 4000, rutinaFuerza: false, cenaTipo: 'Libre', cintura: 102.5, comentarios: "Navidad" },
          { fecha: "2025-12-26", peso: 96.2, distanciaKm: 12.93, caminataMinutos: 130, caloriasReloj: 990, frecuenciaCardiacaMedia: 123, pasosTotales: 18450, caminata50min: true, cintura: 102, comentarios: "Caminata" },
          { fecha: "2025-12-27", peso: 95.9, aguaNivel: 4, suenoHoras: 5, estresNivel: 4, pasosTotales: 9200, cintura: 101.5, comentarios: "Foco agua" },
          { fecha: "2025-12-28", peso: 95.1, aguaNivel: 3, rutinaFuerza: true, estadoAnimo: 5, proteinaG: 160, cintura: 101, comentarios: "Entrenamiento Pecho" }
        ];

        for (const data of mauroHistory) {
          await addOrUpdateEntry(data, data.fecha);
        }
        logger.info('Historial cargado exitosamente', null, 'App');
      }
    };
    seedInitialData();
  }, [entries.length]);

  const tabs = [
    { id: 'dashboard', label: 'Mi Transformación', icon: LayoutDashboard },
    { id: 'history', label: 'Mi Diario', icon: HistoryIcon },
    { id: 'routines_weekly', label: 'Rutina Semanal', icon: Calendar },
    { id: 'photos', label: 'Evolución Visual', icon: Camera },
    { id: 'sync', label: 'Sincro Reloj', icon: Watch },
    { id: 'routines', label: 'Plan 12 Meses', icon: Dumbbell },
    { id: 'analitica', label: 'Analítica Avanzada', icon: TrendingUp }, // Added new tab for AnaliticaAvanzada
  ];

  const renderContent = () => {
    const content = (() => {
      switch (activeTab) {
        case 'dashboard':
          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4rem' }}>
              <DashboardHoy />
              <SeccionVisual />
            </div>
          );
        case 'history':
          return <HistorialFitness />;
        case 'routines_weekly':
          return <RutinaSemanal />;
        case 'photos':
          return <FotosProgreso />;
        case 'sync':
          return <SincroReloj />;
        case 'routines':
          return <PlanRutinas />;
        case 'analitica':
          return <AnaliticaAvanzada />;
        default:
          return null;
      }
    })();

    return <ErrorBoundary>{content}</ErrorBoundary>;
  };

  return (
    <div className="app-container" style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg)', color: 'var(--text)' }}>
      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: isSidebarOpen ? '280px' : '80px' }}
        style={{
          background: 'var(--card-bg)',
          borderRight: '1px solid var(--border)',
          display: 'flex',
          flexDirection: 'column',
          position: 'sticky',
          top: 0,
          height: '100vh',
          zIndex: 100,
          overflow: 'hidden'
        }}
      >
        <div style={{ padding: '2rem 1.5rem', display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '2rem' }}>
          <div style={{
            width: '40px',
            height: '40px',
            background: 'var(--primary)',
            borderRadius: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 20px var(--primary-glow)'
          }}>
            <LayoutDashboard color="white" size={24} />
          </div>
          {isSidebarOpen && (
            <motion.h1
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              style={{ fontSize: '1.2rem', fontWeight: 800, whiteSpace: 'nowrap' }}
            >
              PLAN <span className="gradient-text">95 A 85</span>
            </motion.h1>
          )}
        </div>

        <nav style={{ flex: 1, padding: '0 1rem' }}>
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`nav-item ${activeTab === tab.id ? 'active' : ''}`}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '1rem',
                marginBottom: '0.5rem',
                borderRadius: '12px',
                background: activeTab === tab.id ? 'rgba(79, 172, 254, 0.1)' : 'transparent',
                color: activeTab === tab.id ? 'var(--primary)' : 'var(--text-muted)',
                border: 'none',
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }}
            >
              <tab.icon size={22} />
              {isSidebarOpen && <span>{tab.label}</span>}
            </button>
          ))}
        </nav>

        <div style={{ padding: '1rem', borderTop: '1px solid var(--border)' }}>
        <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '1rem',
              borderRadius: '12px',
              background: 'transparent',
              color: 'var(--text-muted)',
              border: 'none',
              cursor: 'pointer'
            }}
          >
            <ChevronLeft style={{ transform: isSidebarOpen ? 'rotate(0deg)' : 'rotate(180deg)', transition: 'transform 0.3s' }} size={22} />
            {isSidebarOpen && <span>Contraer</span>}
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main style={{ flex: 1, padding: '3rem', maxWidth: '1400px', margin: '0 auto', overflowY: 'visible' }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            {renderContent()}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

export default App;
