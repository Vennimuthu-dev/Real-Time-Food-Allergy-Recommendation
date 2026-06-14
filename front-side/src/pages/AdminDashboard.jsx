import React from 'react';
import AdminLayout from '../components/AdminLayout';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const adminName = JSON.parse(localStorage.getItem('user'))?.name || 'Administrator';

  return (
    <AdminLayout>
      <div className="dashboard-container">
        <div className="dashboard-header">
          <h2>Admin Dashboard</h2>
          <p className="welcome-message">Welcome back, {adminName}! 👋</p>
        </div>

        {/* Quick Actions */}
        <div className="quick-actions">
          <h3>Main Controls</h3>
          <div className="actions-grid">
            <a href="/admin/users" className="action-card manage-users">
              <h4>👥 Manage Users</h4>
              <p>View, edit, or delete user accounts</p>
            </a>
            <a href="/admin/foods" className="action-card manage-foods">
              <h4>🍎 Food Dataset</h4>
              <p>Upload and manage food classifications</p>
            </a>
            <a href="/admin/logs" className="action-card view-logs">
              <h4>📋 View Logs</h4>
              <p>Check system analysis and prediction logs</p>
            </a>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
