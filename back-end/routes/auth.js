const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const HealthProfile = require('../models/HealthProfile');
const passport=require("passport"); 
// Register

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

// =========== HELPER FUNCTION ===========
// Check if user has completed their health profile
const hasCompletedHealthProfile = async (userId) => {
  try {
    const profile = await HealthProfile.findOne({ userId });
    
    if (!profile) return false;
    
    // Check if critical fields are filled
    const hasBasicInfo = profile.basicInfo && profile.basicInfo.age;
    const hasAlergies = profile.allergies && profile.allergies.length > 0;
    const hasMedicalHistory = profile.medicalHistory && (
      profile.medicalHistory.conditions?.length > 0 || 
      profile.medicalHistory.medications
    );
    
    // Profile is considered complete if at least basic info AND allergies are filled
    return hasBasicInfo && hasAlergies;
  } catch (err) {
    console.error('Error checking health profile:', err.message);
    return false;
  }
};

router.post('/register', async (req, res) => {
  const { name, email, password, allergies, dietRestrictions } = req.body;

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ msg: 'User already exists' });

    const salt = await bcrypt.genSalt(10);
    const hashedPwd = await bcrypt.hash(password, salt);

    const newUser = new User({
      name,
      email,
      password: hashedPwd,
      allergies,
      dietRestrictions,
      profileCompleted: false  // ← Explicitly set to false for new users
    });

    await newUser.save();

    const token = jwt.sign({ id: newUser._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({ 
      token, 
      user: { 
        id: newUser._id, 
        name: newUser.name,
        email: newUser.email,
        profileCompleted: false  // ← New users always have incomplete profile
      }
    });
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

// Login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ msg: 'User not found' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ msg: 'Invalid credentials' });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ 
      token, 
      user: { 
        id: user._id, 
        name: user.name,
        email: user.email,
        profileCompleted: user.profileCompleted  // ← Return profileCompleted from User model
      }
    });
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

// GET ALL USERS (Admin)
router.get("/users", async (req,res)=>{
  try{
    const users = await User.find().select("-password");
    res.json(users);
  }catch(err){
    res.status(500).json({error:err.message});
  }
});

router.delete("/user/:id", async (req,res)=>{
  await User.findByIdAndDelete(req.params.id);
  res.json({msg:"User deleted"});
});


router.get("/google",
 passport.authenticate("google",{ scope:["profile","email"] })
);

router.get("/google/callback",
 passport.authenticate("google",{ session:false }),
 async (req,res)=>{
   const token = generateToken(req.user._id);
   
   // ========== GET profileCompleted from User model ==========
   const profileCompleted = req.user.profileCompleted || false;

   res.redirect(
     `http://localhost:3000/oauth-success?token=${token}&id=${req.user._id}&name=${req.user.name}&email=${req.user.email}&profileCompleted=${profileCompleted}`
   );
 });


/* ---------- GITHUB ---------- */

router.get("/github",
 passport.authenticate("github",{ scope:["user:email"] })
);

router.get("/github/callback",
 passport.authenticate("github",{ session:false }),
 async (req,res)=>{
   const token = generateToken(req.user._id);
   
   // ========== GET profileCompleted from User model ==========
   const profileCompleted = req.user.profileCompleted || false;

   res.redirect(
     `http://localhost:3000/oauth-success?token=${token}&id=${req.user._id}&name=${req.user.name}&email=${req.user.email}&profileCompleted=${profileCompleted}`
   );
 });

module.exports = router;
