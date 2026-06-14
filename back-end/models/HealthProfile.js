const mongoose = require('mongoose');

const healthProfileSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  basicInfo: {
    age: {
      type: Number,
      min: 1,
      max: 120
    },
    gender: {
      type: String,
      enum: ['male', 'female', 'transgender', 'prefer-not-to-say']
    },
    height: {
      type: Number, // in cm
      min: 50,
      max: 300
    },
    weight: {
      type: Number, // in kg
      min: 10,
      max: 500
    },
    bloodType: {
      type: String,
      enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', '']
    }
  },
  lifestyle: {
    smokingStatus: {
      type: String,
      enum: ['never', 'former', 'current', '']
    },
    alcoholConsumption: {
      type: String,
      enum: ['never', 'rarely', 'occasionally', 'regularly', '']
    },
    exerciseFrequency: {
      type: String,
      enum: ['none', 'light', 'moderate', 'active', '']
    }
  },
  medicalHistory: {
    conditions: [{
      type: String,
      enum: [
        'Diabetes (Type 1/2)', 'High Blood Pressure', 'Heart Disease', 'Asthma',
        'COPD', 'Arthritis', 'Thyroid Disorders', 'Kidney Disease',
        'Liver Disease', 'Depression/Anxiety', 'Epilepsy', 'Cancer History'
      ]
    }],
    medications: String,
    additionalInfo: String
  },
  allergies: {
    type: [String],
    enum: [
      'Eggs', 'Dairy Products', 'Peanuts', 'Tree Nuts',
      'Shellfish', 'Soy', 'Gluten', 'Mustard', 'Fish'
    ],
    default: []
  },
  emergencyContact: {
    name: String,
    relationship: String,
    phone: String,
    altPhone: String
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

module.exports = mongoose.model('HealthProfile', healthProfileSchema);