import React, { useState, useEffect, useRef } from 'react';
import {
  UserCircle, LogOut, Upload, Camera, Sparkles, Shield,
  AlertTriangle, CheckCircle, Search,
  MessageCircle, X, Send, Heart, Apple, Carrot, ChevronDown,
  Bell, ShieldCheck
} from 'lucide-react';
import { GoogleGenerativeAI } from '@google/generative-ai';
import Navbar from '../components/Navbar';

/* ─────────────────────────────────────────
   Helpers
───────────────────────────────────────── */
const RISK_MAP = {
  safe:     { text: 'text-emerald-400', dot: 'bg-emerald-500', border: 'border-emerald-500/30', bg: 'bg-emerald-500/5'  },
  low:      { text: 'text-emerald-400', dot: 'bg-emerald-500', border: 'border-emerald-500/30', bg: 'bg-emerald-500/5'  },
  mild:     { text: 'text-yellow-400',  dot: 'bg-yellow-500',  border: 'border-yellow-500/30',  bg: 'bg-yellow-500/5'   },
  moderate: { text: 'text-orange-400',  dot: 'bg-orange-500',  border: 'border-orange-500/30',  bg: 'bg-orange-500/5'   },
  severe:   { text: 'text-red-400',     dot: 'bg-red-500',     border: 'border-red-500/30',     bg: 'bg-red-500/5'      },
  high:     { text: 'text-red-400',     dot: 'bg-red-500',     border: 'border-red-500/30',     bg: 'bg-red-500/5'      },
};
const getRisk = (cls = '') => RISK_MAP[cls.toLowerCase()] || { text: 'text-neutral-400', dot: 'bg-neutral-500', border: 'border-neutral-700', bg: 'bg-neutral-800' };

const formatFieldName = (key) => ({
  name: 'Full Name', age: 'Age', gender: 'Gender', height: 'Height',
  weight: 'Weight', bloodType: 'Blood Type', conditions: 'Health Conditions',
  allergies: 'Allergies', smokingStatus: 'Smoking Status',
  alcoholConsumption: 'Alcohol Consumption', exerciseFrequency: 'Exercise Frequency',
}[key] || key.replace(/([A-Z])/g, ' $1').replace(/^\w/, c => c.toUpperCase()));

const getNutritionalInfo = (foodName = '') => {
  const db = {
    'paneer tikka':  { calories: '320 kcal/100g', protein: '25g', carbs: '8g',  fat: '22g', benefits: ['High in protein', 'Rich in calcium'], concerns: ['High in saturated fat'] },
    'butter chicken':{ calories: '350 kcal/100g', protein: '20g', carbs: '12g', fat: '25g', benefits: ['Good protein source'], concerns: ['High in calories'] },
    'biryani':       { calories: '280 kcal/100g', protein: '15g', carbs: '45g', fat: '8g',  benefits: ['Complete meal', 'Energy rich'], concerns: ['High in carbs'] },
    'dal makhani':   { calories: '200 kcal/100g', protein: '12g', carbs: '25g', fat: '6g',  benefits: ['High in fiber', 'Plant-based protein'], concerns: ['May cause gas'] },
    'roti':          { calories: '120 kcal/piece', protein: '4g',  carbs: '22g', fat: '2g',  benefits: ['Whole grain', 'High in fiber'], concerns: ['Gluten content'] },
    'rice':          { calories: '130 kcal/100g', protein: '2.7g',carbs: '28g', fat: '0.3g',benefits: ['Quick energy', 'Gluten-free'], concerns: ['High glycemic index'] },
    'samosa':        { calories: '260 kcal/piece', protein: '4g',  carbs: '30g', fat: '14g', benefits: ['Contains vegetables'], concerns: ['Deep fried', 'High calories'] },
  };
  const key = Object.keys(db).find(k => foodName.toLowerCase().includes(k));
  return db[key] || { calories: 'Varies', protein: 'Moderate', carbs: 'Varies', fat: 'Varies', benefits: ['Provides nutrients'], concerns: ['Practice moderation'] };
};

const getAltIcon = (alt = '') => {
  const icons = { tofu: <Carrot className="w-4 h-4"/>, quinoa: <Apple className="w-4 h-4"/>, lentils: <Heart className="w-4 h-4"/> };
  return icons[alt.toLowerCase()] || <CheckCircle className="w-4 h-4"/>;
};

