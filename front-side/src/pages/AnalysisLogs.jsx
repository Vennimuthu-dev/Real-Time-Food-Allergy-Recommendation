import React, { useState, useEffect } from 'react';
import AdminLayout from '../components/AdminLayout';
import './AnalysisLogs.css';

const AnalysisLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    fetchLogs();
  }, [page]);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const url = new URL('http://localhost:5000/api/admin/logs');
      url.searchParams.append('page', page);
      url.searchParams.append('limit', 20);

      const response = await fetch(url.toString(), {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await response.json();
      if (data.success) {
        setLogs(data.activities);
      } else {
        setError(data.msg || 'Failed to fetch logs');
      }
    } catch (err) {
      setError('Server error');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminLayout>
      <div className="analysis-logs-container">
        <div className="header-section">
          <h2>Analysis & Activity Logs</h2>
          <p className="subtitle">View system activity and user interactions</p>
        </div>

        {error && <div className="error-box">{error}</div>}

        {loading ? (
          <div className="loading">Loading logs...</div>
        ) : logs.length > 0 ? (
          <>
            <div className="logs-table-section">
              <table className="logs-table">
                <thead>
                  <tr>
                    <th>User Name</th>
                    <th>Email</th>
                    <th>Activity Type</th>
                    <th>Last Active</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log, index) => (
                    <tr key={index}>
                      <td>{log.name}</td>
                      <td>{log.email}</td>
                      <td>
                        <span className="activity-badge">User Activity</span>
                      </td>
                      <td>{new Date(log.updatedAt).toLocaleString()}</td>
                      <td>
                        <span className="status-badge active">Active</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="log-info">
              <p>Showing recent system activities. For detailed analysis logs, please check the database directly or integrate with your logging service.</p>
            </div>
          </>
        ) : (
          <div className="no-logs">No activity logs found</div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AnalysisLogs;
