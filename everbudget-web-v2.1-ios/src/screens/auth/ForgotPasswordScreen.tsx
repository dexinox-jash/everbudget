import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAppDispatch } from '@/store/hooks';
import { resetPassword } from '@/store/slices/authSlice';

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  
  const dispatch = useAppDispatch();

  // Dark Romance Theme Colors
  const theme = {
    background: '#0A0A0A',
    surface: '#111111',
    card: '#161616',
    input: '#1C1C1C',
    primary: '#8B0000',
    primaryLight: '#A52A2A',
    primaryDark: '#4A0000',
    text: '#FFFFFF',
    textSecondary: '#B0B0B0',
    textMuted: '#666666',
    border: '#222222',
    error: '#B22222',
    success: '#2E8B57',
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setIsSuccess(false);
    
    try {
      await dispatch(resetPassword(email)).unwrap();
      setIsSuccess(true);
    } catch (err: any) {
      setError(err.message || 'Failed to send reset email');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: theme.background,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px',
    }}>
      <div style={{
        width: '100%',
        maxWidth: '400px',
      }}>
        {/* Logo & Header */}
        <div style={{
          textAlign: 'center',
          marginBottom: '40px',
        }}>
          <div style={{
            width: '80px',
            height: '80px',
            borderRadius: '24px',
            background: `linear-gradient(135deg, ${theme.primary}, ${theme.primaryDark})`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '40px',
            margin: '0 auto 20px',
            boxShadow: `0 8px 32px ${theme.primary}40`,
          }}>
            🔑
          </div>
          <h1 style={{
            fontSize: '32px',
            fontWeight: 700,
            color: theme.text,
            marginBottom: '8px',
          }}>
            Reset Password
          </h1>
          <p style={{
            fontSize: '16px',
            color: theme.textSecondary,
          }}>
            We'll send you a link to reset your password
          </p>
        </div>

        {/* Form Container */}
        <div style={{
          background: theme.card,
          borderRadius: '20px',
          padding: '32px',
          border: `1px solid ${theme.border}`,
        }}>
          {/* Success State */}
          {isSuccess ? (
            <div style={{
              textAlign: 'center',
              padding: '16px 0',
            }}>
              <div style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                background: `${theme.success}20`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '32px',
                margin: '0 auto 20px',
              }}>
                📧
              </div>
              <h2 style={{
                fontSize: '20px',
                fontWeight: 600,
                color: theme.text,
                marginBottom: '12px',
              }}>
                Check Your Email
              </h2>
              <p style={{
                fontSize: '14px',
                color: theme.textSecondary,
                marginBottom: '24px',
                lineHeight: '1.6',
              }}>
                We've sent a password reset link to{' '}
                <span style={{ color: theme.text }}>{email}</span>.{' '}
                Please check your inbox and follow the instructions to reset your password.
              </p>
              <Link
                to="/login"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '14px 24px',
                  background: theme.primary,
                  borderRadius: '12px',
                  color: theme.text,
                  fontSize: '14px',
                  fontWeight: 600,
                  textDecoration: 'none',
                  transition: 'all 0.2s',
                }}
              >
                <span>⬅️</span>
                Back to Login
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              {/* Error Display */}
              {error && (
                <div style={{
                  background: `${theme.error}20`,
                  border: `1px solid ${theme.error}`,
                  borderRadius: '12px',
                  padding: '12px 16px',
                  marginBottom: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}>
                  <span>⚠️</span>
                  <span style={{
                    color: theme.error,
                    fontSize: '14px',
                  }}>
                    {error}
                  </span>
                </div>
              )}

              {/* Email Input */}
              <div style={{ marginBottom: '24px' }}>
                <label style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  marginBottom: '8px',
                  color: theme.textSecondary,
                  fontSize: '14px',
                  fontWeight: 500,
                }}>
                  <span>📧</span>
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  required
                  style={{
                    width: '100%',
                    padding: '14px 16px',
                    background: theme.input,
                    border: `1px solid ${theme.border}`,
                    borderRadius: '12px',
                    color: theme.text,
                    fontSize: '16px',
                    outline: 'none',
                    transition: 'all 0.2s',
                    boxSizing: 'border-box',
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = theme.primary;
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = theme.border;
                  }}
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                style={{
                  width: '100%',
                  padding: '16px',
                  background: isLoading ? theme.textMuted : `linear-gradient(135deg, ${theme.primary}, ${theme.primaryLight})`,
                  border: 'none',
                  borderRadius: '12px',
                  color: theme.text,
                  fontSize: '16px',
                  fontWeight: 600,
                  cursor: isLoading ? 'not-allowed' : 'pointer',
                  transition: 'all 0.2s',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                }}
              >
                {isLoading ? (
                  <>
                    <span style={{
                      width: '20px',
                      height: '20px',
                      border: `2px solid ${theme.text}40`,
                      borderTopColor: theme.text,
                      borderRadius: '50%',
                      animation: 'spin 0.8s linear infinite',
                    }} />
                    Sending...
                  </>
                ) : (
                  <>
                    <span>📨</span>
                    Send Reset Link
                  </>
                )}
              </button>
            </form>
          )}
        </div>

        {/* Back to Login Link */}
        {!isSuccess && (
          <p style={{
            textAlign: 'center',
            marginTop: '24px',
            color: theme.textSecondary,
            fontSize: '14px',
          }}>
            Remember your password?{' '}
            <Link
              to="/login"
              style={{
                color: theme.primary,
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              Sign in
            </Link>
          </p>
        )}

        {/* Add keyframes for spinner */}
        <style>{`
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    </div>
  );
}