/* ─────────────────────────────────────────
   Allergen Normalization
───────────────────────────────────────── */
const normalizeAllergy = (a) => {
  if (!a) return '';
  return a.toLowerCase().trim().replace(/\s+/g, ' ');
};

/* ─────────────────────────────────────────
   Sub-components
───────────────────────────────────────── */
function StatCard({ label, value, icon: Icon, accent }) {
  const colors = {
    gold:    { bar: 'bg-yellow-500', iconBg: 'bg-yellow-500/10', iconColor: 'text-yellow-400' },
    emerald: { bar: 'bg-emerald-500', iconBg: 'bg-emerald-500/10', iconColor: 'text-emerald-400' },
    red:     { bar: 'bg-red-500',    iconBg: 'bg-red-500/10',    iconColor: 'text-red-400'    },
  }[accent] || {};
  return (
    <div className="relative bg-neutral-900 border border-neutral-800 rounded overflow-hidden group transition-all duration-200 hover:border-yellow-500/30 hover:shadow-lg hover:shadow-black/40 p-6">
      <span className={`absolute left-0 top-0 bottom-0 w-0.5 ${colors.bar}`} />
      <p className="text-[11px] font-medium tracking-[0.15em] uppercase text-neutral-500 mb-2">{label}</p>
      <p className="text-3xl font-bold text-white mb-4">{value}</p>
      <div className={`w-8 h-8 rounded ${colors.iconBg} ${colors.iconColor} flex items-center justify-center`}>
        <Icon className="w-4 h-4" />
      </div>
    </div>
  );
}

function SectionCard({ title, icon: Icon, iconColor = 'text-yellow-400', iconBg = 'bg-yellow-500/10', children, className = '' }) {
  return (
    <div className={`bg-neutral-900 border border-neutral-800 rounded p-6 ${className}`}>
      <div className="flex items-center gap-2.5 mb-5">
        <div className={`w-8 h-8 rounded ${iconBg} ${iconColor} flex items-center justify-center shrink-0`}>
          <Icon className="w-4 h-4" />
        </div>
        <h2 className="text-base font-bold text-white tracking-tight">{title}</h2>
      </div>
      {children}
    </div>
  );
}

function InfoRow({ label, value, valueClass = 'text-white' }) {
  return (
    <div className="flex items-center justify-between px-4 py-3 bg-neutral-950 border border-neutral-800 rounded">
      <span className="text-xs text-neutral-500 font-medium tracking-wide">{label}</span>
      <span className={`text-sm font-semibold ${valueClass}`}>{value}</span>
    </div>
  );
}

