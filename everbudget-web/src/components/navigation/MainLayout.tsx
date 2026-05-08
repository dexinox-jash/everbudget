/**
 * ============================================
 * MAIN LAYOUT - AURORA GLASS EDITION
 * ============================================
 * 
 * Architecture:
 * - Desktop: Fixed sidebar with full navigation
 * - Mobile: Fixed header + floating OrbitalNav
 * - Consistent route mapping between desktop and mobile
 * - Responsive design with breakpoint at 1024px
 */

import { useState, useEffect, useCallback } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { signOut } from '@/store/slices/authSlice';
import { OrbitalNav, type NavItemId } from './OrbitalNav';
import { auroraColors } from '@/theme/aurora';
import { 
  Home, 
  Wallet, 
  Tags,
  PieChart, 
  BarChart3,
  Plus,
  LogOut,
  Sparkles,
  Upload,
} from 'lucide-react';

// ============================================
// ROUTE MAPPINGS - Single source of truth
// ============================================

/**
 * Map routes to NavItemId for consistent navigation state
 */
const routeToNavId: Record<string, NavItemId> = {
  '/': 'home',
  '/transactions': 'transactions',
  '/categories': 'categories',
  '/budgets': 'budgets',
  '/import': 'import',
  '/insights': 'insights',
  '/analysis': 'analysis',
  '/profile': 'profile',
};

/**
 * Map NavItemId back to routes
 */
const navIdToRoute: Record<NavItemId, string> = {
  home: '/',
  transactions: '/transactions',
  categories: '/categories',
  budgets: '/budgets',
  import: '/import',
  insights: '/insights',
  analysis: '/analysis',
  profile: '/profile',
};

/**
 * Desktop navigation items
 * Organized by information hierarchy
 */
interface NavItem {
  path: string;
  label: string;
  icon: React.ComponentType<{ size?: number }>;
  section?: 'main' | 'import' | 'analysis' | 'settings';
}

const desktopNavItems: NavItem[] = [
  // Main Section - Primary actions
  { path: '/', label: 'Dashboard', icon: Home, section: 'main' },
  { path: '/transactions', label: 'Transactions', icon: Wallet, section: 'main' },
  { path: '/transactions/add', label: 'Add Transaction', icon: Plus, section: 'main' },
  
  // Organization Section
  { path: '/categories', label: 'Categories', icon: Tags, section: 'main' },
  { path: '/budgets', label: 'Budgets', icon: PieChart, section: 'main' },
  
  // Import Section
  { path: '/import', label: 'Import Statement', icon: Upload, section: 'import' },
  
  // Analysis Section
  { path: '/insights', label: 'Laura AI Insights', icon: Sparkles, section: 'analysis' },
  { path: '/analysis', label: 'Analysis', icon: BarChart3, section: 'analysis' },
];

// ============================================
// DESKTOP SIDEBAR COMPONENT
// ============================================

