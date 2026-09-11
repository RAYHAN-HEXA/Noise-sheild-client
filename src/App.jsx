import { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import PrivateRoute from './components/PrivateRoute';
import LoadingSpinner from './components/LoadingSpinner';

// Code splitting - lazy load pages
const Home = lazy(() => import('./pages/Home'));
const AllReports = lazy(() => import('./pages/AllReports'));
const ReportDetails = lazy(() => import('./pages/ReportDetails'));
const AddReport = lazy(() => import('./pages/AddReport'));
const MyReports = lazy(() => import('./pages/MyReports'));
const MyNoiseLog = lazy(() => import('./pages/MyNoiseLog'));
const NoiseMap = lazy(() => import('./pages/NoiseMap'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const Profile = lazy(() => import('./pages/Profile'));
const AdminSetup = lazy(() => import('./pages/AdminSetup'));
const NotFound = lazy(() => import('./pages/NotFound'));

// Loading fallback component
const PageLoader = () => (
  <div className="min-h-[50vh] flex items-center justify-center">
    <LoadingSpinner text="Loading..." />
  </div>
);

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900">
          <Navbar />
          <main className="flex-grow">
            <Suspense fallback={<PageLoader />}>
              <Routes>
                {/* Public routes */}
                <Route path="/" element={<Home />} />
                <Route path="/reports" element={<AllReports />} />
                <Route path="/noise-map" element={<NoiseMap />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                {/* Private routes */}
                <Route
                  path="/add-report"
                  element={
                    <PrivateRoute>
                      <AddReport />
                    </PrivateRoute>
                  }
                />
                <Route
                  path="/reports/:id"
                  element={
                    <PrivateRoute>
                      <ReportDetails />
                    </PrivateRoute>
                  }
                />
                <Route
                  path="/my-reports"
                  element={
                    <PrivateRoute>
                      <MyReports />
                    </PrivateRoute>
                  }
                />
                <Route
                  path="/my-noise-log"
                  element={
                    <PrivateRoute>
                      <MyNoiseLog />
                    </PrivateRoute>
                  }
                />
                <Route
                  path="/profile"
                  element={
                    <PrivateRoute>
                      <Profile />
                    </PrivateRoute>
                  }
                />
                <Route path="/admin-setup" element={<AdminSetup />} />

                {/* 404 */}
                <Route path="/404" element={<NotFound />} />
                <Route path="*" element={<Navigate to="/404" replace />} />
              </Routes>
            </Suspense>
          </main>
          <Footer />
        </div>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
