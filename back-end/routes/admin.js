const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { verifyToken, isAdmin } = require('../middleware/adminAuth');
const adminController = require('../controllers/adminController');

// ============ ADMIN AUTHENTICATION ============

// Admin login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ 
        success: false, 
        msg: 'Email and password are required' 
      });
    }

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ success: false, msg: 'User not found' });
    }

    // Check if user is admin
    if (user.role !== 'admin') {
      return res.status(403).json({ 
        success: false, 
        msg: 'Admin access required' 
      });
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, msg: 'Invalid credentials' });
    }

    // Generate token
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { 
      expiresIn: '7d' 
    });

    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (err) {
    console.error('Admin login error:', err.message);
    res.status(500).json({ success: false, msg: 'Server error' });
  }
});

// Verify admin token
router.get('/verify', verifyToken, isAdmin, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json({ 
      success: true, 
      user,
      authenticated: true 
    });
  } catch (err) {
    res.status(500).json({ success: false, msg: err.message });
  }
});

// ============ USER MANAGEMENT ============

// Get all users (with pagination and search)
router.get('/users', verifyToken, isAdmin, adminController.getAllUsers);

// Get specific user profile
router.get('/users/:id', verifyToken, isAdmin, adminController.getUserProfile);

// Delete user
router.delete('/users/:id', verifyToken, isAdmin, adminController.deleteUser);

// Toggle user active status
router.patch('/users/:id/status', verifyToken, isAdmin, adminController.toggleUserStatus);

// ============ ALLERGEN MANAGEMENT ============

// Get all allergens
router.get('/allergens', verifyToken, isAdmin, adminController.getAllAllergens);

// Create new allergen
router.post('/allergens', verifyToken, isAdmin, adminController.createAllergen);

// Update allergen
router.put('/allergens/:id', verifyToken, isAdmin, adminController.updateAllergen);

// Delete allergen
router.delete('/allergens/:id', verifyToken, isAdmin, adminController.deleteAllergen);

// ============ SYSTEM MONITORING ============

// Get dashboard statistics
router.get('/stats', verifyToken, isAdmin, adminController.getDashboardStats);

// Get system logs/activities
router.get('/logs', verifyToken, isAdmin, adminController.getSystemLogs);

module.exports = router;
