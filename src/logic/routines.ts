export interface RoutineDay {
  day: string;
  focus: string;
  exercises: string[];
}

export interface Phase {
  id: number;
  title: string;
  subtitle: string;
  goal: string;
  color: string;
  rules: string[];
  routine: RoutineDay[];
}

export const phases: Phase[] = [
  {
    id: 1,
    title: 'Fase 1: 1 a 3 Meses',
    subtitle: '🏴‍☠️ Iniciación',
    goal: 'Fat Loss & Foundation',
    color: '#4facfe',
    rules: [
      '3 Series por ejercicio (1 min descanso)',
      'Caminata 50 min obligatoria post-entreno',
      '3 Litros de agua diarios',
      'Cenas: Solo proteína + vegetales'
    ],
    routine: [
      { day: 'LUNES', focus: 'Piernas', exercises: ['Sentadilla con Silla', 'Paso Atrás', 'Puntillas'] },
      { day: 'MARTES', focus: 'Pecho/Espalda', exercises: ['Flexiones en Pared', 'Tirón de Espalda', 'Saltos de Payaso'] },
      { day: 'MIÉRCOLES', focus: 'Descanso Activo', exercises: ['Caminata Larga: 60 min'] },
      { day: 'JUEVES', focus: 'Abdominales', exercises: ['Giro Ruso', 'Rodillas al Pecho', 'Plancha con Rodillas'] },
      { day: 'VIERNES', focus: 'Full Body', exercises: ['Boxeo al Aire', 'Puente', 'Sentadilla Libre'] },
      { day: 'SÁBADO', focus: 'Brazos', exercises: ['Fondos en Silla', 'Bíceps con Botellas', 'Vuelos'] },
      { day: 'DOMINGO', focus: 'Descanso', exercises: ['Día de relax y estiramiento', 'Caminata suave'] },
    ]
  },
  {
    id: 2,
    title: 'Fase 2: 3 a 6 Meses',
    subtitle: '⚡ Intensificación',
    goal: 'Endurance & Definition',
    color: '#00f2fe',
    rules: [
      'Caminata 30-45 min post-entreno',
      'Enfoque en volumen',
      'Prohibido: Harinas blancas'
    ],
    routine: [
      { day: 'LUNES', focus: 'Brazos', exercises: ['Arms Raises', 'Trips Dips', 'Diamond Push-ups'] },
      { day: 'MARTES', focus: 'Piernas', exercises: ['Sentadillas', 'Sancadas', 'Gemelos'] },
      { day: 'MIÉRCOLES', focus: 'Descanso Activo', exercises: ['Caminata 45 min'] },
      { day: 'JUEVES', focus: 'Pecho + Abdo', exercises: ['Push-ups', 'Leg Raises', 'Plank'] },
      { day: 'VIERNES', focus: 'Full Body', exercises: ['Burpees', 'Mountain Climbers', 'Jumping Jacks'] },
      { day: 'SÁBADO', focus: 'Espalda + Hombros', exercises: ['Pull-ups (o remo)', 'Shoulder Press', 'Laterals'] },
      { day: 'DOMINGO', focus: 'Descanso', exercises: ['Yoga o estiramientos'] },
    ]
  },
  {
    id: 3,
    title: 'Fase 3: 6 a 9 Meses',
    subtitle: '🔥 Construcción Muscular',
    goal: 'Build Muscle',
    color: '#10b981',
    rules: [
      'Caminata 50 min',
      'Abdomen visible al contraer'
    ],
    routine: [
      { day: 'LUNES', focus: 'Pecho + Abdo', exercises: ['Push-ups', 'Leg Raises', 'Plank'] },
      { day: 'MARTES', focus: 'Espalda + Biceps', exercises: ['Pull-ups', 'Curls', 'Remo'] },
      { day: 'MIÉRCOLES', focus: 'Descanso Activo', exercises: ['Caminata Intervical'] },
      { day: 'JUEVES', focus: 'Hombros + Triceps', exercises: ['Press', 'Extensions', 'Dips'] },
      { day: 'VIERNES', focus: 'Piernas', exercises: ['Squats', 'Deadlift', 'Lunges'] },
      { day: 'SÁBADO', focus: 'Full Body HIIT', exercises: ['Burpees', 'Sprints'] },
      { day: 'DOMINGO', focus: 'Descanso', exercises: ['Descanso total'] },
    ]
  },
  {
    id: 4,
    title: 'Fase 4: 9 a 12 Meses',
    subtitle: '🏆 Six Pack Real',
    goal: 'Extreme Shredding',
    color: '#ef4444',
    rules: [
      'Proteína muy alta',
      'Déficit calórico moderado',
    ],
    routine: [
      { day: 'LUNES', focus: 'Full Body', exercises: ['HIIT 45 min'] },
      { day: 'MARTES', focus: 'Fuerza Máxima', exercises: ['Pesas pesadas'] },
      { day: 'MIÉRCOLES', focus: 'Cardio LISS', exercises: ['Caminata 90 min'] },
      { day: 'JUEVES', focus: 'Abdo + Cardio', exercises: ['Russian Twist', 'Burpees', 'Plank Taps'] },
      { day: 'VIERNES', focus: 'Fuerza Explosiva', exercises: ['Saltos', 'Sprints'] },
      { day: 'SÁBADO', focus: 'Especialista', exercises: ['Zona débil'] },
      { day: 'DOMINGO', focus: 'Descanso', exercises: ['Descanso total'] },
    ]
  }
];