function DesktopSidebar({ 
  user, 
  location, 
  onLogout 
}: { 
  user: any; 
  location: ReturnType<typeof useLocation>;
  onLogout: () => void;
}) {
  return (
    <aside style={{
      width: '280px',
      background: auroraColors.elevated,
      borderRight: `1px solid ${auroraColors.glass.border}`,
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
        borderBottom: `1px solid ${auroraColors.glass.border}`,
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
        }}>
          {/* Logo */}
          <img 
            src="/icon-192.png"
            alt="EverBudget"
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '14px',
              boxShadow: `0 4px 24px ${auroraColors.primary.cyan}40`,
            }}
          />
          <div>
            <h1 style={{
              fontSize: '22px',
              fontWeight: 700,
              color: auroraColors.text.primary,
              margin: 0,
              letterSpacing: '-0.02em',
            }}>
              EverBudget
            </h1>
            <p style={{ 
              color: auroraColors.text.tertiary, 
              fontSize: '12px',
              margin: '2px 0 0 0',
            }}>
              <span style={{ color: auroraColors.primary.cyan }}>●</span> Laura AI Powered
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav style={{ padding: '16px', flex: 1, overflow: 'auto' }}>
        {/* Main Section */}
        <div style={{ marginBottom: '8px' }}>
          <p style={{
            fontSize: '11px',
            fontWeight: 600,
            color: auroraColors.text.tertiary,
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            padding: '0 16px 8px',
            margin: 0,
          }}>
            Main
          </p>
          {desktopNavItems
            .filter(item => item.section === 'main')
            .map(item => {
              const isActive = location.pathname === item.path || 
                (item.path !== '/' && location.pathname.startsWith(item.path));
              const isAddButton = item.path === '/add';
              
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: isAddButton ? '14px 16px' : '12px 16px',
                    borderRadius: isAddButton ? '16px' : '12px',
                    color: isAddButton 
                      ? auroraColors.void 
                      : isActive 
                        ? auroraColors.primary.cyan 
                        : auroraColors.text.secondary,
                    background: isAddButton
                      ? `linear-gradient(135deg, ${auroraColors.primary.cyan}, ${auroraColors.primary.blue})`
                      : isActive 
                        ? `${auroraColors.primary.cyan}15` 
                        : 'transparent',
                    textDecoration: 'none',
                    fontWeight: isAddButton ? 600 : 500,
                    marginBottom: isAddButton ? '16px' : '4px',
                    transition: 'all 0.2s',
                    boxShadow: isAddButton 
                      ? `0 4px 24px ${auroraColors.primary.cyan}40`
                      : 'none',
                  }}
                >
                  <item.icon size={isAddButton ? 22 : 20} />
                  {item.label}
                </Link>
              );
            })}
        </div>

        {/* Import Section */}
        <div style={{ marginBottom: '8px' }}>
          <p style={{
            fontSize: '11px',
            fontWeight: 600,
            color: auroraColors.text.tertiary,
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            padding: '0 16px 8px',
            margin: 0,
          }}>
            Import
          </p>
          {desktopNavItems
            .filter(item => item.section === 'import')
            .map(item => {
              const isActive = location.pathname === item.path || 
                location.pathname.startsWith(item.path);
              
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '12px 16px',
                    borderRadius: '12px',
                    color: isActive ? auroraColors.primary.cyan : auroraColors.text.secondary,
                    background: isActive ? `${auroraColors.primary.cyan}15` : 'transparent',
                    textDecoration: 'none',
                    fontWeight: 500,
                    marginBottom: '4px',
                    transition: 'all 0.2s',
                  }}
                >
                  <item.icon size={20} />
                  {item.label}
                </Link>
              );
            })}
        </div>

        {/* Analysis Section */}
        <div style={{ marginBottom: '8px' }}>
          <p style={{
            fontSize: '11px',
            fontWeight: 600,
            color: auroraColors.text.tertiary,
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            padding: '0 16px 8px',
            margin: 0,
          }}>
            Analysis
          </p>
          {desktopNavItems
            .filter(item => item.section === 'analysis')
            .map(item => {
              const isActive = location.pathname === item.path || 
                location.pathname.startsWith(item.path);
              
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '12px 16px',
                    borderRadius: '12px',
                    color: isActive ? auroraColors.primary.cyan : auroraColors.text.secondary,
                    background: isActive ? `${auroraColors.primary.cyan}15` : 'transparent',
                    textDecoration: 'none',
                    fontWeight: 500,
                    marginBottom: '4px',
                    transition: 'all 0.2s',
                  }}
                >
                  <item.icon size={20} />
                  {item.label}
                </Link>
              );
            })}
        </div>
      </nav>

      {/* User Section - Aurora Glass */}
      <div style={{
        padding: '16px',
        borderTop: `1px solid ${auroraColors.glass.border}`,
      }}>
        <Link 
          to="/profile"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            marginBottom: '12px',
            textDecoration: 'none',
          }}
        >
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            background: `linear-gradient(135deg, ${auroraColors.spending.coral}, ${auroraColors.spending.rose})`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '16px',
            fontWeight: 600,
            color: '#fff',
          }}>
            {user?.name?.[0]?.toUpperCase() || 'U'}
          </div>
          <div style={{ flex: 1, overflow: 'hidden' }}>
            <p style={{
              color: auroraColors.text.primary,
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
              color: auroraColors.text.tertiary,
              fontSize: '12px',
              margin: 0,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}>
              {user?.email}
            </p>
          </div>
        </Link>
        <button
          onClick={onLogout}
          style={{
            width: '100%',
            padding: '10px',
            background: 'transparent',
            border: `1px solid ${auroraColors.glass.border}`,
            borderRadius: '12px',
            color: auroraColors.text.secondary,
            fontSize: '13px',
            cursor: 'pointer',
            transition: 'all 0.2s',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
          }}
        >
          <LogOut size={16} />
          Sign Out
        </button>
      </div>
    </aside>
  );
}

