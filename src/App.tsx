import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from '@/context';
import { MainLayout } from '@/components/layout';
import { Welcome, Training, Dictionary, Profile, Exercise } from '@/pages';
import { hasStoredUserSync } from '@/services/auth';

// Auth guard component
function RequireAuth({ children }: { children: React.ReactNode }) {
  if (!hasStoredUserSync()) {
    return <Navigate to="/welcome" replace />;
  }
  return <>{children}</>;
}

// Redirect if already authenticated
function RedirectIfAuth({ children }: { children: React.ReactNode }) {
  if (hasStoredUserSync()) {
    return <Navigate to="/training" replace />;
  }
  return <>{children}</>;
}

function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          {/* Welcome Screen (only for new users) */}
          <Route 
            path="/welcome" 
            element={
              <RedirectIfAuth>
                <Welcome />
              </RedirectIfAuth>
            } 
          />

          {/* Main Layout Routes (require auth) */}
          <Route 
            element={
              <RequireAuth>
                <MainLayout />
              </RequireAuth>
            }
          >
            <Route path="/training" element={<Training />} />
            <Route path="/dictionary" element={<Dictionary />} />
            <Route path="/profile" element={<Profile />} />
          </Route>

          {/* Full Screen Routes (require auth) */}
          <Route 
            path="/exercise/:id" 
            element={
              <RequireAuth>
                <Exercise />
              </RequireAuth>
            } 
          />

          {/* Default Redirect */}
          <Route 
            path="/" 
            element={
              hasStoredUserSync() 
                ? <Navigate to="/training" replace /> 
                : <Navigate to="/welcome" replace />
            } 
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
