import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Login } from './pages/Login';
import { UserDashboard } from './pages/UserDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { UserManagement } from './pages/UserManagement';
import { PassQuiz } from './pages/pass-quiz';
import { EditQuiz } from './pages/edit-quiz';
import { AddQuiz } from './pages/add-quiz';
import { QuizResults } from './pages/QuizResults';
import './App.css';

// Protected Route для authenticated пользователей
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="app-container">
        <div className="loading">
          <div className="loading-spinner"></div>
          <h3>Loading...</h3>
        </div>
      </div>
    );
  }

  return isAuthenticated ? <>{children}</> : <Navigate to="/login" />;
};

// Protected Route только для admin
const AdminRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, isAdmin, loading } = useAuth();

  if (loading) {
    return (
      <div className="app-container">
        <div className="loading">
          <div className="loading-spinner"></div>
          <h3>Loading...</h3>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  if (!isAdmin) {
    return <Navigate to="/" />;
  }

  return <>{children}</>;
};

// Public Route (только для неавторизованных)
const PublicRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="app-container">
        <div className="loading">
          <div className="loading-spinner"></div>
          <h3>Loading...</h3>
        </div>
      </div>
    );
  }

  return !isAuthenticated ? <>{children}</> : <Navigate to="/" />;
};

// Главная страница с редиректом по роли
const Home = () => {
  const { isAdmin } = useAuth();
  return isAdmin ? <AdminDashboard /> : <UserDashboard />;
};

function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={
        <PublicRoute>
          <Login />
        </PublicRoute>
      } />

      {/* Protected Routes */}
      <Route path="/" element={
        <ProtectedRoute>
          <Home />
        </ProtectedRoute>
      } />

      <Route path="/quiz/:id" element={
        <ProtectedRoute>
          <PassQuiz />
        </ProtectedRoute>
      } />

      {/* Admin Only Routes */}
      <Route path="/quiz/add" element={
        <AdminRoute>
          <AddQuiz />
        </AdminRoute>
      } />

      <Route path="/quiz/edit/:id" element={
        <AdminRoute>
          <EditQuiz />
        </AdminRoute>
      } />

      <Route path="/quiz/:id/results" element={
        <AdminRoute>
          <QuizResults />
        </AdminRoute>
      } />

      {/* Admin Dashboard Route */}
      <Route path="/admin" element={
        <AdminRoute>
          <AdminDashboard />
        </AdminRoute>
      } />

      {/* User Management Route */}
      <Route path="/admin/users" element={
        <AdminRoute>
          <UserManagement />
        </AdminRoute>
      } />

      {/* 404 */}
      <Route path="*" element={
        <div className="app-container">
          <div className="empty-state">
            <div className="empty-state-icon">404</div>
            <h3>Page not found</h3>
            <p>The page you're looking for doesn't exist.</p>
            <a href="/" className="btn btn-primary">Go Home</a>
          </div>
        </div>
      } />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
