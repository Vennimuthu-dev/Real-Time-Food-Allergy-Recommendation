import React, { useState, useEffect } from 'react';
import { Sun, Moon, UserCircle, LogOut, Upload, Camera, Sparkles, Shield, AlertTriangle, CheckCircle, Bell, Search, MessageCircle, X, Send, Heart, Apple, Carrot, Activity } from 'lucide-react';
import { GoogleGenerativeAI } from '@google/generative-ai';

const UserDashboard = () => {
  const [darkMode, setDarkMode] = useState(() => {
    // Check system preference or saved preference
    const saved = localStorage.getItem('darkMode');
    return saved ? JSON.parse(saved) : window.matchMedia('(prefers-color-scheme: dark)').matches;
  });
  const [foodName, setFoodName] = useState('');
  const [foodFile, setFoodFile] = useState(null);
  const [foodImage, setFoodImage] = useState(null);
  const [result, setResult] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [userName, setUserName] = useState('User');
  const [userEmail, setUserEmail] = useState('');
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showAIChat, setShowAIChat] = useState(false);
  const [aiMessage, setAiMessage] = useState('');
  const [chatMessages, setChatMessages] = useState([
    { type: 'ai', text: 'Hi! I\'m your AI food safety assistant. How can I help you today?' }
  ]);
  const [isAILoading, setIsAILoading] = useState(false);

  const [healthProfile, setHealthProfile] = useState({
    name: '',
    age: '',
    gender: '',
    height: '',
    weight: '',
    bloodType: '',
    conditions: '',
    allergies: '',
    smokingStatus: '',
    alcoholConsumption: '',
    exerciseFrequency: ''
  });

  // Initialize Gemini AI
  const apiKey = process.env.REACT_APP_GEMINI_API_KEY;
  const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

  // Apply dark mode class to document
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('darkMode', JSON.stringify(darkMode));
  }, [darkMode]);

  useEffect(() => {
    const fetchUserData = async () => {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        try {
          const userData = JSON.parse(storedUser);
          setUserName(userData.name || 'User');
          setUserEmail(userData.email || '');
          
          // Set name in health profile
          setHealthProfile(prev => ({
            ...prev,
            name: userData.name || ''
          }));
        } catch (error) {
          console.error('Error parsing user data:', error);
        }
      }

      const token = localStorage.getItem('token');
      if (token) {
        try {
          const response = await fetch('http://localhost:5000/api/user/profile', {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          });
          
          if (response.ok) {
            const data = await response.json();
            const name = data.user?.name || data.name || 'User';
            setUserName(name);
            setUserEmail(data.user?.email || data.email || '');
            
            // Set name in health profile
            setHealthProfile(prev => ({
              ...prev,
              name: name
            }));
            
            localStorage.setItem('user', JSON.stringify({
              name: name,
              email: data.user?.email || data.email
            }));
          }
        } catch (error) {
          console.error('Error fetching user profile:', error);
        }
      }
    };

    fetchUserData();
  }, []);

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFoodFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setFoodImage(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleHealthChange = (e) => {
    const { name, value } = e.target;
    setHealthProfile(prev => ({ ...prev, [name]: value }));
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/';
  };

  // Food Analysis with Backend Integration
  const handleProcess = async () => {
    if (!foodName && !foodFile) {
      alert('Please enter a food name or upload an image.');
      return;
    }

    setIsProcessing(true);
    setResult(null);
    
    try {
      let analysisResult = {};

      // Prepare user profile for analysis
      const userProfileForAnalysis = {
        allergies: healthProfile.allergies ? healthProfile.allergies.split(',').map(a => a.trim()).filter(a => a) : [],
        conditions: healthProfile.conditions ? healthProfile.conditions.split(',').map(c => c.trim()).filter(c => c) : [],
        age: healthProfile.age,
        bloodType: healthProfile.bloodType
      };

      if (foodFile) {
        analysisResult = await analyzeFoodWithImage(foodFile, userProfileForAnalysis);
      } else {
        analysisResult = await analyzeFoodWithText(foodName, userProfileForAnalysis);
      }

      // Enhance result with additional information
      analysisResult = enhanceResultWithNutrition(analysisResult);
      setResult(analysisResult);
      
    } catch (error) {
      console.error('Processing error:', error);
      setResult({ 
        error: error.message || 'Analysis failed. Please try again.',
        risk: { classification: 'Unknown', score: 0, canEat: false }
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const analyzeFoodWithText = async (foodName, userProfile) => {
    const response = await fetch('http://localhost:5000/api/scan', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        foodName: foodName,
        userProfile: userProfile
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Analysis failed');
    }

    const result = await response.json();
    return result.data || result;
  };

  const analyzeFoodWithImage = async (imageFile, userProfile) => {
    const formData = new FormData();
    formData.append('image', imageFile);
    formData.append('userProfile', JSON.stringify(userProfile));

    const response = await fetch('http://localhost:5000/api/scan', {
      method: 'POST',
      body: formData
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Image analysis failed');
    }

    const result = await response.json();
    return result.data || result;
  };

  // Enhanced result with nutrition and theme-based data
  const enhanceResultWithNutrition = (result) => {
    const enhanced = { ...result };
    
    // Add nutritional information based on food type
    enhanced.nutritionalInfo = getNutritionalInfo(result.food);
    
    // Enhance recommendations with theme-based alternatives
    if (enhanced.recommendations && enhanced.recommendations.length > 0) {
      enhanced.safeAlternatives = enhanced.recommendations.map(alt => ({
        name: alt,
        description: getAlternativeDescription(alt),
        benefits: getAlternativeBenefits(alt),
        icon: getAlternativeIcon(alt)
      }));
    }

    // Add detailed risk analysis based on allergens
    if (enhanced.risk && enhanced.allergens) {
      enhanced.risk.detailedFactors = getDetailedRiskFactors(
        enhanced.allergens, 
        healthProfile.allergies
      );
    }

    return enhanced;
  };

  // Nutritional information database
  const getNutritionalInfo = (foodName) => {
    const nutritionDB = {
      'paneer tikka': {
        calories: '320 kcal/100g',
        protein: '25g',
        carbs: '8g',
        fat: '22g',
        benefits: ['High in protein', 'Rich in calcium', 'Good for bones and muscles'],
        concerns: ['High in saturated fat', 'May cause lactose issues in sensitive individuals'],
        nutrients: ['Calcium', 'Protein', 'Phosphorus']
      },
      'butter chicken': {
        calories: '350 kcal/100g',
        protein: '20g',
        carbs: '12g',
        fat: '25g',
        benefits: ['Good protein source', 'Rich in flavor', 'Comfort food'],
        concerns: ['High in calories and fat', 'Cream-based sauce may cause issues'],
        nutrients: ['Protein', 'Vitamin A', 'Calcium']
      },
      'biryani': {
        calories: '280 kcal/100g',
        protein: '15g',
        carbs: '45g',
        fat: '8g',
        benefits: ['Complete meal', 'Energy rich', 'Contains spices with anti-inflammatory properties'],
        concerns: ['High in carbs', 'May be spicy for some', 'Portion control important'],
        nutrients: ['Carbohydrates', 'Protein', 'Iron']
      },
      'dal makhani': {
        calories: '200 kcal/100g',
        protein: '12g',
        carbs: '25g',
        fat: '6g',
        benefits: ['High in fiber', 'Plant-based protein', 'Good for heart health'],
        concerns: ['May cause gas', 'Cream content in makhani version'],
        nutrients: ['Fiber', 'Protein', 'Iron']
      },
      'roti': {
        calories: '120 kcal/piece',
        protein: '4g',
        carbs: '22g',
        fat: '2g',
        benefits: ['Whole grain goodness', 'High in fiber', 'Low in fat'],
        concerns: ['Gluten content', 'High carb for diabetics'],
        nutrients: ['Fiber', 'Carbohydrates', 'B Vitamins']
      },
      'rice': {
        calories: '130 kcal/100g',
        protein: '2.7g',
        carbs: '28g',
        fat: '0.3g',
        benefits: ['Quick energy source', 'Gluten-free', 'Easy to digest'],
        concerns: ['High glycemic index', 'Low in fiber in white variety'],
        nutrients: ['Carbohydrates', 'Selenium', 'Manganese']
      },
      'chicken curry': {
        calories: '180 kcal/100g',
        protein: '25g',
        carbs: '5g',
        fat: '7g',
        benefits: ['High-quality protein', 'Rich in B vitamins', 'Supports muscle growth'],
        concerns: ['Food safety concerns if undercooked', 'Spice level may affect some'],
        nutrients: ['Protein', 'Iron', 'Zinc']
      },
      'samosa': {
        calories: '260 kcal/piece',
        protein: '4g',
        carbs: '30g',
        fat: '14g',
        benefits: ['Contains vegetables', 'Good flavor profile'],
        concerns: ['Deep fried', 'High in calories and fat', 'May cause acidity'],
        nutrients: ['Carbohydrates', 'Some vitamins from filling']
      }
    };

    const defaultNutrition = {
      calories: 'Varies by preparation',
      protein: 'Moderate protein content',
      carbs: 'Carbohydrate content varies',
      fat: 'Fat content depends on preparation',
      benefits: ['Provides essential nutrients', 'Source of energy'],
      concerns: ['Depends on individual health conditions', 'Practice moderation'],
      nutrients: ['Essential nutrients']
    };

    const foodKey = Object.keys(nutritionDB).find(key => 
      foodName.toLowerCase().includes(key)
    );

    return nutritionDB[foodKey] || defaultNutrition;
  };

  const getAlternativeDescription = (alternative) => {
    const descriptions = {
      'tofu': 'Plant-based protein alternative, rich in calcium and iron, dairy-free',
      'quinoa': 'Complete protein grain, gluten-free and high in fiber, nutrient-dense',
      'sweet potato': 'Nutrient-dense carb source, rich in vitamins A and C, high fiber',
      'lentils': 'High-protein legume, excellent source of fiber and iron, heart healthy',
      'brown rice': 'Whole grain alternative, higher in fiber and nutrients than white rice',
      'grilled chicken': 'Lean protein source, lower in fat than fried alternatives',
      'steamed vegetables': 'Nutrient-rich, low calorie, high in vitamins and minerals',
      'whole wheat roti': 'Higher fiber alternative to regular roti, better for digestion'
    };
    return descriptions[alternative.toLowerCase()] || 'Healthy, allergen-free alternative option';
  };

  const getAlternativeBenefits = (alternative) => {
    const benefits = {
      'tofu': ['Dairy-free', 'High protein', 'Low calorie', 'Rich in calcium'],
      'quinoa': ['Gluten-free', 'Complete protein', 'High fiber', 'Rich in antioxidants'],
      'sweet potato': ['Rich in vitamins', 'High fiber', 'Antioxidants', 'Low glycemic'],
      'lentils': ['High protein', 'Rich in iron', 'Heart healthy', 'High fiber'],
      'brown rice': ['Whole grain', 'High fiber', 'Nutrient dense', 'Slow energy release'],
      'grilled chicken': ['Lean protein', 'Low fat', 'High protein', 'Muscle building'],
      'steamed vegetables': ['Low calorie', 'High nutrients', 'High fiber', 'Antioxidants'],
      'whole wheat roti': ['High fiber', 'Whole grain', 'Better digestion', 'Sustained energy']
    };
    return benefits[alternative.toLowerCase()] || ['Nutritionally balanced', 'Allergen-free', 'Healthy option'];
  };

  const getAlternativeIcon = (alternative) => {
    const icons = {
      'tofu': <Carrot className="w-5 h-5" />,
      'quinoa': <Apple className="w-5 h-5" />,
      'sweet potato': <Carrot className="w-5 h-5" />,
      'lentils': <Heart className="w-5 h-5" />,
      'brown rice': <Apple className="w-5 h-5" />,
      'grilled chicken': <Activity className="w-5 h-5" />,
      'steamed vegetables': <Carrot className="w-5 h-5" />,
      'whole wheat roti': <Apple className="w-5 h-5" />
    };
    return icons[alternative.toLowerCase()] || <CheckCircle className="w-5 h-5" />;
  };

  const getDetailedRiskFactors = (allergens, userAllergies) => {
    const factors = [];
    const userAllergyList = userAllergies ? userAllergies.split(',').map(a => a.trim().toLowerCase()) : [];

    if (allergens && allergens !== "None") {
      const allergenList = allergens.toLowerCase().split(',').map(a => a.trim());
      
      userAllergyList.forEach(allergy => {
        if (allergenList.some(a => a.includes(allergy) || allergy.includes(a))) {
          factors.push({
            type: 'allergy',
            severity: 'high',
            message: `Contains ${allergy} which matches your allergy profile`,
            recommendation: 'Avoid completely or consult healthcare provider'
          });
        }
      });

      // Add general allergen warnings
      if (allergenList.length > 0 && factors.length === 0) {
        factors.push({
          type: 'allergen_present',
          severity: 'medium',
          message: `Contains potential allergens: ${allergens}`,
          recommendation: 'Proceed with caution if you have known allergies'
        });
      }
    }

    return factors;
  };

  const getRiskColor = (classification) => {
    switch (classification?.toLowerCase()) {
      case 'safe': 
      case 'low': 
        return 'text-emerald-500 dark:text-emerald-400';
      case 'mild': 
        return 'text-amber-500 dark:text-amber-400';
      case 'moderate': 
        return 'text-orange-500 dark:text-orange-400';
      case 'severe': 
      case 'high': 
        return 'text-rose-500 dark:text-rose-400';
      default: 
        return 'text-gray-500 dark:text-gray-400';
    }
  };

  const getRiskBgColor = (classification) => {
    switch (classification?.toLowerCase()) {
      case 'safe': 
      case 'low': 
        return 'bg-emerald-500 dark:bg-emerald-600';
      case 'mild': 
        return 'bg-amber-500 dark:bg-amber-600';
      case 'moderate': 
        return 'bg-orange-500 dark:bg-orange-600';
      case 'severe': 
      case 'high': 
        return 'bg-rose-500 dark:bg-rose-600';
      default: 
        return 'bg-gray-500 dark:bg-gray-600';
    }
  };

  const getRiskIcon = (classification) => {
    switch (classification?.toLowerCase()) {
      case 'safe': 
      case 'low': 
        return <CheckCircle className="w-6 h-6 text-emerald-500 dark:text-emerald-400" />;
      case 'mild': 
        return <AlertTriangle className="w-6 h-6 text-amber-500 dark:text-amber-400" />;
      case 'moderate': 
        return <AlertTriangle className="w-6 h-6 text-orange-500 dark:text-orange-400" />;
      case 'severe': 
      case 'high': 
        return <Shield className="w-6 h-6 text-rose-500 dark:text-rose-400" />;
      default: 
        return <Shield className="w-6 h-6 text-gray-500 dark:text-gray-400" />;
    }
  };

  // Gemini AI Chat Function
  const handleSendMessage = async () => {
    if (!aiMessage.trim() || !genAI) return;

    const userMessage = aiMessage;
    setChatMessages(prev => [...prev, { type: 'user', text: userMessage }]);
    setAiMessage('');
    setIsAILoading(true);

    try {
      const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

      const prompt = `
        You are a food safety and nutrition AI assistant. The user has the following health profile:
        Name: ${healthProfile.name || 'Not specified'}
        Age: ${healthProfile.age || 'Not specified'}
        Gender: ${healthProfile.gender || 'Not specified'}
        Height: ${healthProfile.height || 'Not specified'}
        Weight: ${healthProfile.weight || 'Not specified'}
        Blood Type: ${healthProfile.bloodType || 'Not specified'}
        Health Conditions: ${healthProfile.conditions || 'None'}
        Allergies: ${healthProfile.allergies || 'None'}
        Smoking Status: ${healthProfile.smokingStatus || 'Not specified'}
        Alcohol Consumption: ${healthProfile.alcoholConsumption || 'Not specified'}
        Exercise Frequency: ${healthProfile.exerciseFrequency || 'Not specified'}
        
        User's question: ${userMessage}

        Provide a helpful, concise, and accurate response about food safety, nutrition, or health concerns.
        If the question is not related to food or health, politely decline to answer.
        Keep your response under 300 words and be very practical and actionable.
      `;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      setChatMessages(prev => [...prev, { type: 'ai', text }]);

    } catch (error) {
      console.error('AI Chat Error:', error);
      setChatMessages(prev => [...prev, { 
        type: 'ai', 
        text: `I apologize, but I'm having trouble connecting to the AI service right now. Please try again later. Error: ${error.message}`
      }]);
    } finally {
      setIsAILoading(false);
    }
  };

  // Format field names for display
  const formatFieldName = (key) => {
    const names = {
      name: 'Full Name',
      age: 'Age',
      gender: 'Gender',
      height: 'Height',
      weight: 'Weight',
      bloodType: 'Blood Type',
      conditions: 'Health Conditions',
      allergies: 'Allergies',
      smokingStatus: 'Smoking Status',
      alcoholConsumption: 'Alcohol Consumption',
      exerciseFrequency: 'Exercise Frequency'
    };
    return names[key] || key.replace(/([A-Z])/g, ' $1').replace(/^\w/, c => c.toUpperCase());
  };

  return (
    <div className={`min-h-screen bg-gradient-to-br from-violet-50 via-purple-50 to-fuchsia-50 dark:from-slate-950 dark:via-purple-950 dark:to-slate-950 transition-colors duration-300`}>
      {/* Enhanced Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 -left-4 w-96 h-96 bg-purple-400 dark:bg-purple-900 rounded-full mix-blend-multiply dark:mix-blend-screen filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute top-0 -right-4 w-96 h-96 bg-fuchsia-400 dark:bg-fuchsia-900 rounded-full mix-blend-multiply dark:mix-blend-screen filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-20 w-96 h-96 bg-indigo-400 dark:bg-indigo-900 rounded-full mix-blend-multiply dark:mix-blend-screen filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      {/* AI Status Indicator */}
      <div className="relative z-20">
        <div className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-center py-2 px-4 shadow-lg">
          <div className="flex items-center justify-center space-x-2 text-sm font-medium">
            <Sparkles className="w-4 h-4" />
            <span>AI Powered Food Safety Analysis - Gemini AI Chat Integrated</span>
          </div>
        </div>
      </div>

      {/* HEADER */}
      <header className="relative z-10 backdrop-blur-xl bg-white/60 dark:bg-slate-900/60 border-b border-purple-200/30 dark:border-purple-800/30 shadow-2xl transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-6 py-5 flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 to-fuchsia-600 rounded-2xl blur opacity-25 group-hover:opacity-75 transition duration-300"></div>
              <div className="relative w-12 h-12 bg-gradient-to-tr from-purple-600 via-fuchsia-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-xl">
                <Sparkles className="w-7 h-7 text-white" />
              </div>
            </div>
            <div>
              <h1 className="text-3xl font-extrabold bg-gradient-to-r from-purple-600 via-fuchsia-500 to-pink-500 bg-clip-text text-transparent">
                SafeEats
              </h1>
              <p className="text-xs text-purple-600/70 dark:text-purple-400/70 font-medium">AI-Powered Food Safety & Nutrition Analysis</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <button className="relative p-2.5 rounded-xl bg-purple-100/80 dark:bg-purple-900/30 hover:bg-purple-200 dark:hover:bg-purple-800/50 transition-all duration-200 hover:scale-110 group">
              <Search className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            </button>

            <button className="relative p-2.5 rounded-xl bg-purple-100/80 dark:bg-purple-900/30 hover:bg-purple-200 dark:hover:bg-purple-800/50 transition-all duration-200 hover:scale-110 group">
              <Bell className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-rose-500 rounded-full animate-pulse"></span>
            </button>
            
            <button 
              onClick={toggleDarkMode}
              className="p-2.5 rounded-xl bg-purple-100/80 dark:bg-purple-900/30 hover:bg-purple-200 dark:hover:bg-purple-800/50 transition-all duration-200 hover:scale-110 group"
            >
              {darkMode ? 
                <Sun className="w-5 h-5 text-amber-500 group-hover:scale-110 transition-transform" /> : 
                <Moon className="w-5 h-5 text-purple-600 group-hover:scale-110 transition-transform" />
              }
            </button>
            
            <div className="relative">
              <button 
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center space-x-3 p-2 pr-4 rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:from-purple-700 hover:to-fuchsia-700 transition-all duration-200 hover:scale-105 shadow-lg group"
              >
                <div className="w-9 h-9 rounded-lg bg-white/20 flex items-center justify-center group-hover:bg-white/30 transition-colors">
                  <UserCircle className="w-6 h-6 text-white" />
                </div>
                <span className="text-white font-semibold text-sm">{userName}</span>
              </button>
              
              {showUserMenu && (
                <div className="absolute right-0 mt-3 bg-white/95 dark:bg-slate-800/95 backdrop-blur-xl text-gray-800 dark:text-white rounded-2xl shadow-2xl border border-purple-200/30 dark:border-purple-700/30 py-2 w-56 z-50 animate-in">
                  <div className="px-4 py-3 border-b border-purple-200/20 dark:border-purple-700/20">
                    <p className="text-sm font-semibold text-gray-800 dark:text-white">{userName}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{userEmail}</p>
                  </div>
                  <button className="flex items-center space-x-2 px-4 py-3 text-sm hover:bg-purple-50 dark:hover:bg-purple-900/30 w-full text-left transition-all">
                    <UserCircle className="w-4 h-4" />
                    <span>My Profile</span>
                  </button>
                  <button className="flex items-center space-x-2 px-4 py-3 text-sm hover:bg-purple-50 dark:hover:bg-purple-900/30 w-full text-left transition-all">
                    <Activity className="w-4 h-4" />
                    <span>Activity History</span>
                  </button>
                  <button className="flex items-center space-x-2 px-4 py-3 text-sm hover:bg-purple-50 dark:hover:bg-purple-900/30 w-full text-left transition-all">
                    <Shield className="w-4 h-4" />
                    <span>Settings</span>
                  </button>
                  <hr className="my-2 border-purple-200/30 dark:border-purple-700/30" />
                  <button 
                    onClick={handleLogout}
                    className="flex items-center justify-between px-4 py-3 text-sm hover:bg-rose-50 dark:hover:bg-rose-900/20 w-full text-left text-rose-500 transition-all"
                  >
                    <span>Logout</span>
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="relative z-10 max-w-7xl mx-auto p-6 lg:p-10">
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-2 transition-colors duration-300">
            Welcome back, <span className="bg-gradient-to-r from-purple-600 to-fuchsia-600 bg-clip-text text-transparent">{userName.split(' ')[0]}</span>!
          </h2>
          <p className="text-gray-600 dark:text-gray-400 transition-colors duration-300">Let's analyze your food and keep your health on track with AI-powered safety insights.</p>
        </div>

        {/* Food Analysis Section - Full Width */}
        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-purple-200/30 dark:border-purple-700/30 p-8 hover:shadow-3xl transition-all duration-300 hover:-translate-y-1 mb-8">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-tr from-orange-400 to-rose-500 rounded-xl flex items-center justify-center shadow-lg">
                <Camera className="w-6 h-6 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white transition-colors duration-300">Food Analysis</h2>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {/* Food Name Input */}
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-2 uppercase tracking-wide transition-colors duration-300">Food Name</label>
                <input
                  type="text"
                  value={foodName}
                  onChange={(e) => setFoodName(e.target.value)}
                  placeholder="e.g., Paneer Tikka, Biryani, Butter Chicken"
                  className="w-full px-5 py-4 border border-purple-200/50 dark:border-purple-700/50 rounded-xl bg-purple-50/50 dark:bg-slate-700/50 backdrop-blur-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 text-lg"
                />
              </div>

              {/* Image Upload */}
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-2 uppercase tracking-wide transition-colors duration-300">Upload Food Image</label>
                <div className="relative">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  />
                  <div className="border-2 border-dashed border-purple-300 dark:border-purple-700 rounded-2xl p-10 text-center hover:border-purple-500 hover:bg-purple-50/50 dark:hover:bg-purple-900/20 transition-all duration-300 bg-gradient-to-br from-purple-50/50 to-fuchsia-50/50 dark:from-slate-700/50 dark:to-purple-900/30 group cursor-pointer">
                    <div className="mx-auto w-16 h-16 bg-gradient-to-br from-purple-500 to-fuchsia-500 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300 shadow-xl">
                      <Upload className="w-8 h-8 text-white" />
                    </div>
                    <p className="text-base text-gray-700 dark:text-gray-300 font-medium mb-1 transition-colors duration-300">
                      Click to upload or drag and drop
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400 transition-colors duration-300">PNG, JPG up to 10MB</p>
                  </div>
                </div>
                
                {foodImage && (
                  <div className="mt-6 relative inline-block">
                    <img 
                      src={foodImage} 
                      alt="Preview" 
                      className="w-40 h-40 object-cover rounded-3xl shadow-2xl ring-4 ring-purple-200 dark:ring-purple-700 transition-all duration-300" 
                    />
                    <div className="absolute -top-3 -right-3 w-8 h-8 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full flex items-center justify-center shadow-lg">
                      <CheckCircle className="w-5 h-5 text-white" />
                    </div>
                  </div>
                )}
              </div>

              {/* Process Button */}
              <div className="md:col-span-2">
                <button
                  onClick={handleProcess}
                  disabled={isProcessing}
                  className="relative w-full overflow-hidden bg-gradient-to-r from-purple-600 via-fuchsia-500 to-pink-500 text-white px-8 py-5 rounded-2xl shadow-2xl hover:shadow-3xl transform hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 font-bold text-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 group"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-pink-500 to-purple-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  {isProcessing ? (
                    <div className="relative flex items-center justify-center space-x-3">
                      <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Analyzing with AI...</span>
                    </div>
                  ) : (
                    <div className="relative flex items-center justify-center space-x-3">
                      <Sparkles className="w-6 h-6" />
                      <span>Analyze Food Safety</span>
                    </div>
                  )}
                </button>
              </div>
            </div>
        </div>

        {/* Enhanced Results Section */}
        {result && (
          <div className="mt-8 bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-purple-200/30 dark:border-purple-700/30 p-8 hover:shadow-3xl transition-all duration-300">
            <div className="flex items-center space-x-3 mb-8">
              <div className="w-10 h-10 bg-gradient-to-tr from-indigo-400 to-purple-500 rounded-xl flex items-center justify-center shadow-lg">
                {getRiskIcon(result.risk?.classification)}
              </div>
              <h3 className="text-3xl font-bold text-gray-900 dark:text-white transition-colors duration-300">AI Analysis Results</h3>
            </div>
            
            {result.error ? (
              <div className="bg-rose-50 dark:bg-rose-900/20 border-2 border-rose-300 dark:border-rose-700 rounded-2xl p-8">
                <div className="flex items-center space-x-3">
                  <AlertTriangle className="w-6 h-6 text-rose-500" />
                  <p className="text-rose-700 dark:text-rose-400 font-semibold text-lg">Error: {result.error}</p>
                </div>
              </div>
            ) : (
              <div className="grid lg:grid-cols-2 gap-8">
                {/* Main Safety Info */}
                <div className="space-y-6">
                  <div className="bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950/30 dark:to-purple-950/30 rounded-3xl p-8 border-2 border-indigo-200/50 dark:border-indigo-700/50 shadow-xl">
                    <h4 className="font-bold text-xl text-gray-900 dark:text-white mb-6 flex items-center space-x-3">
                      <Shield className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                      <span>Safety Overview</span>
                    </h4>
                    <div className="space-y-5">
                      <div className="flex justify-between items-center p-4 bg-white/60 dark:bg-slate-800/60 rounded-xl">
                        <span className="text-gray-600 dark:text-gray-300 font-medium">Food Item:</span>
                        <span className="font-bold text-gray-900 dark:text-white text-lg">{result.food || 'N/A'}</span>
                      </div>
                      <div className="flex justify-between items-center p-4 bg-white/60 dark:bg-slate-800/60 rounded-xl">
                        <span className="text-gray-600 dark:text-gray-300 font-medium">Risk Level:</span>
                        <div className="flex items-center space-x-2">
                          <span className={`font-bold text-xl ${getRiskColor(result.risk?.classification)}`}>
                            {result.risk?.classification || 'N/A'}
                          </span>
                          <div className={`w-3 h-3 ${getRiskBgColor(result.risk?.classification)} rounded-full animate-pulse`}></div>
                        </div>
                      </div>
                      <div className="flex justify-between items-center p-4 bg-white/60 dark:bg-slate-800/60 rounded-xl">
                        <span className="text-gray-600 dark:text-gray-300 font-medium">PRISA Score:</span>
                        <span className="font-bold text-gray-900 dark:text-white text-lg">{result.risk?.score ?? 'N/A'}/100</span>
                      </div>
                      <div className="flex justify-between items-center p-4 bg-white/60 dark:bg-slate-800/60 rounded-xl">
                        <span className="text-gray-600 dark:text-gray-300 font-medium">Safety Status:</span>
                        <span className={`font-bold text-lg flex items-center space-x-2 ${result.risk?.canEat ? 'text-emerald-500 dark:text-emerald-400' : 'text-rose-500 dark:text-rose-400'}`}>
                          {result.risk?.canEat ? (
                            <>
                              <CheckCircle className="w-5 h-5" />
                              <span>Safe to Eat</span>
                            </>
                          ) : (
                            <>
                              <AlertTriangle className="w-5 h-5" />
                              <span>Avoid Recommended</span>
                            </>
                          )}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Allergens */}
                  {result.allergens && result.allergens !== "None" && (
                    <div className="bg-gradient-to-br from-amber-50 to-yellow-50 dark:from-amber-950/30 dark:to-yellow-950/30 rounded-3xl p-8 border-2 border-amber-200/50 dark:border-amber-700/50 shadow-xl">
                      <h4 className="font-bold text-xl text-gray-900 dark:text-white mb-4 flex items-center space-x-3">
                        <AlertTriangle className="w-6 h-6 text-amber-500 dark:text-amber-400" />
                        <span>Allergens Detected</span>
                      </h4>
                      <div className="p-4 bg-white/60 dark:bg-slate-800/60 rounded-xl">
                        <p className="text-amber-800 dark:text-amber-300 font-medium text-lg">{result.allergens}</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Additional Info */}
                <div className="space-y-6">
                  {/* Nutritional Information */}
                  {result.nutritionalInfo && (
                    <div className="bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950/30 dark:to-cyan-950/30 rounded-3xl p-8 border-2 border-blue-200/50 dark:border-blue-700/50 shadow-xl">
                      <h4 className="font-bold text-xl text-gray-900 dark:text-white mb-4 flex items-center space-x-3">
                        <Activity className="w-6 h-6 text-blue-500 dark:text-blue-400" />
                        <span>Nutritional Information</span>
                      </h4>
                      <div className="grid grid-cols-2 gap-4 mb-4">
                        <div className="p-3 bg-white/60 dark:bg-slate-800/60 rounded-xl">
                          <span className="text-sm text-gray-600 dark:text-gray-300">Calories: </span>
                          <span className="font-bold text-gray-900 dark:text-white">{result.nutritionalInfo.calories}</span>
                        </div>
                        <div className="p-3 bg-white/60 dark:bg-slate-800/60 rounded-xl">
                          <span className="text-sm text-gray-600 dark:text-gray-300">Protein: </span>
                          <span className="font-bold text-gray-900 dark:text-white">{result.nutritionalInfo.protein}</span>
                        </div>
                        <div className="p-3 bg-white/60 dark:bg-slate-800/60 rounded-xl">
                          <span className="text-sm text-gray-600 dark:text-gray-300">Carbs: </span>
                          <span className="font-bold text-gray-900 dark:text-white">{result.nutritionalInfo.carbs}</span>
                        </div>
                        <div className="p-3 bg-white/60 dark:bg-slate-800/60 rounded-xl">
                          <span className="text-sm text-gray-600 dark:text-gray-300">Fat: </span>
                          <span className="font-bold text-gray-900 dark:text-white">{result.nutritionalInfo.fat}</span>
                        </div>
                      </div>
                      {result.nutritionalInfo.benefits?.length > 0 && (
                        <div className="mb-4">
                          <p className="text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">Health Benefits:</p>
                          <ul className="space-y-2">
                            {result.nutritionalInfo.benefits.map((benefit, i) => (
                              <li key={i} className="flex items-start space-x-2 text-emerald-700 dark:text-emerald-300 text-sm">
                                <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                                <span>{benefit}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {result.nutritionalInfo.concerns?.length > 0 && (
                        <div>
                          <p className="text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">Considerations:</p>
                          <ul className="space-y-2">
                            {result.nutritionalInfo.concerns.map((concern, i) => (
                              <li key={i} className="flex items-start space-x-2 text-amber-700 dark:text-amber-300 text-sm">
                                <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                                <span>{concern}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Risk Factors */}
                  {result.risk?.riskFactors?.length > 0 && (
                    <div className="bg-gradient-to-br from-rose-50 to-pink-50 dark:from-rose-950/30 dark:to-pink-950/30 rounded-3xl p-8 border-2 border-rose-200/50 dark:border-rose-700/50 shadow-xl">
                      <h4 className="font-bold text-xl text-gray-900 dark:text-white mb-4 flex items-center space-x-3">
                        <AlertTriangle className="w-6 h-6 text-rose-500 dark:text-rose-400" />
                        <span>Risk Factors</span>
                      </h4>
                      <ul className="space-y-3">
                        {result.risk.riskFactors.map((factor, i) => (
                          <li key={i} className="flex items-start space-x-3 text-rose-700 dark:text-rose-300 p-3 bg-white/60 dark:bg-slate-800/60 rounded-xl">
                            <div className="w-2 h-2 bg-rose-500 rounded-full mt-2 flex-shrink-0"></div>
                            <span className="text-sm font-medium">{factor}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Safe Alternatives */}
                  {result.safeAlternatives && result.safeAlternatives.length > 0 && (
                    <div className="bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/30 dark:to-teal-950/30 rounded-3xl p-8 border-2 border-emerald-200/50 dark:border-emerald-700/50 shadow-xl">
                      <h4 className="font-bold text-xl text-gray-900 dark:text-white mb-4 flex items-center space-x-3">
                        <CheckCircle className="w-6 h-6 text-emerald-500 dark:text-emerald-400" />
                        <span>Safe Alternatives</span>
                      </h4>
                      <div className="space-y-4">
                        {result.safeAlternatives.map((alt, i) => (
                          <div key={i} className="p-4 bg-white/60 dark:bg-slate-800/60 rounded-xl hover:bg-white/80 dark:hover:bg-slate-700/60 transition-colors duration-200">
                            <div className="flex items-start space-x-3">
                              <div className="w-10 h-10 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-xl flex items-center justify-center flex-shrink-0">
                                {alt.icon}
                              </div>
                              <div className="flex-1">
                                <h5 className="font-bold text-gray-900 dark:text-white mb-1">{alt.name}</h5>
                                <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">{alt.description}</p>
                                <div className="flex flex-wrap gap-2">
                                  {alt.benefits.map((benefit, j) => (
                                    <span key={j} className="px-2 py-1 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 text-xs rounded-full">
                                      {benefit}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Floating AI Assistant Button */}
      <div className="fixed bottom-8 right-8 z-50">
        {showAIChat ? (
          <div className="bg-white/95 dark:bg-slate-800/95 backdrop-blur-xl rounded-3xl shadow-2xl border border-purple-200/30 dark:border-purple-700/30 w-96 h-[500px] flex flex-col overflow-hidden animate-in">
            {/* Chat Header */}
            <div className="bg-gradient-to-r from-purple-600 to-fuchsia-600 p-4 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-white font-bold">AI Assistant</h3>
                  <p className="text-white/70 text-xs">Powered by Gemini AI</p>
                </div>
              </div>
              <button 
                onClick={() => setShowAIChat(false)}
                className="p-2 hover:bg-white/20 rounded-lg transition-all"
              >
                <X className="w-5 h-5 text-white" />
              </button>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {chatMessages.map((msg, idx) => (
                <div key={idx} className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] p-3 rounded-2xl ${
                    msg.type === 'user' 
                      ? 'bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white' 
                      : 'bg-purple-50 dark:bg-slate-700 text-gray-800 dark:text-white'
                  }`}>
                    <p className="text-sm">{msg.text}</p>
                  </div>
                </div>
              ))}
              {isAILoading && (
                <div className="flex justify-start">
                  <div className="bg-purple-50 dark:bg-slate-700 text-gray-800 dark:text-white p-3 rounded-2xl max-w-[80%]">
                    <div className="flex space-x-2">
                      <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Chat Input */}
            <div className="p-4 border-t border-purple-200/30 dark:border-purple-700/30">
              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  value={aiMessage}
                  onChange={(e) => setAiMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Ask about food safety or nutrition..."
                  className="flex-1 px-4 py-3 bg-purple-50 dark:bg-slate-700 border border-purple-200/50 dark:border-purple-700/50 rounded-xl text-gray-800 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-colors duration-200"
                  disabled={isAILoading}
                />
                <button 
                  onClick={handleSendMessage}
                  disabled={isAILoading || !aiMessage.trim()}
                  className="p-3 bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:from-purple-700 hover:to-fuchsia-700 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Send className="w-5 h-5 text-white" />
                </button>
              </div>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setShowAIChat(true)}
            className="group relative"
          >
            <div className="absolute -inset-2 bg-gradient-to-r from-purple-600 to-fuchsia-600 rounded-full blur-lg opacity-75 group-hover:opacity-100 transition-all duration-300 animate-pulse"></div>
            <div className="relative w-16 h-16 bg-gradient-to-r from-purple-600 to-fuchsia-600 rounded-full flex items-center justify-center shadow-2xl hover:scale-110 transition-all duration-300">
              <MessageCircle className="w-8 h-8 text-white" />
            </div>
            <div className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-white dark:border-slate-900 animate-pulse"></div>
          </button>
        )}
      </div>

      {/* FOOTER */}
      <footer className="relative z-10 mt-20 bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl border-t border-purple-200/30 dark:border-purple-700/30 py-8 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-3 mb-4 md:mb-0">
              <div className="w-8 h-8 bg-gradient-to-tr from-purple-600 to-fuchsia-600 rounded-lg flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <span className="text-gray-700 dark:text-gray-300 font-semibold">SafeEats AI</span>
            </div>
            <p className="text-gray-600 dark:text-gray-400 text-sm">&copy; 2025 SafeEats. AI-Powered Food Safety Analysis.</p>
          </div>
        </div>
      </footer>

      <style>{`
        @keyframes blob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
        .animate-in {
          animation: slideIn 0.3s ease-out;
        }
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
};

export default UserDashboard;