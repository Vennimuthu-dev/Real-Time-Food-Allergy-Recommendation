import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import './AdminLayout.css';

const AdminLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/admin/login');
  };

  const isActive = (path) => location.pathname === path ? 'active' : '';

  return (
    <div className="admin-container">
      {/* Sidebar */}
      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
        <div className="sidebar-header">
          <h2>Admin Panel</h2>
          <button 
            className="toggle-btn" 
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            ☰
          </button>
        </div>

        <nav className="sidebar-nav">
          <Link 
            to="/admin/dashboard" 
            className={`nav-link ${isActive('/admin/dashboard')}`}
          >
            <span className="icon">📊</span>
            <span className="text">Dashboard</span>
          </Link>

          <Link 
            to="/admin/users" 
            className={`nav-link ${isActive('/admin/users')}`}
          >
            <span className="icon">👥</span>
            <span className="text">Manage Users</span>
          </Link>

          <Link 
            to="/admin/foods" 
            className={`nav-link ${isActive('/admin/foods')}`}
          >
            <span className="icon">🍎</span>
            <span className="text">Food Dataset</span>
          </Link>

          <Link 
            to="/admin/logs" 
            className={`nav-link ${isActive('/admin/logs')}`}
          >
            <span className="icon">📋</span>
            <span className="text">Analysis Logs</span>
          </Link>
        </nav>

        <div className="sidebar-footer">
          <button onClick={handleLogout} className="logout-btn">
            🚪 Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="admin-main">
        <header className="admin-header">
          <h1>Admin Dashboard</h1>
          <div className="header-actions">
            <span className="user-info">
              {JSON.parse(localStorage.getItem('user'))?.name || 'Admin'}
            </span>
          </div>
        </header>

        <div className="admin-content">
          {children}
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
