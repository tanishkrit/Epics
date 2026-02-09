import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import PrivateRoute from './components/PrivateRoute';
import Login from './pages/Login';
import StudentRegister from './pages/RegisterStudent';
import AuthorityRegister from './pages/RegisterAuthority';
import StudentDashboard from './pages/StudentDashboard';
import AuthorityDashboard from './pages/AuthorityDashboard';
import LandingPage from './pages/LandingPage';

/* Hide the shared Navbar on full-screen auth pages */
const HIDE_NAVBAR_ROUTES = ['/login', '/register/student', '/register/authority'];

const AppShell = () => {
  const { pathname } = useLocation();
  const showNavbar = !HIDE_NAVBAR_ROUTES.includes(pathname);

  return (
    <>
      {showNavbar && <Navbar />}
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register/student" element={<StudentRegister />} />
        <Route path="/register/authority" element={<AuthorityRegister />} />

        <Route path="/student-dashboard" element={
          <PrivateRoute role="is_student">
            <StudentDashboard />
          </PrivateRoute>
        } />

        <Route path="/authority-dashboard" element={
          <PrivateRoute role="is_authority">
            <AuthorityDashboard />
          </PrivateRoute>
        } />

        <Route path="/" element={<LandingPage />} />
      </Routes>
    </>
  );
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppShell />
      </AuthProvider>
    </Router>
  );
}

export default App;
