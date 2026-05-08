import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppDispatch } from '@/store/hooks';
import { signIn, signInWithGoogle } from '@/store/slices/authSlice';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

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
    
    try {
      await dispatch(signIn({ email, password })).unwrap();
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Invalid email or password');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    setError('');
    
    try {
      await dispatch(signInWithGoogle()).unwrap();
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Google sign-in failed');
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
            💰
          </div>
          <h1 style={{
            fontSize: '32px',
            fontWeight: 700,
            color: theme.text,
            marginBottom: '8px',
          }}>
            Welcome Back
          </h1>
          <p style={{
            fontSize: '16px',
            color: theme.textSecondary,
          }}>
            Sign in to manage your budget
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} style={{
          background: theme.card,
          borderRadius: '20px',
          padding: '32px',
          border: `1px solid ${theme.border}`,
        }}>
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
          <div style={{ marginBottom: '20px' }}>
            <label style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '8px',
              color: theme.textSecondary,
              fontSize: '14px',
              fontWeight: 500,
            }}>
              <span>👤</span>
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

          {/* Password Input */}
          <div style={{ marginBottom: '16px' }}>
            <label style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '8px',
              color: theme.textSecondary,
              fontSize: '14px',
              fontWeight: 500,
            }}>
              <span>🔒</span>
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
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

          {/* Forgot Password Link */}
          <div style={{
            textAlign: 'right',
            marginBottom: '24px',
          }}>
            <Link
              to="/forgot-password"
              style={{
                color: theme.textSecondary,
                fontSize: '14px',
                textDecoration: 'none',
                transition: 'color 0.2s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = theme.primary;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = theme.textSecondary;
              }}
            >
              Forgot password?
            </Link>
          </div>

          {/* Google Sign In Button */}
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={isLoading}
            style={{
              width: '100%',
              padding: '16px',
              background: theme.surface,
              border: `1px solid ${theme.border}`,
              borderRadius: '12px',
              color: theme.text,
              fontSize: '16px',
              fontWeight: 600,
              cursor: isLoading ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '12px',
              marginBottom: '16px',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = theme.primary;
              e.currentTarget.style.background = theme.input;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = theme.border;
              e.currentTarget.style.background = theme.surface;
            }}
          >
            <span style={{ fontSize: '20px' }}>🔴🔵🟢🟡</span>
            Continue with Google
          </button>

          {/* Divider */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            marginBottom: '24px',
          }}>
            <div style={{ flex: 1, height: '1px', background: theme.border }} />
            <span style={{ color: theme.textMuted, fontSize: '14px' }}>or</span>
            <div style={{ flex: 1, height: '1px', background: theme.border }} />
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
                Signing in...
              </>
            ) : (
              <>
                <span>✅</span>
                Sign In
              </>
            )}
          </button>
        </form>

        {/* Sign Up Link */}
        <p style={{
          textAlign: 'center',
          marginTop: '24px',
          color: theme.textSecondary,
          fontSize: '14px',
        }}>
          Don't have an account?{' '}
          <Link
            to="/register"
            style={{
              color: theme.primary,
              fontWeight: 600,
              textDecoration: 'none',
            }}
          >
            Sign up
          </Link>
        </p>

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
