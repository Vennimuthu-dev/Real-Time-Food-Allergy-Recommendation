# Routing Logic Flow Diagrams

## 🔄 User Registration Flow

```
┌─────────────────────┐
│   Register Page     │
│  (index.jsx)        │
└──────────┬──────────┘
           │
           ↓
┌─────────────────────────────────────┐
│  POST /api/auth/register            │
│  Backend creates User with          │
│  profileCompleted: false            │
└──────────┬──────────────────────────┘
           │
           ↓
┌─────────────────────────────────────┐
│ Frontend stores in localStorage:    │
│ - token                             │
│ - user.profileCompleted = false     │
│ - profileCompleted = "false"        │
└──────────┬──────────────────────────┘
           │
           ↓
       [CHECK]
       profileCompleted?
       /      \
      NO      YES (shouldn't happen for new user)
      │       │
      ↓       ↓
/health-   /predict
profile
```

---

## 🔑 User Login Flow

```
┌─────────────────────┐
│   Login Page        │
│  (index.jsx)        │
└──────────┬──────────┘
           │
           ↓
┌─────────────────────────────────────┐
│  POST /api/auth/login               │
│  Backend queries User model         │
│  Returns user.profileCompleted      │
└──────────┬──────────────────────────┘
           │
           ↓
┌─────────────────────────────────────┐
│ Frontend stores in localStorage:    │
│ - token                             │
│ - user.profileCompleted (from API)  │
│ - profileCompleted = "true"/"false" │
└──────────┬──────────────────────────┘
           │
           ↓
       [CHECK]
    profileCompleted?
       /      \
     YES       NO
      │        │
      ↓        ↓
   /predict  /health-
              profile
```

---

## 💾 Health Profile Completion Flow

```
┌─────────────────────────────┐
│  HealthProfile.jsx          │
│  User fills out form        │
└──────────┬──────────────────┘
           │
           ↓ [Click Submit]
┌─────────────────────────────────────────┐
│  POST /api/health-profile               │
│  (with Authorization Bearer token)      │
│  sends: basicInfo, allergies, etc       │
└──────────┬──────────────────────────────┘
           │
           ↓
┌────────────────────────────────────────────┐
│ Backend:                                   │
│ 1. Save HealthProfile data                 │
│ 2. Update User.healthProfile = profileId   │
│ 3. Set User.profileCompleted = true        │
│ 4. Return success with profileCompleted    │
└──────────┬─────────────────────────────────┘
           │
           ↓
┌────────────────────────────────────────────┐
│ Frontend (on success):                     │
│ 1. Update localStorage.profileCompleted    │
│ 2. Update user obj in localStorage         │
│ 3. Show "Profile Complete!" message        │
└──────────┬─────────────────────────────────┘
           │
           ↓ [2 second delay]
┌─────────────────────┐
│   Redirect to       │
│   /predict          │
└─────────────────────┘
```

---

## 🔐 Protected Route Logic

```
User navigates to /predict or /dashboard
           │
           ↓
┌────────────────────────────────────┐
│ ProfileProtectedRoute checks:      │
│                                    │
│ 1. const token =                   │
│    localStorage.getItem("token")   │
│                                    │
│ 2. const profileCompleted =        │
│    localStorage.getItem(           │
│    "profileCompleted") === "true"  │
└───┬───────────────┬────────────────┘
    │               │
 Token            profileCompleted
 YES?             YES?
  ├─────┬──────────┤
  │     │          │
 NO    NO         YES
  │     │          │
  ↓     ↓          ↓
 DENY  DENY     ALLOW
  │     │          │
  └─────┴────┬─────┘
             ↓
       [REDIRECT TO]
      /health-profile
        (if denied)
        or
       [RENDER]
       Component
       (if allowed)
```

---

## 🌐 OAuth Flow (Google/GitHub)

