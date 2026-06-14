import React, { useState, useEffect } from 'react';
import AdminLayout from '../components/AdminLayout';
import './ManageAllergens.css';

const ManageAllergens = () => {
  const [allergens, setAllergens] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    severity: 'moderate',
    category: 'common'
  });

  useEffect(() => {
    fetchAllergens();
  }, []);

  const fetchAllergens = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/admin/allergens', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await response.json();
      if (data.success) {
        setAllergens(data.allergies);
      } else {
        setError(data.msg || 'Failed to fetch allergens');
      }
    } catch (err) {
      setError('Server error');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleAddAllergen = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setError('Allergen name is required');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/admin/allergens', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();
      if (data.success) {
        setAllergens([...allergens, data.allergen]);
        setFormData({ name: '', description: '', severity: 'moderate', category: 'common' });
        setShowAddForm(false);
        setError('');
      } else {
        setError(data.msg || 'Failed to add allergen');
      }
    } catch (err) {
      setError('Server error');
    }
  };

  const handleUpdateAllergen = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setError('Allergen name is required');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/admin/allergens/${editingId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();
      if (data.success) {
        setAllergens(allergens.map(a => a._id === editingId ? data.allergen : a));
        setFormData({ name: '', description: '', severity: 'moderate', category: 'common' });
        setEditingId(null);
        setError('');
      } else {
        setError(data.msg || 'Failed to update allergen');
      }
    } catch (err) {
      setError('Server error');
    }
  };

  const handleEditAllergen = (allergen) => {
    setFormData(allergen);
    setEditingId(allergen._id);
    setShowAddForm(true);
  };

  const handleDeleteAllergen = async (id) => {
    if (!window.confirm('Are you sure you want to delete this allergen?')) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/admin/allergens/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await response.json();
      if (data.success) {
        setAllergens(allergens.filter(a => a._id !== id));
        setError('');
      } else {
        setError(data.msg || 'Failed to delete allergen');
      }
    } catch (err) {
      setError('Server error');
    }
  };

  const handleCancel = () => {
    setShowAddForm(false);
    setEditingId(null);
    setFormData({ name: '', description: '', severity: 'moderate', category: 'common' });
  };

  return (
    <AdminLayout>
      <div className="manage-allergens-container">
        <div className="header-section">
          <h2>Manage Allergens</h2>
          <p className="subtitle">Total Allergens: {allergens.length}</p>
        </div>

        {error && <div className="error-box">{error}</div>}

        {/* Add Button */}
        {!showAddForm && (
          <button className="btn-add" onClick={() => setShowAddForm(true)}>
            + Add New Allergen
          </button>
        )}

        {/* Add/Edit Form */}
        {showAddForm && (
          <div className="form-section">
            <h3>{editingId ? 'Edit Allergen' : 'Add New Allergen'}</h3>
            <form onSubmit={editingId ? handleUpdateAllergen : handleAddAllergen} className="allergen-form">
              <div className="form-group">
                <label htmlFor="name">Allergen Name *</label>
                <input
                  id="name"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="e.g., Peanuts, Shellfish"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="description">Description</label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Provide details about this allergen..."
                  rows="3"
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="severity">Severity</label>
                  <select
                    id="severity"
                    name="severity"
                    value={formData.severity}
                    onChange={handleInputChange}
                  >
                    <option value="mild">Mild</option>
                    <option value="moderate">Moderate</option>
                    <option value="severe">Severe</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="category">Category</label>
                  <select
                    id="category"
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                  >
                    <option value="common">Common</option>
                    <option value="uncommon">Uncommon</option>
                    <option value="rare">Rare</option>
                  </select>
                </div>
              </div>

              <div className="form-actions">
                <button type="submit" className="btn-save">
                  {editingId ? 'Update Allergen' : 'Add Allergen'}
                </button>
                <button type="button" className="btn-cancel" onClick={handleCancel}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Allergens List */}
        {loading ? (
          <div className="loading">Loading allergens...</div>
        ) : allergens.length > 0 ? (
          <div className="allergens-grid">
            {allergens.map((allergen) => (
              <div key={allergen._id} className="allergen-card">
                <h4>{allergen.name}</h4>
                {allergen.description && <p className="description">{allergen.description}</p>}
                
                <div className="badges">
                  <span className={`badge severity-${allergen.severity}`}>
                    {allergen.severity}
                  </span>
                  <span className={`badge category-${allergen.category}`}>
                    {allergen.category}
                  </span>
                </div>

                <div className="card-actions">
                  <button
                    className="btn-edit"
                    onClick={() => handleEditAllergen(allergen)}
                  >
                    ✏️ Edit
                  </button>
                  <button
                    className="btn-delete"
                    onClick={() => handleDeleteAllergen(allergen._id)}
                  >
                    🗑️ Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="no-allergens">
            No allergens found. {!showAddForm && <a href="#" onClick={() => setShowAddForm(true)}>Add one now</a>}
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default ManageAllergens;
