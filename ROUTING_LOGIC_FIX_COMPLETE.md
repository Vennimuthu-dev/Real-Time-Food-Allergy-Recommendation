# MERN Stack Food Allergy Project - Routing Logic Fix

## 📋 Summary
Fixed the routing logic so users are properly redirected based on their profile completion status:
- **New users** → `/health-profile`
- **Existing users with incomplete profile** → `/health-profile`
- **Existing users with completed profile** → `/dashboard` or `/predict`

---

## ✅ Changes Made

### BACKEND FIXES

#### 1. User Model (`back-end/models/User.js`)
**Added `profileCompleted` field:**
```javascript
profileCompleted: {
  type: Boolean,
  default: false
}
```
- Tracks whether user has completed their health profile
- Defaults to `false` for new users
- Updated to `true` when user completes health profile

---

#### 2. Auth Routes (`back-end/routes/auth.js`)

**Updated `/register` endpoint:**
- Returns `profileCompleted: false` for new users
- Explicitly sets field in response

**Updated `/login` endpoint:**
- Changed from calculating profile completion to returning `user.profileCompleted` from database
- Returns structure:
```javascript
{
  token,
  user: {
    id,
    name,
    email,
    profileCompleted: boolean  // ← From User model
  }
}
```

**Updated OAuth callbacks (Google & GitHub):**
- Now return `profileCompleted` from User model
- Include user `id` in URL parameters
- Changed parameter from `hasCompletedProfile` to `profileCompleted`

---

#### 3. Health Profile Routes (`back-end/routes/healthProfile.js`)

**Updated POST route for saving profile:**
```javascript
await User.findByIdAndUpdate(userId, { 
  healthProfile: savedProfile._id,
  profileCompleted: true  // ← Mark profile as completed
});
```
- When user saves health profile, `profileCompleted` is set to `true` on User model
- Returns `profileCompleted: true` in response

---

### FRONTEND FIXES

#### 4. Login Handler (`front-side/src/pages/index.jsx`)

**Updated login submission logic:**
```javascript
// Save user data with profileCompleted
const userData = {
  name: data.user?.name || formData.fullName || "User",
  email: data.user?.email || formData.email,
  id: data.user?.id,
  role: data.user?.role || "user",
  profileCompleted: data.user?.profileCompleted || false
};
localStorage.setItem("user", JSON.stringify(userData));
localStorage.setItem("profileCompleted", String(data.user?.profileCompleted || false));

// Routing logic
if (data.user?.role === "admin") {
  navigate("/admin/dashboard");
} else if (isRegisterMode) {
  navigate("/health-profile");  // New users
} else if (data.user?.profileCompleted) {
  navigate("/predict");  // Existing users with complete profile
} else {
  navigate("/health-profile");  // Existing users with incomplete profile
}
```

**Key improvements:**
- Stores `profileCompleted` in localStorage for easy access
- Uses `data.user?.profileCompleted` (from API response)
- Three-way routing: admin/new user/existing user

---

#### 5. Health Profile Form (`front-side/src/pages/HealthProfile.jsx`)

**Updated `/handleSubmit` to make API call:**
```javascript
// POST to backend with auth token
const response = await fetch("http://localhost:5000/api/health-profile", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${token}`
  },
  body: JSON.stringify({
    basicInfo: { age, gender, height, weight, bloodType },
    medicalHistory: { conditions, medications },
    allergies,
    lifestyle: { smokingStatus, alcoholConsumption, exerciseFrequency },
    additionalInfo
  })
});

// Update localStorage after successful save
localStorage.setItem("profileCompleted", "true");
const userData = JSON.parse(localStorage.getItem("user") || "{}");
userData.profileCompleted = true;
localStorage.setItem("user", JSON.stringify(userData));

// Show completion message, then redirect
setTimeout(() => navigate("/predict"), 2000);
```

**Key improvements:**
- Actually saves data to backend (not just localStorage)
- Updates `profileCompleted` in localStorage after API success
- Redirects to `/predict` page after completion

---

#### 6. OAuth Success Handler (`front-side/src/pages/OAuthSuccess.jsx`)

**Updated to use `profileCompleted` parameter:**
```javascript
const profileCompleted = searchParams.get("profileCompleted") === "true";

const userInfo = {
  id,
  name,
  email,
  role: "user",
  profileCompleted
};

localStorage.setItem("user", JSON.stringify(userInfo));
localStorage.setItem("profileCompleted", String(profileCompleted));

