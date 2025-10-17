import React, { useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './hooks/useTheme';
import { AuthProvider } from './hooks/useAuth';
import { SearchProvider } from './contexts/SearchContext';
import { SidebarProvider } from './contexts/SidebarContext';
import MainLayout from './components/layout/MainLayout';
import LoginPage from './pages/LoginPage';
import AdminPage from './pages/AdminPage';
import DashboardPage from './pages/DashboardPage';
import TableViewPage from './pages/TableViewPage';
import CalendarViewPage from './pages/CalendarViewPage';
import { seedInitialAdminUser } from './services/firebase';

function App() {
  useEffect(() => {
    // On app startup, check if we need to seed the initial admin user.
    seedInitialAdminUser();
  }, []);

  return (
    <ThemeProvider>
      <AuthProvider>
        <SidebarProvider>
          <SearchProvider>
            <HashRouter>
              <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/" element={<MainLayout />}>
                  <Route index element={<Navigate to="/dashboard" replace />} />
                  <Route path="dashboard">
                    <Route index element={<DashboardPage />} />
                    <Route path="table" element={<TableViewPage />} />
                    <Route path="calendar" element={<CalendarViewPage />} />
                  </Route>
                  <Route path="admin" element={<AdminPage />} />
                </Route>
                <Route path="*" element={<Navigate to="/" />} />
              </Routes>
            </HashRouter>
          </SearchProvider>
        </SidebarProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;