const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const HealthProfile = require('../models/HealthProfile');
const User = require('../models/User');
const mongoose = require('mongoose');

// Create or update health profile
// Create or update health profile
router.post('/', auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const profileData = req.body;

    // Basic validation
    if (!profileData.basicInfo) {
      return res.status(400).json({ 
        success: false,
        msg: 'Basic information is required' 
      });
    }

    let profile = await HealthProfile.findOne({ userId });

    if (!profile) {
      profile = new HealthProfile({ 
        userId, 
        ...profileData,
        lastUpdated: new Date()
      });
    } else {
      Object.assign(profile, {
        ...profileData,
        lastUpdated: new Date()
      });
    }

    // Validate before saving
    await profile.validate();

    const savedProfile = await profile.save();
    
    // Update user reference AND mark profile as completed
    await User.findByIdAndUpdate(userId, { 
      healthProfile: savedProfile._id,
      profileCompleted: true  // ← Mark profile as completed on User model
    });

    res.status(200).json({
      success: true,
      profile: savedProfile,
      profileCompleted: true  // ← Return profileCompleted flag
    });
    
  } catch (err) {
    console.error('Error saving profile:', err);
    
    if (err.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        msg: 'Validation failed',
        errors: Object.values(err.errors).map(e => e.message)
      });
    }
    
    res.status(500).json({ 
      success: false,
      msg: err.message || 'Server error while saving profile'
    });
  }
});



router.get('/me', auth, async (req, res) => {
  try {
    const userId = req.user.id; // from token

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid user ID format'
      });
    }

    const profile = await HealthProfile.findOne({ 
      userId: mongoose.Types.ObjectId(userId) 
    }).lean();

    if (!profile) {
      return res.status(404).json({
        success: false,
        exists: false,
        message: 'Health profile not found'
      });
    }

    res.json({
      success: true,
      data: profile
    });

  } catch (err) {
    console.error('Error fetching profile:', err);
    res.status(500).json({
      success: false,
      error: 'Server error',
      details: err.message
    });
  }
});



// Get health profile
router.get('/', auth, async (req, res) => {
  try {
    const profile = await HealthProfile.findOne({ userId: req.user.id });
    
    if (!profile) {
      return res.status(404).json({ msg: 'Profile not found' });
    }

    res.json(profile);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error' });
  }
});

// Get profile completion percentage
router.get('/completion', auth, async (req, res) => {
  try {
    const profile = await HealthProfile.findOne({ userId: req.user.id });
    
    if (!profile) {
      return res.json({ completion: 0 });
    }

    // Calculate completion percentage (similar to your React logic)
    const totalFields = 16;
    let filledFields = 0;

    if (profile.basicInfo.age) filledFields++;
    if (profile.basicInfo.gender) filledFields++;
    if (profile.basicInfo.height) filledFields++;
    if (profile.basicInfo.weight) filledFields++;
    if (profile.emergencyContact.name) filledFields++;
    if (profile.emergencyContact.phone) filledFields++;
    if (profile.medicalHistory.conditions.length > 0) filledFields++;
    if (profile.allergies.length > 0) filledFields++;

    const completion = Math.min((filledFields / totalFields) * 100, 100);
    
    res.json({ completion: Math.round(completion) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error' });
  }
});

module.exports = router;