import React from 'react';
import { Link } from 'react-router-dom';

const Navbar = ({ user, onLogout }) => {
  return (
    <nav className="bg-blue-600 text-white shadow-lg">
      <div className="container mx-auto px-4 py-4">
        <div className="flex justify-between items-center">
          <Link to="/" className="text-2xl font-bold">
            📚 EduMaster
          </Link>
          
          <div className="flex items-center space-x-4">
            {user ? (
              <>
                <span className="text-sm">Welcome, {user.name}</span>
                {user.role === 'admin' ? (
                  <>
                    <Link to="/admin" className="hover:text-blue-200">Dashboard</Link>
                    <Link to="/admin/create-test" className="hover:text-blue-200">Create Test</Link>
                  </>
                ) : (
                  <>
                    <Link to="/dashboard" className="hover:text-blue-200">Dashboard</Link>
                    <Link to="/resources" className="hover:text-blue-200">Resources</Link>
                  </>
                )}
                <button onClick={onLogout} className="bg-red-500 px-4 py-2 rounded hover:bg-red-600">
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="hover:text-blue-200">Login</Link>
                <Link to="/register" className="bg-green-500 px-4 py-2 rounded hover:bg-green-600">
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;