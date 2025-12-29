import React, { Component, type ReactNode } from 'react';
import { logger } from '../utils/logger';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

/**
 * Error Boundary para capturar errores de React y mostrar UI de fallback
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    logger.error('React Error Boundary caught an error', { error, errorInfo }, 'ErrorBoundary');
    this.props.onError?.(error, errorInfo);
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '200px',
          padding: '2rem',
          textAlign: 'center',
          background: 'rgba(239, 68, 68, 0.1)',
          borderRadius: '16px',
          border: '1px solid rgba(239, 68, 68, 0.3)',
          margin: '1rem'
        }}>
          <div style={{
            fontSize: '3rem',
            marginBottom: '1rem'
          }}>
            ⚠️
          </div>
          <h3 style={{
            fontSize: '1.2rem',
            fontWeight: 700,
            marginBottom: '0.5rem',
            color: '#ef4444'
          }}>
            Algo salió mal
          </h3>
          <p style={{
            fontSize: '0.9rem',
            opacity: 0.8,
            marginBottom: '1rem',
            maxWidth: '400px'
          }}>
            Ocurrió un error inesperado. Podés intentar recargar esta sección.
          </p>
          <button
            onClick={this.handleRetry}
            style={{
              padding: '0.8rem 1.5rem',
              fontSize: '0.9rem',
              fontWeight: 700,
              borderRadius: '12px',
              background: 'var(--primary)',
              color: 'white',
              border: 'none',
              cursor: 'pointer'
            }}
          >
            Reintentar
          </button>
          {import.meta.env.DEV && this.state.error && (
            <details style={{ marginTop: '1rem', fontSize: '0.75rem', textAlign: 'left', maxWidth: '100%' }}>
              <summary style={{ cursor: 'pointer', color: 'var(--text-muted)' }}>
                Detalles del error (solo dev)
              </summary>
              <pre style={{
                background: 'rgba(0,0,0,0.3)',
                padding: '1rem',
                borderRadius: '8px',
                overflow: 'auto',
                marginTop: '0.5rem'
              }}>
                {this.state.error.toString()}
                {'\n\n'}
                {this.state.error.stack}
              </pre>
            </details>
          )}
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