/* ─────────────────────────────────────────
   Main Component
───────────────────────────────────────── */
const Prediction = () => {
  const [foodName, setFoodName]       = useState('');
  const [foodFile, setFoodFile]       = useState(null);
  const [foodImage, setFoodImage]     = useState(null);
  const [result, setResult]           = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [userName, setUserName]       = useState('User');
  const [userEmail, setUserEmail]     = useState('');
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showAIChat, setShowAIChat]   = useState(false);
  const [aiMessage, setAiMessage]     = useState('');
  const [isAILoading, setIsAILoading] = useState(false);
  const [chatMessages, setChatMessages] = useState([
    { type: 'ai', text: "Hi! I'm your AI food safety assistant. Ask me about any food or ingredient." }
  ]);
  const chatEndRef = useRef(null);

  const [healthProfile, setHealthProfile] = useState({
    name: '', age: '', gender: '', height: '', weight: '',
    bloodType: '', conditions: '', allergies: [],
    smokingStatus: '', alcoholConsumption: '', exerciseFrequency: ''
  });

  const apiKey = process.env.REACT_APP_GEMINI_API_KEY;
  const genAI  = apiKey ? new GoogleGenerativeAI(apiKey) : null;

  /* ── Fetch user ── */
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const u = JSON.parse(storedUser);
        setUserName(u.name || 'User');
        setUserEmail(u.email || '');
        setHealthProfile(p => ({ ...p, name: u.name || '' }));
      } catch {}
    }
    const token = localStorage.getItem('token');
    if (token) {
      fetch('http://localhost:5000/api/user/profile', { headers: { Authorization: `Bearer ${token}` } })
        .then(r => r.ok ? r.json() : null)
        .then(data => {
          if (!data) return;
          const name = data.user?.name || data.name || 'User';
          setUserName(name);
          setUserEmail(data.user?.email || data.email || '');
          setHealthProfile(p => ({ ...p, name }));
          localStorage.setItem('user', JSON.stringify({ name, email: data.user?.email || data.email }));
        })
        .catch(() => {});
    }
  }, []);

  /* ── Fetch health profile data ── */
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;

    fetch('http://localhost:5000/api/health-profile/me', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (!data?.data) return;
        const profile = data.data;
        
        setHealthProfile(p => ({
          ...p,
          name: profile.basicInfo?.name || p.name,
          age: profile.basicInfo?.age || '',
          gender: profile.basicInfo?.gender || '',
          height: profile.basicInfo?.height || '',
          weight: profile.basicInfo?.weight || '',
          bloodType: profile.basicInfo?.bloodType || '',
          conditions: profile.medicalHistory?.conditions?.join(', ') || '',
          allergies: Array.isArray(profile.allergies) ? profile.allergies : [],
          smokingStatus: profile.lifestyle?.smokingStatus || '',
          alcoholConsumption: profile.lifestyle?.alcoholConsumption || '',
          exerciseFrequency: profile.lifestyle?.exerciseFrequency || ''
        }));
      })
      .catch(() => {});
  }, []);

  /* ── Auto scroll chat ── */
  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [chatMessages]);

  const handleImageChange = e => {
    const file = e.target.files[0];
    if (!file) return;
    setFoodFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setFoodImage(reader.result);
    reader.readAsDataURL(file);
  };

  const handleHealthChange = e => {
    const { name, value } = e.target;
    setHealthProfile(p => ({ ...p, [name]: value }));
  };

  const handleAllergyChange = e => {
    const { value, checked } = e.target;
    setHealthProfile(prev => {
      let updated = Array.isArray(prev.allergies) ? [...prev.allergies] : [];
      if (checked) {
        if (!updated.includes(value)) {
          updated.push(value);
        }
      } else {
        updated = updated.filter(a => a !== value);
      }
      return { ...prev, allergies: updated };
    });
  };

  const handleLogout = () => { localStorage.clear(); window.location.href = '/'; };

  /* ── Analysis ── */
  const handleProcess = async () => {
    if (!foodName && !foodFile) { alert('Please enter a food name or upload an image.'); return; }
    setIsProcessing(true);
    setResult(null);
    try {
      // Ensure allergies is always an array
      const allergyList = Array.isArray(healthProfile.allergies)
        ? healthProfile.allergies
        : [];
      
      console.log('[FRONTEND DEBUG] Allergies from profile:', healthProfile.allergies);
      console.log('[FRONTEND DEBUG] Normalized allergies:', allergyList);
      
      const userProfileForAnalysis = {
        allergies: allergyList,
        conditions: healthProfile.conditions ? healthProfile.conditions.split(',').map(c => c.trim()).filter(Boolean) : [],
        age: healthProfile.age, bloodType: healthProfile.bloodType
      };
      
      console.log('[FRONTEND DEBUG] Sending to backend:', userProfileForAnalysis);

      let apiResponse;
      let ocrIngredientsText = null;
      
      if (foodFile) {
        const formData = new FormData();
        formData.append('image', foodFile);
        formData.append('userProfile', JSON.stringify(userProfileForAnalysis));
        
        // Optional: Extract text from image for ingredient detection
        // This can be enhanced with Tesseract.js or similar for production OCR
        // formData.append('ocrIngredients', ocrIngredientsText);
        
        const r = await fetch('http://localhost:5000/api/scan', { method: 'POST', body: formData });
        if (!r.ok) throw new Error((await r.json()).error || 'Image analysis failed');
        apiResponse = await r.json();
      } else {
        const r = await fetch('http://localhost:5000/api/scan', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ foodName, userProfile: userProfileForAnalysis })
        });
        if (!r.ok) throw new Error((await r.json()).error || 'Analysis failed');
        apiResponse = await r.json();
      }

      // CRITICAL: Extract data from backend response
      // Backend returns { success: true, data: {...} }
      const backendResult = apiResponse?.data;
      if (!backendResult) {
        throw new Error('Invalid response format from backend');
      }

      console.log('[FRONTEND DEBUG] Raw backend response:', backendResult);

      // Transform backend response structure to match frontend expectations
      const res = {
        food: backendResult.safetyOverview?.foodItem || 'Unknown Food',
        risk: {
          classification: backendResult.safetyOverview?.riskLevel || 'Unknown',
          score: backendResult.safetyOverview?.prisaScore ?? 0,
          canEat: backendResult.safetyOverview?.canEat ?? true,
          riskFactors: []
        },
        safetyStatus: backendResult.safetyOverview?.safetyStatus || 'Unknown Status',
        matchedAllergens: backendResult.safetyOverview?.matchedAllergens || [],
        detectedAllergens: backendResult.safetyOverview?.detectedAllergens || 'None',
        recommendations: []
      };

      // HARD OVERRIDE: If backend says canEat=false, force all danger signals
      if (res.risk.canEat === false) {
        res.risk.classification = 'High';
        res.safetyStatus = '✗ Avoid Recommended';
      }

      // Map nutritional info from backend to frontend format
      if (backendResult.nutritionalInfo?.nutrients) {
        const nutrients = backendResult.nutritionalInfo.nutrients;
        
        // Helper to parse nutrient values (handle both "123.45 kcal" and 123.45 formats)
        const parseNutrient = (val) => {
          if (!val) return null;
          const num = typeof val === 'string' ? parseFloat(val) : val;
          return isNaN(num) ? null : num;
        };
        
        const calories = parseNutrient(nutrients.calories);
        const protein = parseNutrient(nutrients.protein);
        const carbs = parseNutrient(nutrients.carbohydrates);
        const fat = parseNutrient(nutrients.fat);
        const fiber = parseNutrient(nutrients.fiber);
        const sugar = parseNutrient(nutrients.sugar);
        
        res.nutritionalInfo = {
          calories: calories ? `${Math.round(calories)} kcal` : 'Varies',
          protein: protein ? `${Math.round(protein)}g` : 'Varies',
          carbs: carbs ? `${Math.round(carbs)}g` : 'Varies',
          fat: fat ? `${Math.round(fat)}g` : 'Varies',
          benefits: [
            fiber && fiber > 2 ? `High in fiber (${Math.round(fiber)}g)` : null,
            protein && protein > 8 ? `Good protein source (${Math.round(protein)}g)` : null
          ].filter(Boolean),
          concerns: [
            fat && fat > 15 ? `High in fat (${Math.round(fat)}g)` : null,
            sugar && sugar > 5 ? `Contains sugar (${Math.round(sugar)}g)` : null
          ].filter(Boolean)
        };
      } else {
        res.nutritionalInfo = getNutritionalInfo(res.food);
      }
      
      // Map safe alternatives from array of strings to array of objects
      if (backendResult.safeAlternatives?.length > 0) {
        res.safeAlternatives = backendResult.safeAlternatives.map(alt => ({
          name: alt,
          icon: getAltIcon(alt)
        }));
      } else {
        res.safeAlternatives = [];
      }
      
      console.log('[FRONTEND DEBUG] Transformed result:', res);
      setResult(res);
    } catch (err) {
      setResult({ error: err.message || 'Analysis failed.', risk: { classification: 'Unknown', score: 0, canEat: false } });
    } finally {
      setIsProcessing(false);
    }
  };

  /* ── AI Chat ── */
  const handleSendMessage = async () => {
    if (!aiMessage.trim() || !genAI) return;
    const userMsg = aiMessage;
    setChatMessages(p => [...p, { type: 'user', text: userMsg }]);
    setAiMessage('');
    setIsAILoading(true);
    try {
      const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
      const prompt = `You are a food safety AI assistant. User profile: Name: ${healthProfile.name}, Age: ${healthProfile.age}, Conditions: ${healthProfile.conditions || 'None'}, Allergies: ${healthProfile.allergies || 'None'}. User: ${userMsg}. Respond concisely and practically (under 200 words). Only answer food/health questions.`;
      const r = await model.generateContent(prompt);
      setChatMessages(p => [...p, { type: 'ai', text: r.response.text() }]);
    } catch (err) {
      setChatMessages(p => [...p, { type: 'ai', text: `Sorry, I'm having trouble right now. Please try again.` }]);
    } finally {
      setIsAILoading(false);
    }
  };

  const risk = result?.risk?.canEat === false 
    ? getRisk('high')  // FORCE High when canEat is false
    : getRisk(result?.risk?.classification);

  /* ─────────────────────────────────────────
     Render
  ───────────────────────────────────────── */
  return (
    <div className="min-h-screen bg-neutral-950 text-white">

      {/* ── AI Banner ── */}
     

      {/* ── Header ── */}
       <Navbar />

      {/* ── Main ── */}
      <main className="max-w-6xl mx-auto px-6 py-10 space-y-8">

        {/* Page title */}
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-yellow-500 mb-1">Dashboard</p>
          <h1 className="text-3xl font-bold text-white">
            Welcome back, <span className="text-yellow-400">{userName.split(' ')[0]}</span>
          </h1>
          <p className="text-sm text-neutral-500 mt-1 font-light">Analyze your food and track your health with AI-powered insights.</p>
        </div>



        {/* Main grid */}
        <div className="grid lg:grid-cols-1 gap-6">

          {/* ── Food Analysis ── */}
          <SectionCard
            title="Food Analysis"
            icon={Camera}
            iconColor="text-yellow-400"
            iconBg="bg-yellow-500/10"
            className="lg:col-span-1"
          >
            <div className="space-y-5">

              {/* Food name */}
              <div>
                <label className="block text-[10px] font-semibold tracking-[0.15em] uppercase text-neutral-500 mb-1.5">
                  Food Name
                </label>
                <input
                  type="text"
                  value={foodName}
                  onChange={e => setFoodName(e.target.value)}
                  placeholder="e.g., Paneer Tikka, Biryani, Butter Chicken"
                  className="w-full px-4 py-3 bg-neutral-950 border border-neutral-800 rounded text-white placeholder-neutral-700 outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500/20 transition-all"
                />
              </div>

              {/* Image upload */}
              <div>
                <label className="block text-[10px] font-semibold tracking-[0.15em] uppercase text-neutral-500 mb-1.5">
                  Upload Food Image
                </label>
                <div className="relative">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  />
                  <div className="border border-dashed border-neutral-700 rounded p-8 text-center hover:border-yellow-500/50 hover:bg-yellow-500/[0.02] transition-all cursor-pointer">
                    <div className="w-12 h-12 bg-yellow-500/10 rounded flex items-center justify-center mx-auto mb-3">
                      <Upload className="w-5 h-5 text-yellow-400" />
                    </div>
                    <p className="text-sm text-neutral-400 font-medium">Click to upload or drag and drop</p>
                    <p className="text-xs text-neutral-600 mt-1">PNG, JPG up to 10MB</p>
                  </div>
                </div>

                {foodImage && (
                  <div className="mt-4 flex items-center gap-3">
                    <img src={foodImage} alt="Preview" className="w-20 h-20 object-cover rounded border border-neutral-700" />
                    <div>
                      <p className="text-xs text-emerald-400 font-medium flex items-center gap-1">
                        <CheckCircle className="w-3.5 h-3.5" /> Image ready
                      </p>
                      <p className="text-xs text-neutral-600 mt-1">{foodFile?.name}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Analyze button */}
              <button
                onClick={handleProcess}
                disabled={isProcessing}
                className="w-full flex items-center justify-center gap-2 py-3.5 bg-yellow-500 hover:bg-yellow-400 disabled:bg-yellow-500/40 disabled:cursor-not-allowed text-neutral-950 font-bold text-sm tracking-widest uppercase rounded transition-all"
              >
                {isProcessing ? (
                  <>
                    <div className="w-4 h-4 border-2 border-neutral-950 border-t-transparent rounded-full animate-spin" />
                    Analyzing…
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Analyze Food Safety
                  </>
                )}
              </button>
            </div>
          </SectionCard>
        </div>

        {/* ── Results ── */}
        {result && (
          <div className="bg-neutral-900 border border-neutral-800 rounded p-8 space-y-6">

            {/* Result header */}
            <div className="flex items-center gap-3 pb-5 border-b border-neutral-800">
              <div className="w-8 h-8 bg-neutral-800 rounded flex items-center justify-center">
                <Shield className="w-4 h-4 text-yellow-400" />
              </div>
              <h3 className="text-lg font-bold text-white">AI Analysis Results</h3>
            </div>

            {result.error ? (
              <div className="flex items-center gap-3 px-4 py-3 bg-red-500/5 border border-red-500/30 rounded text-red-400 text-sm">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                {result.error}
              </div>
            ) : (
              <div className="grid lg:grid-cols-2 gap-6">

                {/* Left – Safety overview */}
                <div className="space-y-4">
                  <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-yellow-500">Safety Overview</p>

                  <div className="space-y-2">
                    <InfoRow label="Food Item"     value={result.food || 'N/A'} />
                    <InfoRow
                      label="Risk Level"
                      value={
                        <span className={`flex items-center gap-2 ${risk.text}`}>
                          <span className={`w-2 h-2 rounded-full ${risk.dot}`} />
                          {result.risk?.canEat === false ? 'High' : result.risk?.classification || 'N/A'}
                        </span>
                      }
                      valueClass=""
                    />
                    <InfoRow label="PRISA Score"   value={`${result.risk?.score ?? 'N/A'} / 100`} />
                    <InfoRow
                      label="Safety Status"
                      value={result.risk?.canEat === false ? '✗ Avoid Recommended' : result.safetyStatus}
                      valueClass={result.risk?.canEat === false ? 'text-red-400' : result.risk?.canEat ? 'text-emerald-400' : 'text-neutral-400'}
                    />
                  </div>

                  {/* Matched Allergens (CRITICAL - User's allergies that matched detected ingredients) */}
                  {result.matchedAllergens && result.matchedAllergens.length > 0 && (
                    <div className="px-4 py-3 rounded border border-red-500/30 bg-red-500/5">
                      <p className="text-[10px] font-semibold tracking-[0.15em] uppercase text-red-400 mb-2">⚠️ CRITICAL: Matched Allergies</p>
                      <ul className="space-y-1.5">
                        {result.matchedAllergens.map((allergen, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-red-300 font-medium">
                            <span className="w-2 h-2 rounded-full bg-red-500 mt-1.5 shrink-0" />
                            <span>
                              Allergic to: <strong>{allergen}</strong>
                              {result.matchedIngredients?.[i] && ` (Found: ${result.matchedIngredients[i]})`}
                            </span>
                          </li>
                        ))}
                      </ul>
                      {result.matchReason && (
                        <p className="text-xs text-red-200 mt-2 pt-2 border-t border-red-500/20">{result.matchReason}</p>
                      )}
                    </div>
                  )}

                  {/* Detected Allergens */}
                  {result.detectedAllergens && result.detectedAllergens !== 'None' && (
                    <div className={`px-4 py-3 rounded border ${getRisk('mild').border} ${getRisk('mild').bg}`}>
                      <p className="text-[10px] font-semibold tracking-[0.15em] uppercase text-yellow-500 mb-1">Allergens Detected in Food</p>
                      <p className="text-sm text-yellow-300">{result.detectedAllergens}</p>
                    </div>
                  )}

                  {/* Risk factors */}
                  {result.risk?.riskFactors?.length > 0 && (
                    <div>
                      <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-red-400 mb-2">Risk Factors</p>
                      <ul className="space-y-1.5">
                        {result.risk.riskFactors.map((f, i) => (
                          <li key={i} className="flex items-start gap-2 text-xs text-neutral-400 px-3 py-2 bg-neutral-950 border border-neutral-800 rounded">
                            <span className="w-1 h-1 rounded-full bg-red-500 mt-1.5 shrink-0" />
                            {f}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Right – Nutrition + Alternatives */}
                <div className="space-y-4">

                  {/* Nutrition */}
                  {result.nutritionalInfo && (
                    <div>
                      <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-yellow-500 mb-3">Nutritional Info</p>
                      <div className="grid grid-cols-2 gap-2 mb-3">
                        {['calories','protein','carbs','fat'].map(k => (
                          <div key={k} className="px-3 py-2 bg-neutral-950 border border-neutral-800 rounded">
                            <span className="text-[10px] uppercase tracking-wide text-neutral-600">{k} </span>
                            <span className="text-xs font-semibold text-white">{result.nutritionalInfo[k]}</span>
                          </div>
                        ))}
                      </div>

                      {result.nutritionalInfo.benefits?.length > 0 && (
                        <div className="mb-3">
                          <p className="text-[10px] uppercase tracking-wide text-emerald-500 mb-1.5">Benefits</p>
                          <ul className="space-y-1">
                            {result.nutritionalInfo.benefits.map((b, i) => (
                              <li key={i} className="flex items-start gap-2 text-xs text-neutral-400">
                                <span className="w-1 h-1 rounded-full bg-emerald-500 mt-1.5 shrink-0" />{b}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {result.nutritionalInfo.concerns?.length > 0 && (
                        <div>
                          <p className="text-[10px] uppercase tracking-wide text-yellow-500 mb-1.5">Considerations</p>
                          <ul className="space-y-1">
                            {result.nutritionalInfo.concerns.map((c, i) => (
                              <li key={i} className="flex items-start gap-2 text-xs text-neutral-400">
                                <span className="w-1 h-1 rounded-full bg-yellow-500 mt-1.5 shrink-0" />{c}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Safe alternatives */}
                  {result.safeAlternatives?.length > 0 && (
                    <div>
                      <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-emerald-400 mb-3">Safe Alternatives</p>
                      <div className="space-y-2">
                        {result.safeAlternatives.map((alt, i) => (
                          <div key={i} className="flex items-center gap-3 px-3 py-2.5 bg-neutral-950 border border-neutral-800 rounded hover:border-emerald-500/30 transition-colors">
                            <div className="w-7 h-7 bg-emerald-500/10 text-emerald-400 rounded flex items-center justify-center shrink-0">
                              {alt.icon}
                            </div>
                            <span className="text-sm text-neutral-300 font-medium">{alt.name}</span>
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

      {/* ── Footer ── */}
      <footer className="border-t border-neutral-900 mt-16 py-6 px-8 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-6 h-6 bg-yellow-500 rounded flex items-center justify-center">
            <ShieldCheck className="w-3.5 h-3.5 text-neutral-950" />
          </div>
          <span className="text-sm text-neutral-500 font-medium">SafeEats AI</span>
        </div>
        <p className="text-xs text-neutral-700">&copy; 2025 SafeEats · AI-Powered Food Safety Analysis</p>
      </footer>

      {/* ── Floating AI Chat ── */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">

        {showAIChat && (
          <div className="w-80 bg-neutral-900 border border-neutral-800 rounded shadow-2xl shadow-black/60 flex flex-col overflow-hidden"
            style={{ height: '460px' }}>

            {/* Chat header */}
            <div className="flex items-center justify-between px-4 py-3 bg-neutral-950 border-b border-neutral-800">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 bg-yellow-500/10 rounded flex items-center justify-center">
                  <Sparkles className="w-3.5 h-3.5 text-yellow-400" />
                </div>
                <div>
                  <p className="text-xs font-bold text-white">AI Assistant</p>
                  <p className="text-[10px] text-neutral-600">Gemini-powered</p>
                </div>
              </div>
              <button
                onClick={() => setShowAIChat(false)}
                className="p-1 text-neutral-500 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-3 space-y-3">
              {chatMessages.map((msg, i) => (
                <div key={i} className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] px-3 py-2 rounded text-xs leading-relaxed ${
                    msg.type === 'user'
                      ? 'bg-yellow-500 text-neutral-950 font-medium'
                      : 'bg-neutral-800 border border-neutral-700 text-neutral-300'
                  }`}>
                    {msg.text}
                  </div>
                </div>
              ))}
              {isAILoading && (
                <div className="flex justify-start">
                  <div className="flex gap-1 px-3 py-2 bg-neutral-800 border border-neutral-700 rounded">
                    {[0,1,2].map(i => (
                      <span key={i} className="w-1.5 h-1.5 rounded-full bg-yellow-500 animate-bounce"
                        style={{ animationDelay: `${i * 0.15}s` }} />
                    ))}
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Input */}
            <div className="px-3 py-3 border-t border-neutral-800 flex gap-2">
              <input
                type="text"
                value={aiMessage}
                onChange={e => setAiMessage(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSendMessage()}
                placeholder="Ask about food safety…"
                disabled={isAILoading}
                className="flex-1 px-3 py-2 bg-neutral-950 border border-neutral-800 rounded text-xs text-white placeholder-neutral-700 outline-none focus:border-yellow-500 transition-all"
              />
              <button
                onClick={handleSendMessage}
                disabled={isAILoading || !aiMessage.trim()}
                className="p-2 bg-yellow-500 hover:bg-yellow-400 disabled:opacity-40 disabled:cursor-not-allowed text-neutral-950 rounded transition-all"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Toggle button */}
        <button
          onClick={() => setShowAIChat(!showAIChat)}
          className="relative w-12 h-12 bg-yellow-500 hover:bg-yellow-400 text-neutral-950 rounded-full flex items-center justify-center shadow-lg shadow-yellow-500/20 transition-all hover:scale-105"
        >
          {showAIChat ? <X className="w-5 h-5" /> : <MessageCircle className="w-5 h-5" />}
          {!showAIChat && (
            <span className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-emerald-500 border-2 border-neutral-950 rounded-full" />
          )}
        </button>
      </div>
    </div>
  );
};

export default Prediction;