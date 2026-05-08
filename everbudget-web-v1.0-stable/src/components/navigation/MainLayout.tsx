import { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useTheme } from '@/theme';
import { navEmojis, aiEmojis, actionEmojis } from '@/constants/emojis';

const navItems = [
  { path: '/', label: 'Dashboard', emoji: navEmojis.dashboard },
  { path: '/transactions', label: 'Transactions', emoji: navEmojis.transactions },
  { path: '/insights', label: 'AI Insights', emoji: aiEmojis.robot },
  { path: '/budgets', label: 'Budgets', emoji: navEmojis.budgets },
];

export default function MainLayout() {
  const { theme } = useTheme();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div style={{
      minHeight: '100vh',
      background: theme.colors.background,
      display: 'flex',
    }}>
      {/* Desktop Sidebar */}
      <aside style={{
        width: '260px',
        background: theme.colors.card,
        borderRight: `1px solid ${theme.colors.border}`,
        display: 'none',
        flexDirection: 'column',
        '@media (min-width: 1024px)': {
          display: 'flex',
        },
      } as React.CSSProperties}>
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
            <img 
              src="/logo.png" 
              alt="EverBudget AI" 
              style={{ width: '40px', height: '40px', borderRadius: '10px' }}
            />
            <div>
              <h1 style={{
                fontSize: '20px',
                fontWeight: 700,
                color: theme.colors.primary,
              }}>
                EverBudget
              </h1>
              <p style={{ color: theme.colors.textMuted, fontSize: '11px' }}>
                {aiEmojis.robot} AI Powered
              </p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav style={{ padding: '16px', flex: 1 }}>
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
                  borderRadius: '10px',
                  color: isActive ? theme.colors.primary : theme.colors.textSecondary,
                  background: isActive ? `${theme.colors.primary}15` : 'transparent',
                  textDecoration: 'none',
                  fontWeight: 500,
                  marginBottom: '4px',
                  transition: 'all 0.2s',
                }}
              >
                <span style={{ fontSize: '20px' }}>{item.emoji}</span>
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
              borderRadius: '10px',
              background: theme.colors.primary,
              color: '#fff',
              textDecoration: 'none',
              fontWeight: 600,
              marginTop: '24px',
            }}
          >
            <span style={{ fontSize: '20px' }}>{actionEmojis.add}</span>
            Add Transaction
          </Link>
        </nav>

        {/* Footer */}
        <div style={{
          padding: '16px',
          borderTop: `1px solid ${theme.colors.border}`,
          color: theme.colors.textMuted,
          fontSize: '12px',
          textAlign: 'center',
        }}>
          v2.0 Web {aiEmojis.sparkle}
        </div>
      </aside>

      {/* Mobile Header */}
      <header style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        height: '64px',
        background: theme.colors.card,
        borderBottom: `1px solid ${theme.colors.border}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 16px',
        zIndex: 100,
        '@media (min-width: 1024px)': {
          display: 'none',
        },
      } as React.CSSProperties}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <img 
            src="/logo.png" 
            alt="EverBudget" 
            style={{ width: '36px', height: '36px', borderRadius: '8px' }}
          />
          <h1 style={{
            fontSize: '18px',
            fontWeight: 700,
            color: theme.colors.primary,
          }}>
            EverBudget
          </h1>
        </div>
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          style={{
            padding: '8px',
            background: 'transparent',
            border: 'none',
            color: theme.colors.text,
            cursor: 'pointer',
            fontSize: '24px',
          }}
        >
          {isMobileMenuOpen ? actionEmojis.close : '☰'}
        </button>
      </header>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div style={{
          position: 'fixed',
          top: '64px',
          left: 0,
          right: 0,
          bottom: 0,
          background: theme.colors.card,
          zIndex: 99,
          padding: '16px',
          '@media (min-width: 1024px)': {
            display: 'none',
          },
        } as React.CSSProperties}>
          {navItems.map(item => {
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
                  gap: '12px',
                  padding: '16px',
                  borderRadius: '10px',
                  color: isActive ? theme.colors.primary : theme.colors.textSecondary,
                  background: isActive ? `${theme.colors.primary}15` : 'transparent',
                  textDecoration: 'none',
                  fontWeight: 500,
                  marginBottom: '8px',
                }}
              >
                <span style={{ fontSize: '24px' }}>{item.emoji}</span>
                {item.label}
              </Link>
            );
          })}

          <Link
            to="/add"
            onClick={() => setIsMobileMenuOpen(false)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '16px',
              borderRadius: '10px',
              background: theme.colors.primary,
              color: '#fff',
              textDecoration: 'none',
              fontWeight: 600,
              marginTop: '16px',
            }}
          >
            <span style={{ fontSize: '24px' }}>{actionEmojis.add}</span>
            Add Transaction
          </Link>
        </div>
      )}

      {/* Main Content */}
      <main style={{
        flex: 1,
        overflow: 'auto',
        paddingTop: '64px',
        '@media (min-width: 1024px)': {
          paddingTop: 0,
        },
      } as React.CSSProperties}>
        <Outlet />
      </main>

      {/* Mobile Bottom Navigation */}
      <nav style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        height: '64px',
        background: theme.colors.card,
        borderTop: `1px solid ${theme.colors.border}`,
        display: 'flex',
        justifyContent: 'space-around',
        alignItems: 'center',
        zIndex: 100,
        '@media (min-width: 1024px)': {
          display: 'none',
        },
      } as React.CSSProperties}>
        {navItems.slice(0, 4).map(item => {
          const isActive = location.pathname === item.path || 
            (item.path !== '/' && location.pathname.startsWith(item.path));
          
          return (
            <Link
              key={item.path}
              to={item.path}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '4px',
                padding: '8px',
                color: isActive ? theme.colors.primary : theme.colors.textMuted,
                textDecoration: 'none',
                fontSize: '10px',
              }}
            >
              <span style={{ fontSize: '20px' }}>{item.emoji}</span>
              {item.label.split(' ')[0]}
            </Link>
          );
        })}
        
        <Link
          to="/add"
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '4px',
            padding: '8px',
            color: theme.colors.primary,
            textDecoration: 'none',
            fontSize: '10px',
          }}
        >
          <span style={{ fontSize: '20px' }}>{actionEmojis.add}</span>
          Add
        </Link>
      </nav>
    </div>
  );
}
