const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true 
  },
  email: { 
    type: String, 
    unique: true, 
    required: true 
  },
  password: { 
    type: String, 
     
  },
  role: {
    type: String,
    enum: ["user", "admin"],
    default: "user"
  },
  healthProfile: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'HealthProfile'
  },
   googleId:String,
 githubId:String,

  dietRestrictions: [String], // e.g., ["vegan", "gluten-free"]
  profileCompleted: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);