// ============================================
// MOBILE HEADER COMPONENT
// ============================================

function MobileHeader({ user }: { user: any }) {
  
  return (
    <header 
      className="safe-area-top" 
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        height: '64px',
        background: `${auroraColors.elevated}F0`,
        backdropFilter: 'blur(24px) saturate(180%)',
        WebkitBackdropFilter: 'blur(24px) saturate(180%)',
        borderBottom: `1px solid ${auroraColors.glass.border}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 16px',
        zIndex: 100,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <img 
          src="/icon-192.png"
          alt="EverBudget"
          style={{
            width: '40px',
            height: '40px',
            borderRadius: '12px',
            boxShadow: `0 4px 16px ${auroraColors.primary.cyan}40`,
          }}
        />
        <h1 style={{
          fontSize: '20px',
          fontWeight: 700,
          color: auroraColors.text.primary,
          letterSpacing: '-0.02em',
        }}>
          EverBudget
        </h1>
      </div>
      {/* Profile Button */}
      <Link
        to="/profile"
        style={{
          width: '40px',
          height: '40px',
          borderRadius: '50%',
          background: `linear-gradient(135deg, ${auroraColors.spending.coral}, ${auroraColors.spending.rose})`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          textDecoration: 'none',
          fontSize: '16px',
          fontWeight: 600,
          color: '#fff',
        }}
      >
        {user?.name?.[0]?.toUpperCase() || 'U'}
      </Link>
    </header>
  );
}

// ============================================
// MAIN LAYOUT COMPONENT
// ============================================

export default function MainLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector(state => state.auth);
  
  // Responsive breakpoint check
  const [isDesktop, setIsDesktop] = useState(window.innerWidth >= 1024);

  useEffect(() => {
    const handleResize = () => setIsDesktop(window.innerWidth >= 1024);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Get current active tab from route
  const activeTab: NavItemId = routeToNavId[location.pathname] || 'home';

  // Handle navigation change from OrbitalNav
  const handleNavChange = useCallback((tabId: NavItemId) => {
    navigate(navIdToRoute[tabId]);
  }, [navigate]);

  const handleLogout = async () => {
    await dispatch(signOut());
    navigate('/login');
  };

  return (
    <div 
      className="safe-area-full" 
      style={{
        minHeight: '100dvh',
        background: auroraColors.void,
        display: 'flex',
      }}
    >
      {/* Desktop Sidebar */}
      {isDesktop && (
        <DesktopSidebar 
          user={user} 
          location={location} 
          onLogout={handleLogout}
        />
      )}

      {/* Mobile Header */}
      {!isDesktop && <MobileHeader user={user} />}

      {/* Main Content */}
      <main style={{
        flex: 1,
        overflow: 'auto',
        paddingTop: isDesktop ? 0 : '64px',
        paddingBottom: isDesktop ? 0 : '100px',
        marginLeft: isDesktop ? '280px' : 0,
        background: auroraColors.void,
      }}>
        <Outlet />
      </main>

      {/* Mobile Bottom Navigation */}
      {!isDesktop && (
        <OrbitalNav 
          activeTab={activeTab} 
          onTabChange={handleNavChange}
        />
      )}
    </div>
  );
}
