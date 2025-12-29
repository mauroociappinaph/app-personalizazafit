/**
 * Servicio de Logging Centralizado
 * Maneja logs con niveles, prefijos y preparado para integrar con servicios externos (Sentry, etc.)
 */

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogEntry {
  level: LogLevel;
  message: string;
  context?: string;
  data?: unknown;
  timestamp: Date;
}

// Cola de logs para futura integración con servicios externos
const logQueue: LogEntry[] = [];
const MAX_QUEUE_SIZE = 100;

const isDev = import.meta.env.DEV;

const formatMessage = (level: LogLevel, context: string | undefined, message: string): string => {
  const prefix = context ? `[${context}]` : '[App]';
  const timestamp = new Date().toISOString().split('T')[1].slice(0, 8);
  const levelTag = level.toUpperCase().padEnd(5);
  return `${timestamp} ${levelTag} ${prefix} ${message}`;
};

const addToQueue = (entry: LogEntry) => {
  logQueue.push(entry);
  if (logQueue.length > MAX_QUEUE_SIZE) {
    logQueue.shift();
  }
};

export const logger = {
  debug: (message: string, data?: unknown, context?: string) => {
    const entry: LogEntry = { level: 'debug', message, context, data, timestamp: new Date() };
    addToQueue(entry);
    if (isDev) {
      console.debug(formatMessage('debug', context, message), data ?? '');
    }
  },

  info: (message: string, data?: unknown, context?: string) => {
    const entry: LogEntry = { level: 'info', message, context, data, timestamp: new Date() };
    addToQueue(entry);
    console.info(formatMessage('info', context, message), data ?? '');
  },

  warn: (message: string, data?: unknown, context?: string) => {
    const entry: LogEntry = { level: 'warn', message, context, data, timestamp: new Date() };
    addToQueue(entry);
    console.warn(formatMessage('warn', context, message), data ?? '');
  },

  error: (message: string, error?: unknown, context?: string) => {
    const entry: LogEntry = { level: 'error', message, context, data: error, timestamp: new Date() };
    addToQueue(entry);
    console.error(formatMessage('error', context, message), error ?? '');

    // TODO: Integrar con Sentry o similar
    // if (!isDev) { Sentry.captureException(error); }
  },

  // Obtener logs recientes (útil para debugging o envío por lotes)
  getRecentLogs: (count: number = 50): LogEntry[] => {
    return logQueue.slice(-count);
  },

  // Limpiar cola de logs
  clearLogs: () => {
    logQueue.length = 0;
  }
};

export default logger;
