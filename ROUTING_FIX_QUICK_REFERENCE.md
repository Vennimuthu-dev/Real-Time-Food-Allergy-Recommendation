# Routing Fix - Quick Reference Guide

## 📂 Files Modified

### Backend (Node.js)

| File | Changes |
|------|---------|
| `back-end/models/User.js` | Added `profileCompleted: Boolean` field |
| `back-end/routes/auth.js` | Updated login, register, OAuth callbacks |
| `back-end/routes/healthProfile.js` | Set `profileCompleted=true` on profile save |

### Frontend (React)

| File | Changes |
|------|---------|
| `front-side/src/pages/index.jsx` | Updated login handler with proper routing |
| `front-side/src/pages/HealthProfile.jsx` | Added API call to save profile |
| `front-side/src/pages/OAuthSuccess.jsx` | Updated OAuth handling |
| `front-side/src/App.js` | Added `/dashboard` route |

---

## 🔑 Key Code Snippets

### Backend Response Format (Login)
```javascript
// Before (WRONG)
{
  token,
  user: { id, name },
  hasCompletedProfile: boolean  // ❌ Wrong field name
}

// After (CORRECT)
{
  token,
  user: { 
    id,
    name,
    email,
    profileCompleted: boolean  // ✅ From User model
  }
}
```

### Frontend Login Handler
```javascript
// Store user data
const userData = {
  name: data.user?.name,
  email: data.user?.email,
  id: data.user?.id,
  profileCompleted: data.user?.profileCompleted
};
localStorage.setItem("user", JSON.stringify(userData));
localStorage.setItem("profileCompleted", String(data.user?.profileCompleted));

// Route based on completion
if (data.user?.profileCompleted) {
  navigate("/predict");
} else {
  navigate("/health-profile");
}
```

### Health Profile Save
```javascript
// Make API call with auth token
const response = await fetch("http://localhost:5000/api/health-profile", {
  method: "POST",
  headers: {
    "Authorization": `Bearer ${token}`
  },
  body: JSON.stringify(profileData)
});

// Update localStorage after success
localStorage.setItem("profileCompleted", "true");
```

### Protected Routes
```javascript
// ProtectedRoute - Check if logged in
const token = localStorage.getItem("token");
if (!token) return <Navigate to="/" />;

// ProfileProtectedRoute - Check if profile complete
const token = localStorage.getItem("token");
const profileCompleted = localStorage.getItem("profileCompleted") === "true";
if (!token || !profileCompleted) return <Navigate to="/health-profile" />;
```

---

## 🧪 Test These Scenarios

1. **New User Path**
   - Register → Should go to `/health-profile`
   - Fill form → Should save to backend
   - Submit → Should redirect to `/predict`

2. **Existing User Path**
   - Login with complete profile → Goes to `/predict`
   - Login with incomplete profile → Goes to `/health-profile`

3. **OAuth Path**
   - Google/GitHub signin → Routes based on profile status

4. **Edge Cases**
   - Try accessing `/predict` directly without profile → Redirects to `/health-profile`
   - Refresh page → Should remember profile status
   - Open in different tab → Should have same profile status

---

## ⚙️ Environment Check

Before testing, ensure:
```
✓ Backend running on http://localhost:5000
✓ Frontend running on http://localhost:3000
✓ MongoDB connected
✓ JWT_SECRET configured
```

---

## 🐛 Debugging Tips

**Check browser console for errors:**
```javascript
console.log(localStorage.getItem("token"));
console.log(localStorage.getItem("profileCompleted"));
console.log(localStorage.getItem("user"));
```

**Check backend logs for API calls:**
```
POST /api/auth/login → Check response profileCompleted
POST /api/health-profile → Check if User.profileCompleted gets set
```

**Check database:**
```javascript
// MongoDB
db.users.findOne({ email: "test@email.com" }, { profileCompleted: 1 })
// Should show: profileCompleted: true/false
```

---

## ✅ Verification Checklist

- [ ] Backend returns `profileCompleted` in login response
- [ ] Health profile save API updates User model
- [ ] Frontend stores `profileCompleted` in localStorage
- [ ] Routing logic checks `profileCompleted` before allowing `/predict` access
- [ ] New users redirected to `/health-profile`
- [ ] Returning users redirected to `/predict` if profile complete
- [ ] OAuth users follow same routing logic
- [ ] No UI changes made
