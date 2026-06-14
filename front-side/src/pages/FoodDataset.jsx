import React, { useState, useEffect } from 'react';
import axios from 'axios';
import AdminLayout from '../components/AdminLayout';
import './FoodDataset.css';

const API_BASE_URL = 'http://localhost:5000/api/dataset';

const FoodDataset = () => {
  // Upload States
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState(''); // 'success' or 'error'

  // PRISA Management States
  const [showManagePRISA, setShowManagePRISA] = useState(false);
  const [foods, setFoods] = useState([]);
  const [loadingFoods, setLoadingFoods] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [editingFood, setEditingFood] = useState(null);
  const [editingScore, setEditingScore] = useState('');
  const [savingScore, setSavingScore] = useState(false);

  // Statistics States
  const [stats, setStats] = useState(null);
  const [loadingStats, setLoadingStats] = useState(false);

  // Get authentication token
  const getToken = () => localStorage.getItem('token');

  // Show message with auto-hide
  const showMessage = (text, type) => {
    setMessage(text);
    setMessageType(type);
    setTimeout(() => setMessage(''), 5000);
  };

  // Fetch statistics
  const fetchStats = async () => {
    try {
      setLoadingStats(true);
      const response = await axios.get(`${API_BASE_URL}/stats`);
      if (response.data.success) {
        setStats(response.data.stats);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoadingStats(false);
    }
  };

  // Fetch foods for PRISA management
  const fetchFoods = async (page = 1) => {
    try {
      setLoadingFoods(true);
      const token = getToken();
      const response = await axios.get(`${API_BASE_URL}/foods`, {
        headers: { Authorization: `Bearer ${token}` },
        params: { page, limit: 20 }
      });

      if (response.data.success) {
        setFoods(response.data.foods);
        setTotalPages(response.data.pagination.pages);
        setCurrentPage(page);
      }
    } catch (error) {
      console.error('Error fetching foods:', error);
      showMessage('Error loading foods from database', 'error');
    } finally {
      setLoadingFoods(false);
    }
  };

  // Handle file upload
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.name.endsWith('.csv')) {
      showMessage('Please upload a CSV file', 'error');
      return;
    }

    if (file.size > 50 * 1024 * 1024) {
      showMessage('File size exceeds 50MB limit', 'error');
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const token = getToken();
      if (!token) {
        showMessage('You are not authenticated. Please login again.', 'error');
        setUploading(false);
        return;
      }

      const response = await axios.post(`${API_BASE_URL}/upload`, formData, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.data.success) {
        showMessage(
          `Successfully imported ${response.data.imported} foods (${response.data.upserted} updated, ${response.data.inserted} new)`,
          'success'
        );
        // Refresh stats after upload
        fetchStats();
        // Reset file input
        e.target.value = '';
      }
    } catch (error) {
      const errorMsg = error.response?.data?.msg || 'Error uploading file';
      showMessage(errorMsg, 'error');
      console.error('Upload error:', error);
    } finally {
      setUploading(false);
    }
  };

  // Start editing food
  const handleEditFood = (food) => {
    setEditingFood(food._id);
    setEditingScore(food.allergen_score.toString());
  };

  // Cancel editing
  const handleCancel = () => {
    setEditingFood(null);
    setEditingScore('');
  };

  // Save allergen score
  const handleSaveScore = async (foodId) => {
    try {
      const score = parseFloat(editingScore);
      if (isNaN(score) || score < 0 || score > 100) {
        showMessage('Score must be between 0 and 100', 'error');
        return;
      }

      setSavingScore(true);
      const token = getToken();
      const response = await axios.patch(
        `${API_BASE_URL}/foods/${foodId}/score`,
        { allergen_score: score },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        showMessage('Allergen score updated successfully', 'success');
        // Update the local food item
        setFoods(foods.map(f => f._id === foodId ? response.data.food : f));
        setEditingFood(null);
        setEditingScore('');
      }
    } catch (error) {
      const errorMsg = error.response?.data?.msg || 'Error updating score';
      showMessage(errorMsg, 'error');
      console.error('Save error:', error);
    } finally {
      setSavingScore(false);
    }
  };

  // Load stats on component mount
  useEffect(() => {
    fetchStats();
  }, []);

  // Load foods when showing PRISA management
  useEffect(() => {
    if (showManagePRISA && foods.length === 0) {
      fetchFoods(1);
    }
  }, [showManagePRISA]);

  return (
    <AdminLayout>
      <div className="food-dataset-container">
        <div className="header-section">
          <h2>Food Dataset Management</h2>
          <p className="subtitle">Upload and manage food classification data</p>
        </div>

        {message && (
          <div className={`message-box ${messageType === 'success' ? 'success' : 'error'}`}>
            {message}
          </div>
        )}

        <div className="content-grid">
          {/* Upload Section */}
          <div className="card">
            <h3>📤 Upload CSV Dataset</h3>
            <p>Upload a CSV file containing food data with PRISA scores and ingredients.</p>

            <div className="upload-area">
              <input
                type="file"
                accept=".csv"
                onChange={handleFileUpload}
                disabled={uploading}
                id="file-upload"
              />
              <label htmlFor="file-upload" className={`upload-label ${uploading ? 'uploading' : ''}`}>
                {uploading ? (
                  <>
                    <span className="loader"></span>
                    Uploading...
                  </>
                ) : (
                  '📁 Click to browse or drag file'
                )}
              </label>
            </div>

            <div className="file-requirements">
              <h4>Required CSV Columns:</h4>
              <ul>
                <li>name - Food name (required)</li>
                <li>image_url - Food image URL</li>
                <li>description - Food description</li>
                <li>cuisine - Cuisine type</li>
                <li>course - Course type</li>
                <li>diet - Diet type</li>
                <li>prep_time - Preparation time</li>
                <li>ingredients - Ingredients list</li>
                <li>instructions - Cooking instructions</li>
                <li>allergen_score - PRISA score (0-100)</li>
                <li>matched_allergens - Comma-separated allergens</li>
                <li>safe_alternatives - Comma-separated alternatives</li>
              </ul>
              <p className="note">Max file size: 50MB</p>
            </div>
          </div>

          {/* Data Statistics Section */}
          <div className="card">
            <h3>📈 Dataset Statistics</h3>
            <p>Overview of current food dataset and allergen mappings.</p>

            {loadingStats ? (
              <div className="stats-list">
                <p>Loading statistics...</p>
              </div>
            ) : stats ? (
              <div className="stats-list">
                <div className="stat-item">
                  <span className="stat-label">Total Foods:</span>
                  <span className="stat-value">{stats.totalFoods}</span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">Foods with Allergens:</span>
                  <span className="stat-value">{stats.foodsWithAllergens}</span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">Average Allergen Score:</span>
                  <span className="stat-value">{stats.averageAllergenScore.toFixed(2)}</span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">Last Updated:</span>
                  <span className="stat-value">
                    {stats.lastUpdated
                      ? new Date(stats.lastUpdated).toLocaleDateString()
                      : 'Never'}
                  </span>
                </div>
              </div>
            ) : null}

            <button
              className="btn-manage"
              onClick={() => setShowManagePRISA(!showManagePRISA)}
            >
              {showManagePRISA ? '← Hide' : 'Manage PRISA Scores →'}
            </button>
          </div>
        </div>

        {/* Manage PRISA Scores Section */}
        {showManagePRISA && (
          <div className="manage-prisa-section">
            <div className="prisa-header">
              <h3>📊 Manage PRISA Allergen Scores</h3>
              <p>Update allergen scores for individual food items</p>
            </div>

            {loadingFoods ? (
              <div className="loading">Loading foods...</div>
            ) : foods.length === 0 ? (
              <div className="no-foods">No foods in database. Upload a CSV dataset first.</div>
            ) : (
              <>
                <div className="foods-table-wrapper">
                  <table className="foods-table">
                    <thead>
                      <tr>
                        <th>Food Name</th>
                        <th>Current Score</th>
                        <th>Matched Allergens</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {foods.map(food => (
                        <tr key={food._id} className={editingFood === food._id ? 'editing' : ''}>
                          <td className="food-name">{food.name}</td>
                          <td className="food-score">
                            {editingFood === food._id ? (
                              <input
                                type="number"
                                min="0"
                                max="100"
                                value={editingScore}
                                onChange={e => setEditingScore(e.target.value)}
                                className="score-input"
                              />
                            ) : (
                              `${food.allergen_score}/100`
                            )}
                          </td>
                          <td className="food-allergens">
                            {food.matched_allergens && food.matched_allergens.length > 0 ? (
                              <div className="allergen-badges">
                                {food.matched_allergens.map((allergen, idx) => (
                                  <span key={idx} className="badge">
                                    {allergen}
                                  </span>
                                ))}
                              </div>
                            ) : (
                              <span className="no-allergens">—</span>
                            )}
                          </td>
                          <td className="food-actions">
                            {editingFood === food._id ? (
                              <>
                                <button
                                  className="btn-save"
                                  onClick={() => handleSaveScore(food._id)}
                                  disabled={savingScore}
                                >
                                  {savingScore ? 'Saving...' : 'Save'}
                                </button>
                                <button
                                  className="btn-cancel"
                                  onClick={handleCancel}
                                  disabled={savingScore}
                                >
                                  Cancel
                                </button>
                              </>
                            ) : (
                              <button
                                className="btn-edit"
                                onClick={() => handleEditFood(food)}
                              >
                                Edit
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                <div className="pagination">
                  <button
                    onClick={() => fetchFoods(currentPage - 1)}
                    disabled={currentPage === 1 || loadingFoods}
                    className="btn-page"
                  >
                    ← Previous
                  </button>
                  <span className="page-info">
                    Page {currentPage} of {totalPages}
                  </span>
                  <button
                    onClick={() => fetchFoods(currentPage + 1)}
                    disabled={currentPage === totalPages || loadingFoods}
                    className="btn-page"
                  >
                    Next →
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        <div className="info-box">
          <h4>ℹ️ Important Notes</h4>
          <ul>
            <li>Always create a backup before uploading new data</li>
            <li>Ensure CSV format matches the required template columns</li>
            <li>PRISA scores must be between 0-100</li>
            <li>Large datasets may take time to process</li>
          </ul>
        </div>
      </div>
    </AdminLayout>
  );
};

export default FoodDataset;
