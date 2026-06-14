# Routing Fix - Verification Checklist

## 🔍 Files Changed (Total: 8)

### Backend (3 files)

#### ✅ 1. back-end/models/User.js
- [ ] Added `profileCompleted` field (lines after `dietRestrictions`)
- [ ] Field type: `Boolean`
- [ ] Default value: `false`
- [ ] Before `isActive` field

**Verify:**
```bash
grep -n "profileCompleted" back-end/models/User.js
# Should show the new field
```

---

#### ✅ 2. back-end/routes/auth.js
- [ ] Updated `/register` endpoint to return `profileCompleted: false`
- [ ] Updated `/login` endpoint to return `user.profileCompleted` from database
- [ ] Updated Google OAuth callback to use `profileCompleted` parameter
- [ ] Updated GitHub OAuth callback to use `profileCompleted` parameter
- [ ] OAuth callbacks now include `id` in URL parameter

**Verify register response format:**
```json
{
  "token": "...",
  "user": {
    "id": "...",
    "name": "...",
    "email": "...",
    "profileCompleted": false
  }
}
```

**Verify login response format:**
```json
{
  "token": "...",
  "user": {
    "id": "...",
    "name": "...",
    "email": "...",
    "profileCompleted": true/false
  }
}
```

---

#### ✅ 3. back-end/routes/healthProfile.js
- [ ] Updated POST route to set `profileCompleted: true` on User model
- [ ] Returns `profileCompleted: true` in response

**Verify the update line:**
```javascript
await User.findByIdAndUpdate(userId, { 
  healthProfile: savedProfile._id,
  profileCompleted: true
});
```

---

### Frontend (5 files)

#### ✅ 4. front-side/src/pages/index.jsx
- [ ] Login handler stores `profileCompleted` in localStorage
- [ ] Routing logic checks `data.user?.profileCompleted`
- [ ] New users go to `/health-profile`
- [ ] Existing users with profile go to `/predict`
- [ ] Existing users without profile go to `/health-profile`
- [ ] Admin users go to `/admin/dashboard`

**Verify localStorage keys:**
```javascript
localStorage.getItem("profileCompleted")  // "true" or "false"
JSON.parse(localStorage.getItem("user")).profileCompleted  // true/false
```

---

#### ✅ 5. front-side/src/pages/HealthProfile.jsx
- [ ] `handleSubmit` makes POST request to `/api/health-profile`
- [ ] Includes Authorization header with Bearer token
- [ ] Sends complete profile data
- [ ] Updates localStorage after success
- [ ] Sets `profileCompleted: "true"`
- [ ] Redirects to `/predict` after 2 second delay

**Verify API call:**
```javascript
fetch("http://localhost:5000/api/health-profile", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${token}`
  },
  body: JSON.stringify({ /* profile data */ })
})
```

---

#### ✅ 6. front-side/src/pages/OAuthSuccess.jsx
- [ ] Reads `profileCompleted` parameter from URL
- [ ] Stores `profileCompleted` in localStorage
- [ ] Routes based on `profileCompleted` status
- [ ] Parameter changed from `hasCompletedProfile` to `profileCompleted`

**Verify URL parameter:**
```
http://localhost:3000/oauth-success?
  token=...
  &id=...
  &name=...
  &email=...
  &profileCompleted=true/false
