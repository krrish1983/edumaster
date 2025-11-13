import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/AdminDashboard';
import StudentDashboard from './pages/StudentDashboard';
import CreateTest from './pages/CreateTest';
import TakeTest from './pages/TakeTest';
import TestResults from './pages/TestResults';
import Resources from './pages/Resources';
import PrivateRoute from './components/PrivateRoute';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (token && userData) {
      setUser(JSON.parse(userData));
    }
    setLoading(false);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  if (loading) {
    return <div className="flex items-center justify-center h-screen">Loading...</div>;
  }

  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Navbar user={user} onLogout={handleLogout} />
        <Routes>
          <Route path="/login" element={user ? <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} /> : <Login setUser={setUser} />} />
          <Route path="/register" element={user ? <Navigate to="/dashboard" /> : <Register setUser={setUser} />} />
          
          {/* Admin Routes */}
          <Route path="/admin" element={<PrivateRoute user={user} role="admin"><AdminDashboard /></PrivateRoute>} />
          <Route path="/admin/create-test" element={<PrivateRoute user={user} role="admin"><CreateTest /></PrivateRoute>} />
          
          {/* Student Routes */}
          <Route path="/dashboard" element={<PrivateRoute user={user} role="student"><StudentDashboard /></PrivateRoute>} />
          <Route path="/resources" element={<PrivateRoute user={user} role="student"><Resources /></PrivateRoute>} />
          <Route path="/test/:testId" element={<PrivateRoute user={user} role="student"><TakeTest /></PrivateRoute>} />
          <Route path="/results/:attemptId" element={<PrivateRoute user={user} role="student"><TestResults /></PrivateRoute>} />
          
          <Route path="/" element={<Navigate to={user ? (user.role === 'admin' ? '/admin' : '/dashboard') : '/login'} />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;