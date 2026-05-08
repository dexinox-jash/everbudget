/**
 * ============================================
 * APP - EVERBUDGET WEB
 * ============================================
 */

import { useEffect, Suspense, lazy, useState, useRef, useCallback } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Provider as ReduxProvider } from 'react-redux';
import { ThemeProvider } from '@/theme';
import { store } from '@/store';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { getCurrentUser, setUser, clearError } from '@/store/slices/authSlice';
import { authService } from '@/services/firebaseAuth';
import MainLayout from '@/components/navigation/MainLayout';
import { auroraColors } from '@/theme/aurora';

// Lazy load screens for code splitting
const DashboardScreen = lazy(() => import('@/screens/DashboardScreen'));
const TransactionsScreen = lazy(() => import('@/screens/TransactionsScreen'));
const AddTransactionScreen = lazy(() => import('@/screens/AddTransactionScreen'));
const BudgetScreen = lazy(() => import('@/screens/BudgetScreen'));
const InsightsScreen = lazy(() => import('@/screens/InsightsScreen'));
const CategoriesScreen = lazy(() => import('@/screens/CategoriesScreen'));
const AIChatScreen = lazy(() => import('@/screens/AIChatScreen'));
const AnalysisScreen = lazy(() => import('@/screens/AnalysisScreen'));
const ProfileScreen = lazy(() => import('@/screens/ProfileScreen'));
const ImportStatementScreen = lazy(() => import('@/screens/ImportStatementScreen'));
const LoginScreen = lazy(() => import('@/screens/auth/LoginScreen'));
const RegisterScreen = lazy(() => import('@/screens/auth/RegisterScreen'));
const ForgotPasswordScreen = lazy(() => import('@/screens/auth/ForgotPasswordScreen'));

// ============================================
// LOADING COMPONENTS
// ============================================

// ============================================
// GLOBAL LOADER WITH BYPASS
// ============================================

interface GlobalLoaderProps {
  onBypass?: () => void;
  bypassAfter?: number;
}

function GlobalLoader({ onBypass, bypassAfter = 8000 }: GlobalLoaderProps) {
  const [showBypass, setShowBypass] = useState(false);

  useEffect(() => {
    if (!onBypass) return;
    const timer = setTimeout(() => {
      setShowBypass(true);
    }, bypassAfter);
    return () => clearTimeout(timer);
  }, [bypassAfter, onBypass]);

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: auroraColors.void,
      color: auroraColors.text.primary,
    }}>
      <div style={{ textAlign: 'center', maxWidth: '400px', padding: '24px' }}>
        {/* Logo */}
        <img 
          src="/icon-192.png" 
          alt="EverBudget"
          style={{ 
            width: '80px',
            height: '80px',
            marginBottom: '24px',
            animation: 'pulse 1.5s ease-in-out infinite',
          }}
        />
        <div style={{
          width: '48px',
          height: '48px',
          border: `3px solid ${auroraColors.glass[200]}`,
          borderTop: `3px solid ${auroraColors.primary.cyan}`,
          borderRadius: '50%',
          animation: 'spin 1s linear infinite',
          margin: '0 auto 16px',
        }} />
        <p style={{ color: auroraColors.text.secondary }}>Loading EverBudget...</p>
        
        {showBypass && onBypass && (
          <div style={{ marginTop: '32px' }}>
            <p style={{ color: auroraColors.text.tertiary, fontSize: '14px', marginBottom: '16px' }}>
              Taking longer than expected? You can continue to the login screen.
            </p>
            <button
              onClick={onBypass}
              style={{
                padding: '12px 24px',
                background: auroraColors.glass[300],
                border: `1px solid ${auroraColors.glass[400]}`,
                borderRadius: '10px',
                color: auroraColors.text.primary,
                fontSize: '14px',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = auroraColors.glass[400];
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = auroraColors.glass[300];
              }}
            >
              Continue to Login
            </button>
          </div>
        )}
        
        <style>{`
          @keyframes spin { 
            0% { transform: rotate(0deg); } 
            100% { transform: rotate(360deg); } 
          }
          @keyframes pulse {
            0%, 100% { opacity: 0.8; }
            50% { opacity: 1; }
          }
        `}</style>
      </div>
    </div>
  );
}

function PageLoader() {
  return (
    <div style={{
      minHeight: '50vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: auroraColors.text.primary,
    }}>
      <div style={{
        width: '40px',
        height: '40px',
        border: `3px solid ${auroraColors.glass[200]}`,
        borderTop: `3px solid ${auroraColors.primary.cyan}`,
        borderRadius: '50%',
        animation: 'spin 1s linear infinite',
      }} />
      <style>{`
        @keyframes spin { 
          0% { transform: rotate(0deg); } 
          100% { transform: rotate(360deg); } 
        }
      `}</style>
    </div>
  );
}

