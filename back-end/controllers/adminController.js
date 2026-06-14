const User = require('../models/User');
const Allergy = require('../models/Allergy');

// ============ USER MANAGEMENT ============

// Get all users with pagination
const getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    const skip = (page - 1) * limit;

    let query = {};
    if (search) {
      query = {
        $or: [
          { name: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } }
        ]
      };
    }

    const users = await User.find(query)
      .select('-password')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await User.countDocuments(query);

    res.json({
      success: true,
      users,
      pagination: {
        current: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, msg: err.message });
  }
};

// Get specific user with profile
const getUserProfile = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id)
      .select('-password')
      .populate('healthProfile');
    
    if (!user) {
      return res.status(404).json({ success: false, msg: 'User not found' });
    }

    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, msg: err.message });
  }
};

// Delete user
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Don't allow deleting the last admin
    const user = await User.findById(id);
    if (user.role === 'admin') {
      const adminCount = await User.countDocuments({ role: 'admin' });
      if (adminCount <= 1) {
        return res.status(400).json({ 
          success: false, 
          msg: 'Cannot delete the last admin account' 
        });
      }
    }

    await User.findByIdAndDelete(id);
    res.json({ success: true, msg: 'User deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, msg: err.message });
  }
};

// Deactivate/Activate user
const toggleUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({ success: false, msg: 'User not found' });
    }

    user.isActive = !user.isActive;
    await user.save();

    res.json({ 
      success: true, 
      msg: `User ${user.isActive ? 'activated' : 'deactivated'} successfully`,
      user 
    });
  } catch (err) {
    res.status(500).json({ success: false, msg: err.message });
  }
};

// ============ ALLERGEN MANAGEMENT ============

// Get all allergens
const getAllAllergens = async (req, res) => {
  try {
    const allergies = await Allergy.find().sort({ name: 1 });
    res.json({ success: true, allergies });
  } catch (err) {
    res.status(500).json({ success: false, msg: err.message });
  }
};

// Add new allergen
const createAllergen = async (req, res) => {
  try {
    const { name, description, severity, category } = req.body;

    if (!name) {
      return res.status(400).json({ success: false, msg: 'Allergen name is required' });
    }

    // Check if allergen already exists
    const existing = await Allergy.findOne({ name: { $regex: name, $options: 'i' } });
    if (existing) {
      return res.status(400).json({ success: false, msg: 'Allergen already exists' });
    }

    const newAllergen = new Allergy({
      name,
      description: description || '',
      severity: severity || 'moderate',
      category: category || 'common'
    });

    await newAllergen.save();
    res.status(201).json({ success: true, allergen: newAllergen });
  } catch (err) {
    res.status(500).json({ success: false, msg: err.message });
  }
};

// Update allergen
const updateAllergen = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, severity, category } = req.body;

    const allergen = await Allergy.findByIdAndUpdate(
      id,
      { name, description, severity, category },
      { new: true, runValidators: true }
    );

    if (!allergen) {
      return res.status(404).json({ success: false, msg: 'Allergen not found' });
    }

    res.json({ success: true, allergen });
  } catch (err) {
    res.status(500).json({ success: false, msg: err.message });
  }
};

// Delete allergen
const deleteAllergen = async (req, res) => {
  try {
    const { id } = req.params;
    const allergen = await Allergy.findByIdAndDelete(id);

    if (!allergen) {
      return res.status(404).json({ success: false, msg: 'Allergen not found' });
    }

    res.json({ success: true, msg: 'Allergen deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, msg: err.message });
  }
};

// ============ SYSTEM MONITORING ============

// Get dashboard statistics
const getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: 'user' });
    const totalAdmins = await User.countDocuments({ role: 'admin' });
    const activeUsers = await User.countDocuments({ role: 'user', isActive: true });
    const totalAllergens = await Allergy.countDocuments();

    const recentUsers = await User.find({ role: 'user' })
      .select('name email createdAt')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalAdmins,
        activeUsers,
        totalAllergens,
        recentUsers
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, msg: err.message });
  }
};

// Get system logs (placeholder for future implementation)
const getSystemLogs = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;

    // This could be extended with a separate Logs model
    const recentActivities = await User.find()
      .select('name email createdAt updatedAt')
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.json({
      success: true,
      activities: recentActivities
    });
  } catch (err) {
    res.status(500).json({ success: false, msg: err.message });
  }
};

module.exports = {
  // User Management
  getAllUsers,
  getUserProfile,
  deleteUser,
  toggleUserStatus,
  
  // Allergen Management
  getAllAllergens,
  createAllergen,
  updateAllergen,
  deleteAllergen,
  
  // System Monitoring
  getDashboardStats,
  getSystemLogs
};
