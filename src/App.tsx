import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ResourceProvider } from './context/ResourceContext';
import { VenueProvider } from './context/VenueContext';
import { AppLayout } from './components/layout/AppLayout';
import { LandingPage } from './pages/LandingPage';
import { DashboardPage } from './pages/DashboardPage';
import { LibraryPage } from './pages/LibraryPage';
import { ResourceDetailPage } from './pages/ResourceDetailPage';
import { AiAssistantPage } from './pages/AiAssistantPage';
import { StudyPlannerPage } from './pages/StudyPlannerPage';
import { ClubsEventsPage } from './pages/ClubsEventsPage';
import { ProfilePage } from './pages/ProfilePage';
import { SubmitResourcePage } from './pages/SubmitResourcePage';
import { AdminModerationPage } from './pages/AdminModerationPage';
import { VenueBookingPage } from './pages/VenueBookingPage';
import { AdminVenueManagementPage } from './pages/AdminVenueManagementPage';
import { CampusNavigatorPage } from './pages/CampusNavigatorPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ProtectedRoute } from './components/common/ProtectedRoute';

export function App() {
  return (
    <AuthProvider>
      <ResourceProvider>
        <VenueProvider>
          <BrowserRouter>
            <Routes>
              <Route element={<AppLayout />}>
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/library" element={<LibraryPage />} />
                <Route path="/library/:id" element={<ResourceDetailPage />} />
                <Route path="/ai-assistant" element={<AiAssistantPage />} />
                <Route path="/study-planner" element={<StudyPlannerPage />} />
                <Route path="/events" element={<ClubsEventsPage />} />
                <Route path="/venues" element={<VenueBookingPage />} />
                <Route path="/navigator" element={<CampusNavigatorPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/submit" element={<SubmitResourcePage />} />
                <Route 
                  path="/admin" 
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminModerationPage />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/admin/venues" 
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'faculty']}>
                      <AdminVenueManagementPage />
                    </ProtectedRoute>
                  } 
                />
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </VenueProvider>
      </ResourceProvider>
    </AuthProvider>
  );
}

export default App;