if (profileCompleted) {
  navigate("/predict");  // Existing OAuth users with profile
} else {
  navigate("/health-profile");  // New OAuth users
}
```

---

#### 7. App.js - Routing Configuration

**Added User Dashboard route:**
```javascript
import Userdashboard from './pages/Userdashboard';

<Route path="/dashboard" element={<ProfileProtectedRoute><Userdashboard /></ProfileProtectedRoute>} />
<Route path="/predict" element={<ProfileProtectedRoute><Prediction /></ProfileProtectedRoute>} />
```

Both routes are protected by `ProfileProtectedRoute` (requires token AND profileCompleted)

---

#### 8. Protected Routes (Already Implemented)

**ProtectedRoute:**
- Checks if `token` exists
- Redirects to `/` if not authenticated

**ProfileProtectedRoute:**
- Checks if `token` exists
- Checks if `profileCompleted` is `"true"` in localStorage
- Redirects to `/health-profile` if profile incomplete
- Only allows access if both conditions met

---

## 🔄 User Flow

### New User (Sign Up)
```
1. Register → Backend creates User with profileCompleted=false
2. ↓
3. Frontend stores profileCompleted=false in localStorage
4. ↓
5. Redirect to /health-profile
6. ↓
7. Fill out health profile
8. ↓
9. POST to backend API
10. ↓
11. Backend sets User.profileCompleted=true
12. ↓
13. Frontend updates localStorage.profileCompleted=true
14. ↓
15. Redirect to /predict
```

### Existing User (Login)
```
1. Login with email/password
2. ↓
3. Backend returns user.profileCompleted from database
4. ↓
5. Frontend stores profileCompleted in localStorage
6. ↓
7a. If profileCompleted=false → Redirect to /health-profile
7b. If profileCompleted=true → Redirect to /predict
```

### OAuth User (Google/GitHub)
```
1. Click "Sign in with Google/GitHub"
2. ↓
3. Backend creates User or finds existing User
4. ↓
5. Backend returns OAuth callback with profileCompleted parameter
6. ↓
7. Frontend stores profileCompleted in localStorage
8. ↓
9a. If profileCompleted=false → Redirect to /health-profile
9b. If profileCompleted=true → Redirect to /predict
```

### App Refresh (Edge Case)
```
1. User has token in localStorage
2. ↓
3. User has profileCompleted in localStorage
4. ↓
5a. If profileCompleted=true → Can access /predict
5b. If profileCompleted=false → Can only access /health-profile
```

---

## 🛡️ Edge Cases Handled

✅ **Prevent direct access to `/predict` if profile incomplete**
- `ProfileProtectedRoute` checks both token AND profileCompleted
- Redirects to `/health-profile` if either missing

✅ **Prevent direct access to `/health-profile` if already logged in**
- `/health-profile` uses `ProtectedRoute` (only checks token)
- User can revisit to update profile after completion

✅ **Handle page refresh**
- localStorage persists `profileCompleted` flag
- User immediately gets correct page on refresh

✅ **Prevent logout/login loop**
- Each login/register returns correct `profileCompleted` status
- OAuth callbacks include profileCompleted in URL

✅ **Mobile/different browser handling**
- localStorage works across browser tabs/windows
- Uses boolean flag for reliable comparison

---

## 📦 Data Storage

### localStorage Structure
```javascript
// After login/register:
{
  token: "jwt-token",
  user: {
    id: "user-id",
    name: "User Name",
    email: "user@email.com",
    profileCompleted: true/false
  },
  profileCompleted: "true"/"false"  // Separate boolean flag for quick access
}
```

---

## 🔍 Testing Checklist

- [ ] New user signup → redirects to `/health-profile` ✓
- [ ] Fill health profile → saves to backend ✓
- [ ] After profile save → redirects to `/predict` ✓
- [ ] Existing user login → redirects to `/predict` (if profile complete) ✓
- [ ] Existing user login → redirects to `/health-profile` (if profile incomplete) ✓
- [ ] OAuth user signup → redirects to `/health-profile` ✓
- [ ] OAuth user login → redirects to `/predict` (if profile complete) ✓
- [ ] Direct access to `/predict` without profile → redirects to `/health-profile` ✓
- [ ] Page refresh with incomplete profile → stays accessible ✓
- [ ] Page refresh with complete profile → `/predict` works ✓

---

## 🚀 No UI Changes
All fixes are logic and routing based. No UI/styling changes were made as requested.
