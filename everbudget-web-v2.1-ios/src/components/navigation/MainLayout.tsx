import { useState, useEffect } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useTheme } from '@/theme';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { signOut } from '@/store/slices/authSlice';
import { navEmojis, aiEmojis, actionEmojis } from '@/constants/emojis';
import BottomNav from './BottomNav';

const navItems = [
  { path: '/', label: 'Dashboard', emoji: navEmojis.dashboard },
  { path: '/transactions', label: 'Transactions', emoji: navEmojis.transactions },
  { path: '/insights', label: 'AI Insights', emoji: aiEmojis.robot },
  { path: '/budgets', label: 'Budgets', emoji: navEmojis.budgets },
  { path: '/chat', label: 'AI Chat', emoji: aiEmojis.robot },
];

export default function MainLayout() {
  const { theme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector(state => state.auth);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(window.innerWidth >= 1024);

  useEffect(() => {
    const handleResize = () => setIsDesktop(window.innerWidth >= 1024);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleLogout = async () => {
    await dispatch(signOut());
    navigate('/login');
  };

  return (
    <div className="safe-area-full" style={{
      minHeight: '100dvh',
      background: theme.colors.background,
      display: 'flex',
    }}>
      {/* Desktop Sidebar */}
      {isDesktop && (
        <aside style={{
          width: '280px',
          background: theme.colors.card,
          borderRight: `1px solid ${theme.colors.border}`,
          display: 'flex',
          flexDirection: 'column',
          position: 'fixed',
          left: 0,
          top: 0,
          bottom: 0,
          zIndex: 50,
        }}>
          {/* Logo */}
          <div style={{
            padding: '24px',
            borderBottom: `1px solid ${theme.colors.border}`,
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
            }}>
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius: '14px',
                background: `linear-gradient(135deg, ${theme.colors.primary}, #4A0000)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '28px',
                boxShadow: `0 4px 16px ${theme.colors.primary}40`,
              }}>
                💰
              </div>
              <div>
                <h1 style={{
                  fontSize: '22px',
                  fontWeight: 700,
                  color: theme.colors.text,
                  margin: 0,
                }}>
                  EverBudget
                </h1>
                <p style={{ 
                  color: theme.colors.textMuted, 
                  fontSize: '12px',
                  margin: '2px 0 0 0',
                }}>
                  {aiEmojis.robot} AI Powered
                </p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav style={{ padding: '16px', flex: 1, overflow: 'auto' }}>
            {navItems.map(item => {
              const isActive = location.pathname === item.path || 
                (item.path !== '/' && location.pathname.startsWith(item.path));
              
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '14px 16px',
                    borderRadius: '12px',
                    color: isActive ? theme.colors.primary : theme.colors.textSecondary,
                    background: isActive ? `${theme.colors.primary}15` : 'transparent',
                    textDecoration: 'none',
                    fontWeight: 500,
                    marginBottom: '4px',
                    transition: 'all 0.2s',
                  }}
                >
                  <span style={{ fontSize: '22px' }}>{item.emoji}</span>
                  {item.label}
                </Link>
              );
            })}

            {/* Add Transaction Button */}
            <Link
              to="/add"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '14px 16px',
                borderRadius: '12px',
                background: `linear-gradient(135deg, ${theme.colors.primary}, #A52A2A)`,
                color: '#fff',
                textDecoration: 'none',
                fontWeight: 600,
                marginTop: '24px',
                boxShadow: `0 4px 16px ${theme.colors.primary}40`,
              }}
            >
              <span style={{ fontSize: '22px' }}>{actionEmojis.add}</span>
              Add Transaction
            </Link>
          </nav>

          {/* User Section */}
          <div style={{
            padding: '16px',
            borderTop: `1px solid ${theme.colors.border}`,
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              marginBottom: '12px',
            }}>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                background: theme.colors.primary,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '18px',
              }}>
                {user?.name?.[0]?.toUpperCase() || '👤'}
              </div>
              <div style={{ flex: 1, overflow: 'hidden' }}>
                <p style={{
                  color: theme.colors.text,
                  fontWeight: 600,
                  fontSize: '14px',
                  margin: 0,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}>
                  {user?.name || 'User'}
                </p>
                <p style={{
                  color: theme.colors.textMuted,
                  fontSize: '12px',
                  margin: 0,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}>
                  {user?.email}
                </p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              style={{
                width: '100%',
                padding: '10px',
                background: 'transparent',
                border: `1px solid ${theme.colors.border}`,
                borderRadius: '8px',
                color: theme.colors.textSecondary,
                fontSize: '13px',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
            >
              🚪 Sign Out
            </button>
          </div>
        </aside>
      )}

      {/* Mobile Header */}
      {!isDesktop && (
        <header className="safe-area-top" style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          height: '64px',
          background: `${theme.colors.card}F0`,
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderBottom: `1px solid ${theme.colors.border}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 16px',
          zIndex: 100,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '12px',
              background: `linear-gradient(135deg, ${theme.colors.primary}, #4A0000)`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '24px',
            }}>
              💰
            </div>
            <h1 style={{
              fontSize: '20px',
              fontWeight: 700,
              color: theme.colors.text,
            }}>
              EverBudget
            </h1>
          </div>
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            style={{
              width: '44px',
              height: '44px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'transparent',
              border: 'none',
              color: theme.colors.text,
              cursor: 'pointer',
              fontSize: '24px',
              borderRadius: '10px',
            }}
          >
            {isMobileMenuOpen ? '✕' : '☰'}
          </button>
        </header>
      )}

      {/* Mobile Menu Overlay */}
      {!isDesktop && isMobileMenuOpen && (
        <div 
          style={{
            position: 'fixed',
            top: '64px',
            left: 0,
            right: 0,
            bottom: 0,
            background: theme.colors.background,
            zIndex: 99,
            padding: '16px',
            animation: 'slideInRight 200ms ease-out',
          }}
          onClick={() => setIsMobileMenuOpen(false)}
        >
          {/* User Info Card */}
          <div style={{
            background: theme.colors.card,
            borderRadius: '16px',
            padding: '20px',
            marginBottom: '20px',
            border: `1px solid ${theme.colors.border}`,
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
            }}>
              <div style={{
                width: '56px',
                height: '56px',
                borderRadius: '50%',
                background: `linear-gradient(135deg, ${theme.colors.primary}, #A52A2A)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '28px',
                boxShadow: `0 4px 16px ${theme.colors.primary}40`,
              }}>
                {user?.name?.[0]?.toUpperCase() || '👤'}
              </div>
              <div>
                <p style={{
                  color: theme.colors.text,
                  fontWeight: 700,
                  fontSize: '18px',
                  margin: '0 0 4px 0',
                }}>
                  {user?.name || 'User'}
                </p>
                <p style={{
                  color: theme.colors.textMuted,
                  fontSize: '14px',
                  margin: 0,
                }}>
                  {user?.email}
                </p>
              </div>
            </div>
          </div>

          {/* Menu Items */}
          {navItems.map((item, index) => {
            const isActive = location.pathname === item.path || 
              (item.path !== '/' && location.pathname.startsWith(item.path));
            
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsMobileMenuOpen(false)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px',
                  padding: '16px',
                  borderRadius: '12px',
                  color: isActive ? theme.colors.primary : theme.colors.text,
                  background: isActive ? `${theme.colors.primary}15` : 'transparent',
                  textDecoration: 'none',
                  fontWeight: isActive ? 600 : 500,
                  fontSize: '17px',
                  marginBottom: '4px',
                  animation: `fadeInUp 300ms ease-out ${index * 50}ms both`,
                }}
              >
                <span style={{ fontSize: '26px' }}>{item.emoji}</span>
                {item.label}
              </Link>
            );
          })}

          <button
            onClick={handleLogout}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
              padding: '16px',
              borderRadius: '12px',
              color: theme.colors.error,
              background: 'transparent',
              border: 'none',
              fontWeight: 500,
              fontSize: '17px',
              width: '100%',
              textAlign: 'left',
              cursor: 'pointer',
              marginTop: '20px',
            }}
          >
            <span style={{ fontSize: '26px' }}>🚪</span>
            Sign Out
          </button>
        </div>
      )}

      {/* Main Content */}
      <main style={{
        flex: 1,
        overflow: 'auto',
        paddingTop: isDesktop ? 0 : '64px',
        paddingBottom: isDesktop ? 0 : '90px',
        marginLeft: isDesktop ? '280px' : 0,
      }}>
        <Outlet />
      </main>

      {/* Mobile Bottom Navigation */}
      {!isDesktop && <BottomNav />}
    </div>
  );
}
