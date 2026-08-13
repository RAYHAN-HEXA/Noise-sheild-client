import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import PrivateRoute from './components/PrivateRoute';

// Pages
import Home from './pages/Home';
import AllReports from './pages/AllReports';
import ReportDetails from './pages/ReportDetails';
import AddReport from './pages/AddReport';
import MyReports from './pages/MyReports';
import MyNoiseLog from './pages/MyNoiseLog';
import NoiseMap from './pages/NoiseMap';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import NotFound from './pages/NotFound';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900">
          <Navbar />
          <main className="flex-grow">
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

              {/* 404 */}
              <Route path="/404" element={<NotFound />} />
              <Route path="*" element={<Navigate to="/404" replace />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
