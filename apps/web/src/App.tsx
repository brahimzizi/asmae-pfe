import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './contexts/AuthContext';
import AppLayout from './components/layout/AppLayout';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import UsersPage from './pages/UsersPage';
import PlaceholderPage from './pages/PlaceholderPage';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
        <Routes>
          {/* Route publique */}
          <Route path="/login" element={<LoginPage />} />

          {/* Routes protégées (AppLayout redirige vers /login si non connecté) */}
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/documents" element={<PlaceholderPage title="Gestion Documentaire (GED)" />} />
            <Route path="/tasks"     element={<PlaceholderPage title="Gestion des Tâches et Projets" />} />
            <Route path="/hr"        element={<PlaceholderPage title="Ressources Humaines" />} />
            <Route path="/reports"   element={<PlaceholderPage title="Rapports et Statistiques" />} />
            <Route path="/users"     element={<UsersPage />} />
          </Route>

          {/* Racine → dashboard */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
