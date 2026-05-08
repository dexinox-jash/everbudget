/**
 * Main Layout Component
 * Provides sidebar navigation and main content area with animations
 */

import { useEffect } from 'react';
import { Outlet, useLocation, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutDashboard, 
  Receipt, 
  PieChart, 
  TrendingUp, 
  Target, 
  Settings, 
  User,
  Menu,
  X,
  Sun,
  Moon,
  ScanLine
} from 'lucide-react';
import { useAppSelector, useAppDispatch } from '@store';
import { toggleSidebar, toggleTheme, setActiveRoute } from '@store/slices/uiSlice';

const menuItems = [
  { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/scanner', icon: ScanLine, label: 'Scan Receipt' },
  { path: '/transactions', icon: Receipt, label: 'Transactions' },
  { path: '/budget', icon: PieChart, label: 'Budget' },
  { path: '/analytics', icon: TrendingUp, label: 'Analytics' },
  { path: '/goals', icon: Target, label: 'Goals' },
];

const bottomMenuItems = [
  { path: '/settings', icon: Settings, label: 'Settings' },
  { path: '/profile', icon: User, label: 'Profile' },
];

export const MainLayout = () => {
  const location = useLocation();
  const dispatch = useAppDispatch();
  const { isSidebarOpen, theme } = useAppSelector((state) => state.ui);
  const { user } = useAppSelector((state) => state.auth);
  
  useEffect(() => {
    dispatch(setActiveRoute(location.pathname));
  }, [location.pathname, dispatch]);
  
  const isActive = (path: string) => location.pathname === path;
  
  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Mobile Overlay */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => dispatch(toggleSidebar())}
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          />
        )}
      </AnimatePresence>
      
      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ 
          width: isSidebarOpen ? 260 : 80,
          x: 0 
        }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        className={`
          fixed lg:static inset-y-0 left-0 z-50
          bg-card border-r border-border
          flex flex-col
          ${isSidebarOpen ? 'px-4' : 'px-2'}
        `}
      >
        {/* Logo */}
        <div className={`h-16 flex items-center ${isSidebarOpen ? 'px-2' : 'justify-center'}`}>
          {isSidebarOpen ? (
            <Link to="/dashboard" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-coral-500 flex items-center justify-center">
                <span className="text-white font-bold text-lg">E</span>
              </div>
              <span className="font-display font-bold text-xl text-gradient">
                Everbudget
              </span>
            </Link>
          ) : (
            <Link to="/dashboard" className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary-500 to-coral-500 flex items-center justify-center">
              <span className="text-white font-bold text-lg">E</span>
            </Link>
          )}
        </div>
        
        {/* Main Menu */}
        <nav className="flex-1 py-6 space-y-1 overflow-y-auto scrollbar-hide">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`
                flex items-center gap-3 px-3 py-2.5 rounded-xl
                transition-all duration-200 group
                ${isActive(item.path) 
                  ? 'bg-primary-500/10 text-primary-500' 
                  : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                }
                ${!isSidebarOpen && 'justify-center'}
              `}
            >
              <item.icon 
                size={22} 
                className={`
                  transition-transform duration-200
                  group-hover:scale-110
                  ${isActive(item.path) && 'animate-pulse'}
                `} 
              />
              {isSidebarOpen && (
                <motion.span 
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="font-medium"
                >
                  {item.label}
                </motion.span>
              )}
              {isActive(item.path) && isSidebarOpen && (
                <motion.div
                  layoutId="activeIndicator"
                  className="ml-auto w-1.5 h-1.5 rounded-full bg-primary-500"
                />
              )}
            </Link>
          ))}
        </nav>
        
        {/* Bottom Menu */}
        <div className="py-4 space-y-1 border-t border-border">
          {bottomMenuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`
                flex items-center gap-3 px-3 py-2.5 rounded-xl
                transition-all duration-200 group
                ${isActive(item.path) 
                  ? 'bg-primary-500/10 text-primary-500' 
                  : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                }
                ${!isSidebarOpen && 'justify-center'}
              `}
            >
              <item.icon size={22} className="transition-transform duration-200 group-hover:scale-110" />
              {isSidebarOpen && (
                <motion.span 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="font-medium"
                >
                  {item.label}
                </motion.span>
              )}
            </Link>
          ))}
          
          {/* Theme Toggle */}
          <button
            onClick={() => dispatch(toggleTheme())}
            className={`
              flex items-center gap-3 px-3 py-2.5 rounded-xl
              text-muted-foreground hover:bg-accent hover:text-foreground
              transition-all duration-200 w-full
              ${!isSidebarOpen && 'justify-center'}
            `}
          >
            {theme === 'dark' ? <Sun size={22} /> : <Moon size={22} />}
            {isSidebarOpen && <span className="font-medium">{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>}
          </button>
        </div>
        
        {/* User Profile */}
        {isSidebarOpen && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 border-t border-border"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-coral-500 flex items-center justify-center text-white font-semibold">
                {user?.displayName?.[0] || 'U'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{user?.displayName || 'User'}</p>
                <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
              </div>
            </div>
          </motion.div>
        )}
      </motion.aside>
      
      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header */}
        <header className="h-16 border-b border-border bg-card/50 backdrop-blur-sm flex items-center justify-between px-6">
          <button
            onClick={() => dispatch(toggleSidebar())}
            className="p-2 rounded-lg hover:bg-accent transition-colors"
          >
            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </span>
          </div>
        </header>
        
        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="max-w-7xl mx-auto"
          >
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