```

---

#### ✅ 7. front-side/src/App.js
- [ ] Imported `Userdashboard` component
- [ ] Added `/dashboard` route
- [ ] Route protected by `ProfileProtectedRoute`
- [ ] `/predict` route still exists and protected

**Verify imports:**
```javascript
import Userdashboard from './pages/Userdashboard';
```

**Verify routes:**
```javascript
<Route path="/dashboard" element={<ProfileProtectedRoute>...</ProfileProtectedRoute>} />
<Route path="/predict" element={<ProfileProtectedRoute>...</ProfileProtectedRoute>} />
```

---

#### ✅ 8. front-side/src/components/ProfileProtectedRoute.jsx
- [ ] Already checks `profileCompleted === 'true'` in localStorage
- [ ] No changes needed (verify it exists)

**Verify content:**
```javascript
const profileCompleted = localStorage.getItem('profileCompleted') === 'true';
if (!profileCompleted) {
  return <Navigate to="/health-profile" replace />;
}
```

---

## 🧪 Testing Scenarios

### Scenario 1: New User Registration
- [ ] Go to `/`
- [ ] Switch to Register mode
- [ ] Fill in form (name, email, password)
- [ ] Click Register
- [ ] Should redirect to `/health-profile`
- [ ] Check localStorage: `profileCompleted` should be `"false"`

---

### Scenario 2: Fill Health Profile
- [ ] On `/health-profile` page
- [ ] Fill out all required fields
- [ ] Click Submit button
- [ ] Should show success message
- [ ] Should redirect to `/predict` after 2 seconds
- [ ] Check localStorage: `profileCompleted` should be `"true"`
- [ ] Backend should have created HealthProfile and set User.profileCompleted=true

---

### Scenario 3: Login with Complete Profile
- [ ] Logout (clear localStorage)
- [ ] Go to `/`
- [ ] Switch to Login mode
- [ ] Enter credentials for user with completed profile
- [ ] Should redirect to `/predict` (or `/dashboard`)
- [ ] Check API response: `user.profileCompleted` should be `true`

---

### Scenario 4: Login with Incomplete Profile
- [ ] Logout (clear localStorage)
- [ ] Register new account
- [ ] Don't complete health profile, just logout
- [ ] Login again with same credentials
- [ ] Should redirect to `/health-profile`
- [ ] Check API response: `user.profileCompleted` should be `false`

---

### Scenario 5: Direct Access Protected Routes
- [ ] Without token: Try `/predict` → Should redirect to `/`
- [ ] With token, profile incomplete: Try `/predict` → Should redirect to `/health-profile`
- [ ] With token, profile complete: Try `/predict` → Should allow access

---

### Scenario 6: OAuth (Google/GitHub)
- [ ] Click "Sign in with Google" (or GitHub)
- [ ] Complete authentication
- [ ] Should redirect to `/oauth-success` with URL parameters
- [ ] Should parse `profileCompleted` from URL
- [ ] If first time: go to `/health-profile`
- [ ] If returning: go to `/predict`

---

### Scenario 7: Page Refresh
- [ ] Login successfully
- [ ] Let localStorage populate
- [ ] Refresh page (F5)
- [ ] Should stay on same page (if allowed by ProfileProtectedRoute)
- [ ] Should not redirect

---

### Scenario 8: Update Profile After Completion
- [ ] User with complete profile visits `/health-profile`
- [ ] Should be allowed (only /predict is restricted)
- [ ] Can update profile
- [ ] profileCompleted should remain true

---

## 🔧 Database Verification

### Connect to MongoDB

```bash
# Using MongoDB shell
mongosh

# Select database
use allergen_database

# Verify User schema
db.users.findOne({ email: "test@example.com" }, { profileCompleted: 1 })

# Should return:
# { _id: ObjectId(...), profileCompleted: true/false }

# Verify HealthProfile exists
db.healthprofiles.findOne({ userId: ObjectId("...") })
```

---

## 🐛 Debug Commands

### Frontend (Browser Console)
```javascript
// Check stored profile status
console.log('Token:', localStorage.getItem('token'));
console.log('ProfileCompleted:', localStorage.getItem('profileCompleted'));
console.log('User:', JSON.parse(localStorage.getItem('user')));

// Manually clear localStorage
localStorage.clear();

// Manually set status
localStorage.setItem('profileCompleted', 'true');
```

### Backend (Terminal)
```bash
# Check if routes are working
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'

# Should return profileCompleted in user object
```

---

## ✅ Final Verification

### All Backend Changes
- [ ] User model has `profileCompleted` field with `default: false`
- [ ] Login return includes `user.profileCompleted`
- [ ] Register return includes `profileCompleted: false`
- [ ] Health profile save sets `User.profileCompleted = true`
- [ ] OAuth callbacks pass `profileCompleted` to frontend

### All Frontend Changes
- [ ] Login handler stores `profileCompleted` in localStorage
- [ ] HealthProfile.jsx makes API call (not just localStorage)
- [ ] Routing logic checks `profileCompleted` correctly
- [ ] Protected routes prevent unauthorized access
- [ ] OAuthSuccess handles `profileCompleted` parameter
- [ ] Dashboard route added to App.js

### No UI Changes
- [ ] All styling/layout remains the same
- [ ] Only routing behavior changed ✓
- [ ] Only logic changed ✓

---

## 📋 Deployment Checklist

- [ ] All changes merged to main branch
- [ ] Backend tests pass
- [ ] Frontend tests pass
- [ ] Database migrations run (User model change)
- [ ] Environment variables set (JWT_SECRET, etc.)
- [ ] OAuth callbacks configured (if using OAuth)
- [ ] Clear browser cache before testing
- [ ] Test on mobile device
- [ ] Test in different browsers
- [ ] Monitor backend logs after deployment

---

## 🎯 Success Criteria

✓ New users → `/health-profile`
✓ Users with incomplete profile → `/health-profile`
✓ Users with complete profile → `/predict` or `/dashboard`
✓ Direct access to `/predict` without profile → Redirect to `/health-profile`
✓ Page refresh → Maintains routing state
✓ Logout/login → Correct routing applied
✓ OAuth → Follows same routing rules
✓ No UI changes made
