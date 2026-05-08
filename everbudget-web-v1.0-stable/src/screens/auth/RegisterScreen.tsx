import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppDispatch } from '@/store/hooks';
import { signUp, signInWithGoogle } from '@/store/slices/authSlice';

export default function RegisterScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [agreeToTerms, setAgreeToTerms] = useState(false);
  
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
    warning: '#DAA520',
  };

  // Password strength calculation
  const getPasswordStrength = (pass: string): { strength: number; label: string; color: string } => {
    if (pass.length === 0) return { strength: 0, label: '', color: theme.textMuted };
    
    let strength = 0;
    if (pass.length >= 8) strength += 1;
    if (pass.match(/[a-z]/) && pass.match(/[A-Z]/)) strength += 1;
    if (pass.match(/[0-9]/)) strength += 1;
    if (pass.match(/[^a-zA-Z0-9]/)) strength += 1;
    
    const labels = ['Weak', 'Fair', 'Good', 'Strong'];
    const colors = [theme.error, theme.warning, theme.success, theme.success];
    
    return {
      strength: Math.min(strength, 4),
      label: labels[Math.max(0, strength - 1)],
      color: colors[Math.max(0, strength - 1)],
    };
  };

  const passwordStrength = getPasswordStrength(password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    // Validation
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      setIsLoading(false);
      return;
    }
    
    if (passwordStrength.strength < 2) {
      setError('Password is too weak. Please use at least 8 characters with mixed case.');
      setIsLoading(false);
      return;
    }
    
    if (!agreeToTerms) {
      setError('Please agree to the Terms of Service');
      setIsLoading(false);
      return;
    }
    
    try {
      await dispatch(signUp({ email, password, name })).unwrap();
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Failed to create account');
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
            📝
          </div>
          <h1 style={{
            fontSize: '32px',
            fontWeight: 700,
            color: theme.text,
            marginBottom: '8px',
          }}>
            Create Account
          </h1>
          <p style={{
            fontSize: '16px',
            color: theme.textSecondary,
          }}>
            Start your budgeting journey today
          </p>
        </div>

        {/* Registration Form */}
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

          {/* Name Input */}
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
              <span>👤</span>
              Full Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your full name"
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

          {/* Email Input */}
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
              placeholder="Create a password"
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
            
            {/* Password Strength Indicator */}
            {password.length > 0 && (
              <div style={{
                marginTop: '8px',
              }}>
                <div style={{
                  display: 'flex',
                  gap: '4px',
                  marginBottom: '4px',
                }}>
                  {[1, 2, 3, 4].map((level) => (
                    <div
                      key={level}
                      style={{
                        flex: 1,
                        height: '4px',
                        borderRadius: '2px',
                        background: level <= passwordStrength.strength 
                          ? passwordStrength.color 
                          : theme.border,
                        transition: 'background 0.2s',
                      }}
                    />
                  ))}
                </div>
                <span style={{
                  fontSize: '12px',
                  color: passwordStrength.color,
                }}>
                  {passwordStrength.label}
                </span>
              </div>
            )}
          </div>

          {/* Confirm Password Input */}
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
              <span>🔐</span>
              Confirm Password
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm your password"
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

          {/* Terms Checkbox */}
          <div style={{
            marginBottom: '24px',
          }}>
            <label style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '12px',
              cursor: 'pointer',
            }}>
              <div
                onClick={() => setAgreeToTerms(!agreeToTerms)}
                style={{
                  width: '20px',
                  height: '20px',
                  borderRadius: '6px',
                  border: `2px solid ${agreeToTerms ? theme.primary : theme.border}`,
                  background: agreeToTerms ? theme.primary : 'transparent',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  marginTop: '2px',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
              >
                {agreeToTerms && <span style={{ fontSize: '12px' }}>✓</span>}
              </div>
              <span style={{
                fontSize: '14px',
                color: theme.textSecondary,
                lineHeight: '1.5',
              }}>
                I agree to the{' '}
                <Link to="/terms" style={{ color: theme.primary, textDecoration: 'none' }}>
                  Terms of Service
                </Link>{' '}
                and{' '}
                <Link to="/privacy" style={{ color: theme.primary, textDecoration: 'none' }}>
                  Privacy Policy
                </Link>
              </span>
            </label>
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
                Creating account...
              </>
            ) : (
              <>
                <span>✅</span>
                Create Account
              </>
            )}
          </button>
        </form>

        {/* Divider & Google Sign In */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '16px',
          margin: '24px 0',
        }}>
          <div style={{ flex: 1, height: '1px', background: theme.border }} />
          <span style={{ color: theme.textMuted, fontSize: '14px' }}>or</span>
          <div style={{ flex: 1, height: '1px', background: theme.border }} />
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

        {/* Login Link */}
        <p style={{
          textAlign: 'center',
          marginTop: '24px',
          color: theme.textSecondary,
          fontSize: '14px',
        }}>
          Already have an account?{' '}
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
