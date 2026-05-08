/**
 * 👤 Profile Screen
 * User profile management and app settings
 */

import { useState, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { signOut, clearError } from '@/store/slices/authSlice';
import { useNavigate } from 'react-router-dom';
import { actionEmojis, financeEmojis } from '@/constants/emojis';
import { auroraColors, glass } from '@/theme/aurora';

export default function ProfileScreen() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user, error } = useAppSelector(state => state.auth);
  
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [showSuccessToast, setShowSuccessToast] = useState<string | null>(null);

  // Clear errors on mount
  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await dispatch(signOut()).unwrap();
      navigate('/login');
    } catch (error) {
      console.error('Sign out failed:', error);
    } finally {
      setIsSigningOut(false);
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setShowSuccessToast(`${label} copied!`);
    setTimeout(() => setShowSuccessToast(null), 2000);
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: auroraColors.void,
      paddingBottom: '100px',
    }}>
      {/* Header */}
      <div style={{
        padding: '24px 20px',
        background: auroraColors.elevated,
        borderBottom: `1px solid ${auroraColors.glass.border}`,
      }}>
        <h1 style={{
          fontSize: '28px',
          fontWeight: 700,
          color: auroraColors.text.primary,
          margin: 0,
        }}>
          Profile
        </h1>
        <p style={{
          color: auroraColors.text.secondary,
          marginTop: '4px',
          fontSize: '14px',
        }}>
          Manage your account and preferences
        </p>
      </div>

      {/* Success Toast */}
      {showSuccessToast && (
        <div style={{
          position: 'fixed',
          top: '80px',
          left: '50%',
          transform: 'translateX(-50%)',
          background: auroraColors.primary.cyan,
          color: auroraColors.void,
          padding: '12px 24px',
          borderRadius: '12px',
          fontWeight: 600,
          fontSize: '14px',
          zIndex: 1000,
          animation: 'slideDown 0.3s ease',
          boxShadow: `0 4px 20px ${auroraColors.primary.cyan}40`,
        }}>
          {showSuccessToast}
        </div>
      )}

      {/* Profile Card */}
      <div style={{ padding: '20px' }}>
        <div style={{
          background: glass.card.background,
          backdropFilter: glass.card.backdropFilter,
          border: `1px solid ${auroraColors.glass.border}`,
          borderRadius: '20px',
          padding: '24px',
          display: 'flex',
          alignItems: 'center',
          gap: '16px',
        }}>
          {/* Avatar */}
          <div style={{
            width: '72px',
            height: '72px',
            borderRadius: '50%',
            background: `linear-gradient(135deg, ${auroraColors.spending.coral}, ${auroraColors.spending.rose})`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '32px',
            fontWeight: 700,
            color: '#fff',
            flexShrink: 0,
          }}>
            {user?.name?.[0]?.toUpperCase() || 'U'}
          </div>

          {/* User Info */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <h2 style={{
              fontSize: '20px',
              fontWeight: 600,
              color: auroraColors.text.primary,
              margin: '0 0 4px 0',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}>
              {user?.name || 'User'}
            </h2>
            <p style={{
              fontSize: '14px',
              color: auroraColors.text.secondary,
              margin: 0,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}>
              {user?.email}
            </p>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              marginTop: '8px',
            }}>
              <span style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                background: auroraColors.primary.cyan,
              }} />
              <span style={{
                fontSize: '12px',
                color: auroraColors.text.tertiary,
              }}>
                Active Account
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Account Section */}
      <div style={{ padding: '0 20px 20px' }}>
        <h3 style={{
          fontSize: '13px',
          fontWeight: 600,
          color: auroraColors.text.tertiary,
          textTransform: 'uppercase',
          letterSpacing: '0.5px',
          marginBottom: '12px',
          paddingLeft: '4px',
        }}>
          Account Information
        </h3>

        <div style={{
          background: glass.card.background,
          backdropFilter: glass.card.backdropFilter,
          border: `1px solid ${auroraColors.glass.border}`,
          borderRadius: '16px',
          overflow: 'hidden',
        }}>
          {/* User ID */}
          <div
            onClick={() => user?.id && copyToClipboard(user.id, 'User ID')}
            style={{
              padding: '16px 20px',
              borderBottom: `1px solid ${auroraColors.glass.border}`,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <div style={{
                fontSize: '12px',
                color: auroraColors.text.tertiary,
                marginBottom: '2px',
              }}>
                User ID
              </div>
              <div style={{
                fontSize: '14px',
                color: auroraColors.text.primary,
                fontFamily: 'monospace',
              }}>
                {user?.id ? `${user.id.slice(0, 8)}...${user.id.slice(-4)}` : 'N/A'}
              </div>
            </div>
            <span style={{ fontSize: '20px' }}>{actionEmojis.copy}</span>
          </div>

          {/* Email */}
          <div
            onClick={() => user?.email && copyToClipboard(user.email, 'Email')}
            style={{
              padding: '16px 20px',
              borderBottom: `1px solid ${auroraColors.glass.border}`,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <div style={{
                fontSize: '12px',
                color: auroraColors.text.tertiary,
                marginBottom: '2px',
              }}>
                Email
              </div>
              <div style={{
                fontSize: '14px',
                color: auroraColors.text.primary,
              }}>
                {user?.email || 'Not available'}
              </div>
            </div>
            <span style={{ fontSize: '20px' }}>{actionEmojis.copy}</span>
          </div>

          {/* Currency */}
          <div style={{
            padding: '16px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
            <div>
              <div style={{
                fontSize: '12px',
                color: auroraColors.text.tertiary,
                marginBottom: '2px',
              }}>
                Currency
              </div>
              <div style={{
                fontSize: '14px',
                color: auroraColors.text.primary,
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}>
                <span style={{ fontSize: '20px' }}>{financeEmojis.dollar}</span>
                USD ($)
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* App Section */}
      <div style={{ padding: '0 20px 20px' }}>
        <h3 style={{
          fontSize: '13px',
          fontWeight: 600,
          color: auroraColors.text.tertiary,
          textTransform: 'uppercase',
          letterSpacing: '0.5px',
          marginBottom: '12px',
          paddingLeft: '4px',
        }}>
          App Information
        </h3>

        <div style={{
          background: glass.card.background,
          backdropFilter: glass.card.backdropFilter,
          border: `1px solid ${auroraColors.glass.border}`,
          borderRadius: '16px',
          overflow: 'hidden',
        }}>
          {/* Version */}
          <div style={{
            padding: '16px 20px',
            borderBottom: `1px solid ${auroraColors.glass.border}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
            <div>
              <div style={{
                fontSize: '12px',
                color: auroraColors.text.tertiary,
                marginBottom: '2px',
              }}>
                Version
              </div>
              <div style={{
                fontSize: '14px',
                color: auroraColors.text.primary,
              }}>
                2.0.0 (Build 2024.03)
              </div>
            </div>
          </div>

          {/* AI Assistant */}
          <div style={{
            padding: '16px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
            <div>
              <div style={{
                fontSize: '12px',
                color: auroraColors.text.tertiary,
                marginBottom: '2px',
              }}>
                AI Assistant
              </div>
              <div style={{
                fontSize: '14px',
                color: auroraColors.primary.cyan,
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}>
                <span>🤖</span>
                Laura AI
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Danger Zone */}
      <div style={{ padding: '0 20px 40px' }}>
        <h3 style={{
          fontSize: '13px',
          fontWeight: 600,
          color: auroraColors.spending.coral,
          textTransform: 'uppercase',
          letterSpacing: '0.5px',
          marginBottom: '12px',
          paddingLeft: '4px',
        }}>
          Account Actions
        </h3>

        <button
          onClick={handleSignOut}
          disabled={isSigningOut}
          style={{
            width: '100%',
            padding: '16px 20px',
            background: `${auroraColors.spending.coral}15`,
            border: `1px solid ${auroraColors.spending.coral}30`,
            borderRadius: '16px',
            color: auroraColors.spending.coral,
            fontSize: '16px',
            fontWeight: 600,
            cursor: isSigningOut ? 'not-allowed' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '10px',
            opacity: isSigningOut ? 0.7 : 1,
          }}
        >
          {isSigningOut ? (
            <>
              <span style={{ animation: 'spin 1s linear infinite' }}>⏳</span>
              Signing out...
            </>
          ) : (
            <>
              <span style={{ fontSize: '20px' }}>{actionEmojis.logout}</span>
              Sign Out
            </>
          )}
        </button>

        {error && (
          <div style={{
            marginTop: '12px',
            padding: '12px 16px',
            background: `${auroraColors.spending.coral}15`,
            border: `1px solid ${auroraColors.spending.coral}30`,
            borderRadius: '12px',
            color: auroraColors.spending.coral,
            fontSize: '14px',
            textAlign: 'center',
          }}>
            {error}
          </div>
        )}
      </div>

      <style>{`
        @keyframes slideDown {
          from { opacity: 0; transform: translateX(-50%) translateY(-10px); }
          to { opacity: 1; transform: translateX(-50%) translateY(0); }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
