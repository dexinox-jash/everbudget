import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Provider as ReduxProvider } from 'react-redux';
import { ThemeProvider } from '@/theme';
import { store } from '@/store';

// Mobile-first styles
import '@/styles/mobile.css';
import '@/styles/animations.css';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { getCurrentUser, setUser } from '@/store/slices/authSlice';
import { authService } from '@/services/firebaseAuth';
import MainLayout from '@/components/navigation/MainLayout';
import { 
  DashboardScreen, 
  TransactionsScreen, 
  AddTransactionScreen,
  BudgetScreen,
  InsightsScreen,
  AIChatScreen,
} from '@/screens';
import { 
  LoginScreen, 
  RegisterScreen, 
  ForgotPasswordScreen 
} from '@/screens/auth';

// Protected Route wrapper
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAppSelector(state => state.auth);

  if (isLoading) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#0A0A0A',
        color: '#fff',
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>🤖</div>
          <div style={{
            width: '48px',
            height: '48px',
            border: '3px solid #222',
            borderTop: '3px solid #8B0000',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 16px',
          }} />
          <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

// Public Route wrapper (redirects to home if authenticated)
function PublicRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAppSelector(state => state.auth);

  if (isLoading) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#0A0A0A',
        color: '#fff',
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>🤖</div>
          <div style={{
            width: '48px',
            height: '48px',
            border: '3px solid #222',
            borderTop: '3px solid #8B0000',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 16px',
          }} />
          <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

// Auth initializer component
function AuthInitializer({ children }: { children: React.ReactNode }) {
  const dispatch = useAppDispatch();

  useEffect(() => {
    // Check for existing session
    dispatch(getCurrentUser());

    // Subscribe to auth changes
    const unsubscribe = authService.onAuthStateChange((user) => {
      dispatch(setUser(user));
    });

    return () => {
      unsubscribe();
    };
  }, [dispatch]);

  return <>{children}</>;
}

// App Routes
function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={
        <PublicRoute>
          <LoginScreen />
        </PublicRoute>
      } />
      <Route path="/register" element={
        <PublicRoute>
          <RegisterScreen />
        </PublicRoute>
      } />
      <Route path="/forgot-password" element={
        <PublicRoute>
          <ForgotPasswordScreen />
        </PublicRoute>
      } />
      
      {/* Protected Routes */}
      <Route path="/" element={
        <ProtectedRoute>
          <MainLayout />
        </ProtectedRoute>
      }>
        <Route index element={<DashboardScreen />} />
        <Route path="transactions" element={<TransactionsScreen />} />
        <Route path="insights" element={<InsightsScreen />} />
        <Route path="budgets" element={<BudgetScreen />} />

        <Route path="add" element={<AddTransactionScreen />} />
        <Route path="chat" element={<AIChatScreen />} />
      </Route>
    </Routes>
  );
}

// Main App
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