// ============================================
// ROUTE WRAPPER COMPONENTS
// ============================================

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading: authLoading, error } = useAppSelector(state => state.auth);

  console.log('[ProtectedRoute] Auth state:', { isAuthenticated, isLoading: authLoading, hasError: !!error });

  // Only wait for auth check, not data loading
  if (authLoading) {
    console.log('[ProtectedRoute] Waiting for auth check...');
    return <GlobalLoader />;
  }

  if (!isAuthenticated) {
    console.log('[ProtectedRoute] Not authenticated, redirecting to login');
    return <Navigate to="/login" replace />;
  }

  console.log('[ProtectedRoute] Authenticated, rendering children');
  return <>{children}</>;
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading: authLoading } = useAppSelector(state => state.auth);

  // Only wait for auth check, not data loading
  if (authLoading) {
    return <GlobalLoader />;
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

// ============================================
// AUTH INITIALIZER - Fixed
// ============================================

function AuthInitializer({ children }: { children: React.ReactNode }) {
  const dispatch = useAppDispatch();
  const [isInitializing, setIsInitializing] = useState(true);
  const [initError, setInitError] = useState<string | null>(null);
  const initStarted = useRef(false);

  const handleBypass = useCallback(() => {
    console.log('[Auth] User bypassed initialization');
    setIsInitializing(false);
    dispatch(clearError());
  }, [dispatch]);

  useEffect(() => {
    // Prevent double initialization in StrictMode
    if (initStarted.current) {
      console.log('[Auth] Already initialized, skipping');
      return;
    }
    initStarted.current = true;

    let unsubscribe: (() => void) | null = null;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    const initializeAuth = async () => {
      console.log('[Auth] Starting initialization...');
      try {
        // Set a maximum wait time for auth initialization
        const initPromise = dispatch(getCurrentUser()).unwrap();
        
        // Add timeout to prevent infinite loading (reduced to 6s for faster UX)
        const timeoutPromise = new Promise((_, reject) => {
          timeoutId = setTimeout(() => {
            reject(new Error('Auth initialization timeout after 6s'));
          }, 6000); // 6 second timeout
        });

        // Race between auth check and timeout
        console.log('[Auth] Waiting for auth check...');
        const result = await Promise.race([initPromise, timeoutPromise]);
        console.log('[Auth] Auth check complete, user:', result ? 'authenticated' : 'not authenticated');
        
        // Set up auth state listener AFTER initial check completes
        unsubscribe = authService.onAuthStateChange((user) => {
          console.log('[Auth] State changed:', user ? 'authenticated' : 'not authenticated');
          dispatch(setUser(user));
        });
        
        setIsInitializing(false);
        console.log('[Auth] Initialization complete');
      } catch (error) {
        console.error('[Auth] Initialization error:', error);
        setInitError(error instanceof Error ? error.message : 'Unknown error');
        // Even on error, we let the user continue (they'll see login screen)
        setIsInitializing(false);
        dispatch(clearError());
      }
    };

    initializeAuth();

    return () => {
      console.log('[Auth] Cleanup');
      if (timeoutId) clearTimeout(timeoutId);
      if (unsubscribe) unsubscribe();
    };
  }, [dispatch]);

  // Show loader while initializing auth
  if (isInitializing) {
    return <GlobalLoader onBypass={handleBypass} bypassAfter={6000} />;
  }

  // If there was an error, log it but still render children (they'll handle auth state)
  if (initError) {
    console.warn('[Auth] Proceeding despite error:', initError);
  }

  return <>{children}</>;
}

// ============================================
// APP ROUTES
// ============================================

function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={
        <PublicRoute>
          <Suspense fallback={<PageLoader />}>
            <LoginScreen />
          </Suspense>
        </PublicRoute>
      } />
      <Route path="/register" element={
        <PublicRoute>
          <Suspense fallback={<PageLoader />}>
            <RegisterScreen />
          </Suspense>
        </PublicRoute>
      } />
      <Route path="/forgot-password" element={
        <PublicRoute>
          <Suspense fallback={<PageLoader />}>
            <ForgotPasswordScreen />
          </Suspense>
        </PublicRoute>
      } />
      
      {/* Protected Routes */}
      <Route path="/" element={
        <ProtectedRoute>
          <MainLayout />
        </ProtectedRoute>
      }>
        {/* Dashboard */}
        <Route index element={
          <Suspense fallback={<PageLoader />}>
            <DashboardScreen />
          </Suspense>
        } />
        
        {/* Transactions */}
        <Route path="transactions" element={
          <Suspense fallback={<PageLoader />}>
            <TransactionsScreen />
          </Suspense>
        } />
        <Route path="transactions/add" element={
          <Suspense fallback={<PageLoader />}>
            <AddTransactionScreen />
          </Suspense>
        } />
        
        {/* Categories */}
        <Route path="categories" element={
          <Suspense fallback={<PageLoader />}>
            <CategoriesScreen />
          </Suspense>
        } />
        
        {/* Budgets */}
        <Route path="budgets" element={
          <Suspense fallback={<PageLoader />}>
            <BudgetScreen />
          </Suspense>
        } />
        
        {/* Insights */}
        <Route path="insights" element={
          <Suspense fallback={<PageLoader />}>
            <InsightsScreen />
          </Suspense>
        } />
        
        {/* Analysis */}
        <Route path="analysis" element={
          <Suspense fallback={<PageLoader />}>
            <AnalysisScreen />
          </Suspense>
        } />

        {/* Import Bank Statement */}
        <Route path="import" element={
          <Suspense fallback={<PageLoader />}>
            <ImportStatementScreen />
          </Suspense>
        } />
        
        {/* Profile */}
        <Route path="profile" element={
          <Suspense fallback={<PageLoader />}>
            <ProfileScreen />
          </Suspense>
        } />

        {/* AI Chat - accessible via dashboard */}
        <Route path="chat" element={
          <Suspense fallback={<PageLoader />}>
            <AIChatScreen />
          </Suspense>
        } />
      </Route>
      
      {/* Catch all - redirect to dashboard */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

// ============================================
// MAIN APP
// ============================================

function App() {
  return (
    <ReduxProvider store={store}>
      <ThemeProvider>
        <Router>
          <AuthInitializer>
            <AppRoutes />
          </AuthInitializer>
        </Router>
      </ThemeProvider>
    </ReduxProvider>
  );
}

export default App;
