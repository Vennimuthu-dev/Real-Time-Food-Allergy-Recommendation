import React, { useState, useEffect } from 'react';
import AdminLayout from '../components/AdminLayout';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const adminName = JSON.parse(localStorage.getItem('user'))?.name || 'Administrator';
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      console.log('📊 Fetching admin stats...');
      
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await fetch('http://localhost:5000/api/admin/stats', {
        method: 'GET',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      console.log('✅ API Response received:', response.status);

      if (!response.ok) {
        throw new Error(`API Error: ${response.status}`);
      }

      const data = await response.json();
      console.log('📊 Stats data:', data);

      if (data.success && data.stats) {
        setStats(data.stats);
        setError('');
      } else {
        setError(data.msg || 'Failed to fetch stats');
      }
    } catch (err) {
      console.error('❌ Error fetching stats:', err.message);
      setError(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminLayout>
      <div className="dashboard-container">
        <div className="dashboard-header">
          <h2>Admin Dashboard</h2>
          <p className="welcome-message">Welcome back, {adminName}! 👋</p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="error-box">
            ⚠️ {error}
            <button onClick={fetchStats} style={{marginLeft: '10px', padding: '5px 10px', cursor: 'pointer'}}>
              Retry
            </button>
          </div>
        )}

        {/* Loading State */}
        {loading && <div className="loading">⏳ Loading dashboard statistics...</div>}

        {/* Stats Grid - Only show when NOT loading */}
        {!loading && stats && (
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon users">👥</div>
              <div className="stat-info">
                <h3>Total Users</h3>
                <p className="stat-value">{stats.totalUsers || 0}</p>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon active">✅</div>
              <div className="stat-info">
                <h3>Active Users</h3>
                <p className="stat-value">{stats.activeUsers || 0}</p>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon admin">👨‍💼</div>
              <div className="stat-info">
                <h3>Admins</h3>
                <p className="stat-value">{stats.totalAdmins || 0}</p>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon allergen">⚠️</div>
              <div className="stat-info">
                <h3>Allergens in DB</h3>
                <p className="stat-value">{stats.totalAllergens || 0}</p>
              </div>
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="quick-actions">
          <h3>Main Controls</h3>
          <div className="actions-grid">
            <a href="/admin/users" className="action-card manage-users">
              <h4>👥 Manage Users</h4>
              <p>View, edit, or delete user accounts</p>
            </a>
            <a href="/admin/allergens" className="action-card manage-allergens">
              <h4>⚠️ Manage Allergens</h4>
              <p>Add, update, or remove allergen data</p>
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
