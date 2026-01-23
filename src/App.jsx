import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import CompanyPage from './pages/CompanyPage';
import QuarterDetail from './pages/QuarterDetail';
import PricingPage from './pages/PricingPage';

// Protected Route Wrapper
const PrivateRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
        <div className="spinner"></div>
      </div>
    );
  }

  return isAuthenticated ? children : <Navigate to="/login" />;
};

// Login Route - redirect if already logged in
const LoginRoute = () => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
        <div className="spinner"></div>
      </div>
    );
  }

  return isAuthenticated ? <Navigate to="/" /> : <LoginPage />;
};

import Layout from './components/Layout';

// ... existing code ...

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginRoute />} />
          <Route path="/" element={
            <PrivateRoute>
              <Layout>
                <Dashboard />
              </Layout>
            </PrivateRoute>
          } />
          <Route path="/company/:id" element={
            <PrivateRoute>
              <Layout>
                <CompanyPage />
              </Layout>
            </PrivateRoute>
          } />
          <Route path="/quarter/:id" element={
            <PrivateRoute>
              <Layout>
                <QuarterDetail />
              </Layout>
            </PrivateRoute>
          } />
          <Route path="/pricing" element={
            <PrivateRoute>
              <Layout>
                <PricingPage />
              </Layout>
            </PrivateRoute>
          } />
          {/* Catch all - redirect to dashboard */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
