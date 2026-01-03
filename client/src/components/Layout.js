import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { logout, getUser } from '../services/authService';

const Layout = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const user = getUser();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isPatient = user?.role === 'Patient';
  const isDoctor = user?.role === 'Doctor' || user?.role === 'Admin';

  const navLinks = isPatient
    ? [
        { path: '/dashboard', label: 'Dashboard' },
        { path: '/followups', label: 'Follow-Ups' },
        { path: '/medications', label: 'Medications' },
        { path: '/records', label: 'Medical Records' },
        { path: '/billing', label: 'Billing' },
      ]
    : [
        { path: '/dashboard', label: 'Dashboard' },
        { path: '/patients', label: 'Patients' },
        { path: '/followups', label: 'Follow-Ups' },
        { path: '/medications', label: 'Medications' },
        { path: '/records', label: 'Records' },
        { path: '/billing', label: 'Billing' },
      ];

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex">
              <div className="flex-shrink-0 flex items-center">
                <h1 className="text-2xl font-bold text-primary-600">HealMe</h1>
              </div>
              <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
                {navLinks.map((link) => (
                  <Link
                    key={link.path}
                    to={link.path}
                    className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium ${
                      location.pathname === link.path
                        ? 'border-primary-500 text-gray-900'
                        : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                    }`}
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>
            <div className="flex items-center">
              <span className="text-sm text-gray-700 mr-4">
                {user?.name} ({user?.role})
              </span>
              <button
                onClick={handleLogout}
                className="bg-primary-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-primary-700"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
};

export default Layout;

