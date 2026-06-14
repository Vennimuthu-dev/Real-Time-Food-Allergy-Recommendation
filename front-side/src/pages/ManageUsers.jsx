import React, { useState, useEffect } from 'react';
import AdminLayout from '../components/AdminLayout';
import './ManageUsers.css';

const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, [page, search]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const url = new URL('http://localhost:5000/api/admin/users');
      url.searchParams.append('page', page);
      url.searchParams.append('search', search);

      const response = await fetch(url.toString(), {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await response.json();
      if (data.success) {
        setUsers(data.users);
        setPagination(data.pagination);
      } else {
        setError(data.msg || 'Failed to fetch users');
      }
    } catch (err) {
      setError('Server error');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleViewProfile = async (userId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/admin/users/${userId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await response.json();
      if (data.success) {
        setSelectedUser(data.user);
        setShowModal(true);
      }
    } catch (err) {
      setError('Failed to fetch user profile');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/admin/users/${userId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await response.json();
      if (data.success) {
        setUsers(users.filter(u => u._id !== userId));
        setError('');
        alert('User deleted successfully');
      } else {
        setError(data.msg || 'Failed to delete user');
      }
    } catch (err) {
      setError('Server error');
    }
  };

  const handleToggleStatus = async (userId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/admin/users/${userId}/status`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await response.json();
      if (data.success) {
        setUsers(users.map(u => u._id === userId ? data.user : u));
        setError('');
      } else {
        setError(data.msg || 'Failed to update user status');
      }
    } catch (err) {
      setError('Server error');
    }
  };

  return (
    <AdminLayout>
      <div className="manage-users-container">
        <div className="header-section">
          <h2>Manage Users</h2>
          <p className="subtitle">Total Users: {pagination?.total || 0}</p>
        </div>

        {error && <div className="error-box">{error}</div>}

        {/* Search Bar */}
        <div className="search-section">
          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="search-input"
          />
        </div>

        {loading ? (
          <div className="loading">Loading users...</div>
        ) : users.length > 0 ? (
          <>
            {/* Users Table */}
            <div className="users-table-section">
              <table className="users-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Joined</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user._id}>
                      <td className="name-cell">{user.name}</td>
                      <td>{user.email}</td>
                      <td>
                        <span className={`role-badge ${user.role}`}>
                          {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                        </span>
                      </td>
                      <td>
                        <span className={`status-badge ${user.isActive ? 'active' : 'inactive'}`}>
                          {user.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                      <td className="actions-cell">
                        <button
                          className="btn-small btn-view"
                          onClick={() => handleViewProfile(user._id)}
                          title="View Profile"
                        >
                          👁️
                        </button>
                        <button
                          className="btn-small btn-toggle"
                          onClick={() => handleToggleStatus(user._id)}
                          title={user.isActive ? 'Deactivate' : 'Activate'}
                        >
                          {user.isActive ? '⏸️' : '▶️'}
                        </button>
                        <button
                          className="btn-small btn-delete"
                          onClick={() => handleDeleteUser(user._id)}
                          title="Delete User"
                        >
                          🗑️
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {pagination && pagination.pages > 1 && (
              <div className="pagination">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="btn-pagination"
                >
                  ← Previous
                </button>
                <span className="page-info">
                  Page {pagination.current} of {pagination.pages}
                </span>
                <button
                  onClick={() => setPage(p => Math.min(pagination.pages, p + 1))}
                  disabled={page === pagination.pages}
                  className="btn-pagination"
                >
                  Next →
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="no-users">No users found</div>
        )}

        {/* User Profile Modal */}
        {showModal && selectedUser && (
          <div className="modal-overlay" onClick={() => setShowModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
              
              <h3>User Profile</h3>
              
              <div className="profile-info">
                <div className="info-row">
                  <span className="label">Name:</span>
                  <span className="value">{selectedUser.name}</span>
                </div>
                <div className="info-row">
                  <span className="label">Email:</span>
                  <span className="value">{selectedUser.email}</span>
                </div>
                <div className="info-row">
                  <span className="label">Role:</span>
                  <span className="value">{selectedUser.role}</span>
                </div>
                <div className="info-row">
                  <span className="label">Status:</span>
                  <span className={`value ${selectedUser.isActive ? 'text-success' : 'text-danger'}`}>
                    {selectedUser.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div className="info-row">
                  <span className="label">Joined:</span>
                  <span className="value">{new Date(selectedUser.createdAt).toLocaleString()}</span>
                </div>
                <div className="info-row">
                  <span className="label">Last Updated:</span>
                  <span className="value">{new Date(selectedUser.updatedAt).toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default ManageUsers;
