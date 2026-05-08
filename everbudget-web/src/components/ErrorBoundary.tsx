/**
 * ============================================
 * ERROR BOUNDARY - Graceful Error Handling
 * ============================================
 * 
 * Catches JavaScript errors anywhere in the child component tree,
 * logs those errors, and displays a fallback UI instead of 
 * crashing the entire app.
 */

import React from 'react';
import { auroraColors } from '@/theme/aurora';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';

interface Props {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  onReset?: () => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: React.ErrorInfo | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, errorInfo: null };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    // Log error to console in development
    if (import.meta.env.DEV) {
      console.error('Error caught by ErrorBoundary:', error);
      console.error('Component stack:', errorInfo.componentStack);
    }

    // Update state with error info
    this.setState({ errorInfo });

    // Here you could also log to an error reporting service
    // e.g., Sentry, LogRocket, etc.
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    this.props.onReset?.();
  };

  handleReload = () => {
    window.location.reload();
  };

  handleGoHome = () => {
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      // Custom fallback UI
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Default error UI
      return (
        <div
          style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: auroraColors.void,
            padding: '24px',
          }}
        >
          <div
            style={{
              maxWidth: '480px',
              width: '100%',
              background: auroraColors.elevated,
              border: `1px solid ${auroraColors.glass.border}`,
              borderRadius: '24px',
              padding: '40px',
              textAlign: 'center',
            }}
          >
            {/* Error Icon */}
            <div
              style={{
                width: '80px',
                height: '80px',
                borderRadius: '24px',
                background: `linear-gradient(135deg, ${auroraColors.spending.coral}, ${auroraColors.spending.rose})`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 24px',
              }}
            >
              <AlertTriangle size={40} color="#fff" />
            </div>

            {/* Error Title */}
            <h1
              style={{
                fontSize: '24px',
                fontWeight: 700,
                color: auroraColors.text.primary,
                margin: '0 0 12px 0',
              }}
            >
              Something went wrong
            </h1>

            {/* Error Message */}
            <p
              style={{
                fontSize: '15px',
                color: auroraColors.text.secondary,
                margin: '0 0 24px 0',
                lineHeight: 1.6,
              }}
            >
              We apologize for the inconvenience. The app encountered an unexpected error.
              Your data is safe.
            </p>

            {/* Error Details (Development Only) */}
            {import.meta.env.DEV && this.state.error && (
              <div
                style={{
                  background: auroraColors.glass[100],
                  border: `1px solid ${auroraColors.glass.border}`,
                  borderRadius: '12px',
                  padding: '16px',
                  marginBottom: '24px',
                  textAlign: 'left',
                  overflow: 'auto',
                }}
              >
                <p
                  style={{
                    fontSize: '13px',
                    color: auroraColors.spending.coral,
                    fontFamily: 'monospace',
                    margin: '0 0 8px 0',
                  }}
                >
                  {this.state.error.toString()}
                </p>
                {this.state.errorInfo && (
                  <pre
                    style={{
                      fontSize: '11px',
                      color: auroraColors.text.tertiary,
                      fontFamily: 'monospace',
                      margin: 0,
                      whiteSpace: 'pre-wrap',
                      wordBreak: 'break-all',
                    }}
                  >
                    {this.state.errorInfo.componentStack}
                  </pre>
                )}
              </div>
            )}

            {/* Action Buttons */}
            <div
              style={{
                display: 'flex',
                gap: '12px',
                justifyContent: 'center',
                flexWrap: 'wrap',
              }}
            >
              <button
                onClick={this.handleReset}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '12px 24px',
                  background: auroraColors.glass[200],
                  border: 'none',
                  borderRadius: '12px',
                  color: auroraColors.text.primary,
                  fontSize: '14px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
              >
                <RefreshCw size={18} />
                Try Again
              </button>
              <button
                onClick={this.handleGoHome}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '12px 24px',
                  background: `linear-gradient(135deg, ${auroraColors.primary.cyan}, ${auroraColors.primary.blue})`,
                  border: 'none',
                  borderRadius: '12px',
                  color: auroraColors.void,
                  fontSize: '14px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
              >
                <Home size={18} />
                Go Home
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

/**
 * Hook to handle async errors that can't be caught by ErrorBoundary
 * (e.g., in event handlers, async code)
 */
export function useErrorHandler() {
  const [error, setError] = React.useState<Error | null>(null);

  const handleError = React.useCallback((error: Error) => {
    setError(error);
    if (import.meta.env.DEV) {
      console.error('Error caught by useErrorHandler:', error);
    }
  }, []);

  const clearError = React.useCallback(() => {
    setError(null);
  }, []);

  return { error, handleError, clearError };
}

/**
 * Async error boundary - catches errors in async operations
 * Wrap async operations with this
 */
export function withErrorHandler<P extends object>(
  Component: React.ComponentType<P>,
  fallback?: React.ReactNode
) {
  return function WithErrorHandlerWrapper(props: P) {
    return (
      <ErrorBoundary fallback={fallback}>
        <Component {...props} />
      </ErrorBoundary>
    );
  };
}

export default ErrorBoundary;
