import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  User, 
  Heart, 
  AlertTriangle, 
  Pill, 
  Phone, 
  FileText, 
  Save, 
  CheckCircle,
  Activity,
  Stethoscope,
  Shield,
  Clock,
  ChevronRight,
  ChevronLeft,
  Check
} from 'lucide-react';

const HealthProfileForm = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [formData, setFormData] = useState({
    age: '',
    gender: '',
    height: '',
    weight: '',
    bloodType: '',
    smokingStatus: '',
    alcoholConsumption: '',
    exerciseFrequency: '',
    conditions: [],
    allergies: [],
    medications: '',
    additionalInfo: ''
  });

  const steps = [
    { id: 'basic', title: 'Basic Info', icon: User, description: 'Personal details' },
    { id: 'medical', title: 'Medical History', icon: Stethoscope, description: 'Chronic conditions' },
    { id: 'allergies', title: 'Allergies', icon: AlertTriangle, description: 'Allergies & sensitivities' },
    { id: 'lifestyle', title: 'Lifestyle', icon: Activity, description: 'Habits & medications' },
    { id: 'additional', title: 'Additional', icon: FileText, description: 'Extra information' }
  ];

  const chronicConditions = [
    'Diabetes (Type 1/2)', 'High Blood Pressure', 'Heart Disease', 'Asthma',
    'COPD', 'Arthritis', 'Thyroid Disorders', 'Kidney Disease',
    'Liver Disease', 'Depression/Anxiety', 'Epilepsy', 'Cancer History'
  ];

  const allergyOptions = [
    'Eggs', 'Dairy Products', 'Peanuts', 'Tree Nuts',
    'Shellfish', 'Soy', 'Gluten', 'Mustard', 'Fish'
  ];

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleCheckboxChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].includes(value)
        ? prev[field].filter(item => item !== value)
        : [...prev[field], value]
    }));
  };

  const calculateProgress = () => {
    const totalFields = 12;
    let filledFields = 0;
    
    if (formData.age) filledFields++;
    if (formData.gender) filledFields++;
    if (formData.height) filledFields++;
    if (formData.weight) filledFields++;
    if (formData.bloodType) filledFields++;
    if (formData.smokingStatus) filledFields++;
    if (formData.alcoholConsumption) filledFields++;
    if (formData.exerciseFrequency) filledFields++;
    if (formData.conditions.length > 0) filledFields++;
    if (formData.allergies.length > 0) filledFields++;
    if (formData.medications) filledFields++;
    if (formData.additionalInfo) filledFields++;
    
    return Math.min((filledFields / totalFields) * 100, 100);
  };

  const validateProfile = () => {
    // Debug: Log profile data
    console.log("PROFILE DATA:", formData);

    // Only validate truly required fields
    if (!formData.age || formData.age === '') {
      return "Age is required";
    }

    if (!formData.gender || formData.gender === '') {
      return "Gender is required";
    }

    // Optional fields (don't block submission)
    // - conditions array
    // - allergies array
    // - medications
    // - additionalInfo
    // - lifestyle fields

    return null; // Validation passed
  };

  const handleSubmit = async () => {
    try {
      // ========== VALIDATE PROFILE BEFORE SUBMIT ==========
      const validationError = validateProfile();
      if (validationError) {
        alert(validationError);
        return;
      }

      // Get token from localStorage
      const token = localStorage.getItem("token");
      if (!token) {
        alert("Authentication token not found. Please log in again.");
        navigate("/");
        return;
      }

      // ========== SAVE PROFILE TO BACKEND ==========
      const response = await fetch("http://localhost:5000/api/health-profile", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          basicInfo: {
            age: formData.age,
            gender: formData.gender,
            height: formData.height,
            weight: formData.weight,
            bloodType: formData.bloodType
          },
          medicalHistory: {
            conditions: formData.conditions,
            medications: formData.medications
          },
          allergies: formData.allergies,
          lifestyle: {
            smokingStatus: formData.smokingStatus,
            alcoholConsumption: formData.alcoholConsumption,
            exerciseFrequency: formData.exerciseFrequency
          },
          additionalInfo: formData.additionalInfo
        })
      });

      const responseData = await response.json();

      if (!response.ok) {
        alert(responseData.msg || "Error saving profile");
        return;
      }

      // ========== UPDATE LOCALSTORAGE WITH PROFILE COMPLETION ==========
      localStorage.setItem("profileCompleted", "true");
      
      // Update user data in localStorage to reflect profileCompleted
      const userData = JSON.parse(localStorage.getItem("user") || "{}");
      userData.profileCompleted = true;
      localStorage.setItem("user", JSON.stringify(userData));
      
      // Mark as completed in UI
      setIsCompleted(true);
      
      // Navigate to prediction page after a short delay to show completion message
      setTimeout(() => {
        navigate("/predict");
      }, 2000);
    } catch (err) {
      console.error("Error saving profile:", err);
      alert("Error saving profile. Please try again.");
    }
  };

  const isStepComplete = (stepIndex) => {
    switch(stepIndex) {
      case 0:
        return formData.age && formData.gender && formData.height && formData.weight;
      case 1:
        return formData.conditions.length > 0;
      case 2:
        return formData.allergies.length > 0;
      case 3:
        return formData.smokingStatus && formData.alcoholConsumption && formData.exerciseFrequency;
      case 4:
        return true;
      default:
        return false;
    }
  };
 
  if (isCompleted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl p-12 text-center max-w-2xl mx-auto shadow-xl border border-slate-200">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-full mb-6">
            <CheckCircle className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-slate-800 mb-4">Profile Complete!</h1>
          <p className="text-slate-600 text-lg mb-8 leading-relaxed">
            Your health profile has been successfully created. This information will help us provide you with personalized healthcare recommendations.
          </p>
          <button 
            onClick={() => navigate("/predict")}
            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold py-4 px-8 rounded-xl transition-all duration-300 hover:shadow-lg hover:scale-105"
          >
            Go to Predictions
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-2xl p-8 mb-6 shadow-sm border border-slate-200">
          <div className="flex items-start justify-between mb-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center">
                  <Heart className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-slate-800">Health Profile</h1>
                  <p className="text-slate-500 text-sm">Complete your information for personalized care</p>
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm text-slate-500 mb-1">Progress</div>
              <div className="text-2xl font-bold text-blue-600">{Math.round(calculateProgress())}%</div>
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="w-full bg-slate-100 rounded-full h-2">
            <div 
              className="bg-gradient-to-r from-blue-600 to-indigo-600 h-2 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${calculateProgress()}%` }}
            ></div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Step Navigation Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 sticky top-8">
              <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">Steps</h3>
              <div className="space-y-2">
                {steps.map((step, index) => {
                  const Icon = step.icon;
                  const isActive = index === currentStep;
                  const isComplete = isStepComplete(index);
                  const isPast = index < currentStep;
                  
                  return (
                    <button
                      key={step.id}
                      onClick={() => setCurrentStep(index)}
                      className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all duration-200 text-left ${
                        isActive 
                          ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md' 
                          : isPast
                          ? 'bg-slate-50 text-slate-700 hover:bg-slate-100'
                          : 'text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                        isActive 
                          ? 'bg-white/20' 
                          : isPast
                          ? 'bg-emerald-100'
                          : 'bg-slate-100'
                      }`}>
                        {isPast && isComplete ? (
                          <Check className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <Icon className={`w-4 h-4 ${isActive ? 'text-white' : isPast ? 'text-emerald-600' : 'text-slate-400'}`} />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className={`font-medium text-sm ${isActive ? 'text-white' : ''}`}>
                          {step.title}
                        </div>
                        <div className={`text-xs ${isActive ? 'text-white/80' : 'text-slate-500'}`}>
                          {step.description}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Form Content */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-200">
              {/* Basic Information */}
              {currentStep === 0 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-bold text-slate-800 mb-2">Basic Information</h2>
                    <p className="text-slate-500">Tell us about yourself</p>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Age *</label>
                      <input
                        type="number"
                        min="1"
                        max="120"
                        value={formData.age}
                        onChange={(e) => handleInputChange('age', e.target.value)}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                        placeholder="Enter your age"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Gender *</label>
                      <select
                        value={formData.gender}
                        onChange={(e) => handleInputChange('gender', e.target.value)}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      >
                        <option value="">Select Gender</option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="transgender">Transgender</option>
                        <option value="prefer-not-to-say">Prefer not to say</option>
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Height (cm) *</label>
                      <input
                        type="number"
                        min="50"
                        max="300"
                        step="0.1"
                        value={formData.height}
                        onChange={(e) => handleInputChange('height', e.target.value)}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                        placeholder="170"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Weight (kg) *</label>
                      <input
                        type="number"
                        min="10"
                        max="500"
                        step="0.1"
                        value={formData.weight}
                        onChange={(e) => handleInputChange('weight', e.target.value)}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                        placeholder="70"
                      />
                    </div>
                    
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-slate-700 mb-2">Blood Type</label>
                      <select
                        value={formData.bloodType}
                        onChange={(e) => handleInputChange('bloodType', e.target.value)}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      >
                        <option value="">Select Blood Type</option>
                        {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(type => (
                          <option key={type} value={type}>{type}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* Medical History */}
              {currentStep === 1 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-bold text-slate-800 mb-2">Medical History</h2>
                    <p className="text-slate-500">Select any chronic conditions you have</p>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {chronicConditions.map((condition) => (
                      <label key={condition} className="flex items-start p-4 bg-slate-50 hover:bg-slate-100 rounded-xl border border-slate-200 hover:border-blue-300 transition-all cursor-pointer group">
                        <input
                          type="checkbox"
                          checked={formData.conditions.includes(condition)}
                          onChange={() => handleCheckboxChange('conditions', condition)}
                          className="mt-0.5 w-5 h-5 text-blue-600 bg-white border-slate-300 rounded focus:ring-blue-500 focus:ring-2"
                        />
                        <span className="ml-3 text-slate-700 group-hover:text-slate-900 transition-colors text-sm">{condition}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {/* Allergies */}
              {currentStep === 2 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-bold text-slate-800 mb-2">Allergies & Sensitivities</h2>
                    <p className="text-slate-500">Select any allergies you have</p>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {allergyOptions.map((allergy) => (
                      <label key={allergy} className="flex items-start p-4 bg-slate-50 hover:bg-slate-100 rounded-xl border border-slate-200 hover:border-amber-300 transition-all cursor-pointer group">
                        <input
                          type="checkbox"
                          checked={formData.allergies.includes(allergy)}
                          onChange={() => handleCheckboxChange('allergies', allergy)}
                          className="mt-0.5 w-5 h-5 text-amber-600 bg-white border-slate-300 rounded focus:ring-amber-500 focus:ring-2"
                        />
                        <span className="ml-3 text-slate-700 group-hover:text-slate-900 transition-colors text-sm">{allergy}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {/* Lifestyle */}
              {currentStep === 3 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-bold text-slate-800 mb-2">Lifestyle & Medications</h2>
                    <p className="text-slate-500">Tell us about your habits and current medications</p>
                  </div>
                  
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Current Medications</label>
                      <textarea
                        value={formData.medications}
                        onChange={(e) => handleInputChange('medications', e.target.value)}
                        rows={4}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none"
                        placeholder="List all current medications, supplements, and vitamins you are taking..."
                      />
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Smoking Status *</label>
                        <select
                          value={formData.smokingStatus}
                          onChange={(e) => handleInputChange('smokingStatus', e.target.value)}
                          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                        >
                          <option value="">Select Status</option>
                          <option value="never">Never smoked</option>
                          <option value="former">Former smoker</option>
                          <option value="current">Current smoker</option>
                        </select>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Alcohol Consumption *</label>
                        <select
                          value={formData.alcoholConsumption}
                          onChange={(e) => handleInputChange('alcoholConsumption', e.target.value)}
                          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                        >
                          <option value="">Select Frequency</option>
                          <option value="never">Never</option>
                          <option value="rarely">Rarely</option>
                          <option value="occasionally">Occasionally</option>
                          <option value="regularly">Regularly</option>
                        </select>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Exercise Frequency *</label>
                        <select
                          value={formData.exerciseFrequency}
                          onChange={(e) => handleInputChange('exerciseFrequency', e.target.value)}
                          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                        >
                          <option value="">Select Frequency</option>
                          <option value="none">No exercise</option>
                          <option value="light">Light (1-2 times/week)</option>
                          <option value="moderate">Moderate (3-4 times/week)</option>
                          <option value="active">Very active (5+ times/week)</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Additional Information */}
              {currentStep === 4 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-bold text-slate-800 mb-2">Additional Information</h2>
                    <p className="text-slate-500">Any other health information you'd like to share</p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Additional Health Information or Concerns</label>
                    <textarea
                      value={formData.additionalInfo}
                      onChange={(e) => handleInputChange('additionalInfo', e.target.value)}
                      rows={8}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none"
                      placeholder="Any other health information, family history, or concerns you'd like to share..."
                    />
                  </div>
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="flex justify-between items-center mt-8 pt-6 border-t border-slate-200">
                <button
                  onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
                  disabled={currentStep === 0}
                  className="flex items-center gap-2 px-6 py-3 bg-slate-100 hover:bg-slate-200 disabled:bg-slate-50 disabled:text-slate-400 text-slate-700 font-medium rounded-xl transition-all duration-200 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Previous
                </button>

                <div className="flex gap-3">
                  {currentStep < steps.length - 1 ? (
                    <button
                      onClick={() => setCurrentStep(Math.min(steps.length - 1, currentStep + 1))}
                      className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold rounded-xl shadow-md hover:shadow-lg transition-all duration-200"
                    >
                      Next
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      onClick={handleSubmit}
                      className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-semibold rounded-xl shadow-md hover:shadow-lg transition-all duration-200"
                    >
                      <CheckCircle className="w-4 h-4" />
                      Complete Profile
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HealthProfileForm;