```
┌─────────────────────────┐
│  "Sign in with Google"  │
└──────────┬──────────────┘
           │
           ↓
┌──────────────────────────────────┐
│ GET /api/auth/google             │
│ Redirects to Google login        │
└──────────┬───────────────────────┘
           │
           ↓ [User authenticates]
           │
           ↓
┌──────────────────────────────────────┐
│ GET /api/auth/google/callback        │
│ Passport creates/finds User          │
│ Token generated                      │
│ Backend checks user.profileCompleted │
└──────────┬───────────────────────────┘
           │
           ↓
┌──────────────────────────────────────┐
│ Redirect to frontend:                │
│ http://localhost:3000/oauth-success  │
│ ?token=...                           │
│ &name=...                            │
│ &email=...                           │
│ &profileCompleted=true/false         │
└──────────┬───────────────────────────┘
           │
           ↓
┌──────────────────────────────────────┐
│ OAuthSuccess.jsx reads URL params    │
│ Stores in localStorage               │
└──────────┬───────────────────────────┘
           │
           ↓
       [CHECK]
    profileCompleted?
       /      \
     YES       NO
      │        │
      ↓        ↓
   /predict  /health-
             profile
```

---

## 📊 State Transitions

```
User State Machine:

┌──────────┐
│ Register │
└────┬─────┘
     │
     ↓
┌─────────────────────────┐
│ profileCompleted=false  │
│ (New User State)        │
│                         │
│ Can access:             │
│ - /health-profile       │
│ Cannot access:          │
│ - /predict              │
│ - /dashboard            │
└────┬────────────────────┘
     │
     │ [Fill Health Profile]
     │
     ↓
┌─────────────────────────┐
│ profileCompleted=true   │
│ (Active User State)     │
│                         │
│ Can access:             │
│ - /predict              │
│ - /dashboard            │
│ - /health-profile (edit)│
└────┬────────────────────┘
     │
     │ [User logs out]
     │
     ↓
┌──────────┐
│  Logged  │
│   Out    │
└──────────┘
```

---

## 🔄 Data Flow

```
User fills form → Frontend Form State
                      │
                      ↓
              Collect all data
                      │
                      ↓
        POST /api/health-profile
        (with Bearer token)
                      │
                      ↓
        ┌─────────────────────────┐
        │ Backend:                │
        │ - Save HealthProfile    │
        │ - Update User model     │
        │ - Set profileCompleted  │
        │ - Return success        │
        └─────────────────────────┘
                      │
                      ↓
        ┌─────────────────────────┐
        │ Frontend:               │
        │ - Update localStorage   │
        │ - Show success message  │
        │ - Redirect to /predict  │
        └─────────────────────────┘
```

---

## ✅ Validation Points

```
Before allowing user to access /predict:

1. ✓ Token exists in localStorage
     └─ If false → Redirect to /login

2. ✓ profileCompleted == "true"
     └─ If false → Redirect to /health-profile

3. ✓ User record in DB has profileCompleted=true
     └─ (Checked on backend for API calls)

4. ✓ HealthProfile data exists in DB
     └─ (Checked by healthProfile routes)
```

---

## 🚨 Error Cases

```
┌─────────────────────────────┐
│ User navigates to /predict  │
└──────────┬──────────────────┘
           │
           ↓
    [Missing token?]
    /            \
  YES            NO
   │              │
   ↓              ↓
Redirect      [Missing
to /          profileCompleted?]
 (login)       /            \
             YES            NO
              │              │
              ↓              ↓
           Redirect      → Allow
           to             access
           /health-
           profile
```

---

## 🔗 Route Guard Matrix

| Route | Token | Profile | Admin | Allowed |
|-------|-------|---------|-------|---------|
| `/` | - | - | - | ✓ Always |
| `/admin/login` | - | - | - | ✓ Always |
| `/admin/dashboard` | ✗ | - | ✗ | ✗ Deny |
| `/admin/dashboard` | ✓ | - | ✗ | ✗ Deny |
| `/admin/dashboard` | ✓ | - | ✓ | ✓ Allow |
| `/health-profile` | ✗ | - | - | ✗ Deny |
| `/health-profile` | ✓ | ✗ | ✗ | ✓ Allow |
| `/health-profile` | ✓ | ✓ | ✗ | ✓ Allow |
| `/predict` | ✗ | - | - | ✗ Deny |
| `/predict` | ✓ | ✗ | - | ✗ Deny |
| `/predict` | ✓ | ✓ | - | ✓ Allow |

Legend: ✓=Required, ✗=Not required, - =Not applicable
