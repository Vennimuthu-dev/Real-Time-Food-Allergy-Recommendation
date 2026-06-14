# Admin Module Implementation Guide

## Overview
This guide covers the complete implementation of a secure admin module for the Real-Time Food Allergy Recommendation System with proper separation from the user dashboard.

---

## 📋 Implementation Summary

### Backend Changes

#### 1. **User Model Update**
Added `role` field to distinguish between users and admins:
```javascript
role: {
  type: String,
  enum: ["user", "admin"],
  default: "user"
},
isActive: {
  type: Boolean,
  default: true
}
```

#### 2. **New Middleware Files**
**File:** `back-end/middleware/adminAuth.js`
- `verifyToken()`: Validates JWT token and attaches user to request
- `isAdmin()`: Checks if authenticated user has admin role

#### 3. **New Admin Controller**
**File:** `back-end/controllers/adminController.js`

Functions:
- User Management: `getAllUsers`, `getUserProfile`, `deleteUser`, `toggleUserStatus`
- Allergen Management: `getAllAllergens`, `createAllergen`, `updateAllergen`, `deleteAllergen`
- System Monitoring: `getDashboardStats`, `getSystemLogs`

#### 4. **New Admin Routes**
**File:** `back-end/routes/admin.js`

Routes:
- `POST /api/admin/login` - Admin authentication
- `GET /api/admin/verify` - Verify admin token
- `GET /api/admin/users` - Get all users (paginated, searchable)
- `GET /api/admin/users/:id` - Get user profile
- `DELETE /api/admin/users/:id` - Delete user
- `PATCH /api/admin/users/:id/status` - Toggle user active status
- `GET /api/admin/allergens` - Get all allergens
- `POST /api/admin/allergens` - Create allergen
- `PUT /api/admin/allergens/:id` - Update allergen
- `DELETE /api/admin/allergens/:id` - Delete allergen
- `GET /api/admin/stats` - Get dashboard statistics
- `GET /api/admin/logs` - Get system activity logs

#### 5. **Updated Main Server File**
**File:** `back-end/index.js`
- Registered admin routes: `app.use('/api/admin', adminRoutes);`

---

### Frontend Changes

#### 1. **New Admin Components**

**AdminLayout Component** (`src/components/AdminLayout.jsx`)
- Separated admin sidebar navigation
- Different styling from user dashboard
- Quick access to all admin features

**AdminProtectedRoute Component** (`src/components/AdminProtectedRoute.jsx`)
- Protects admin routes with role checking
- Validates JWT token and admin role
- Redirects non-admins to login

#### 2. **Admin Pages**

| Page | Component | Purpose |
|------|-----------|---------|
| Dashboard | `AdminDashboard.jsx` | Display statistics and quick actions |
| Users | `ManageUsers.jsx` | View, search, deactivate, delete users |
| Allergens | `ManageAllergens.jsx` | CRUD operations on allergen database |
| Foods | `FoodDataset.jsx` | Upload CSV, manage food data |
| Logs | `AnalysisLogs.jsx` | View system activity and prediction logs |
| Login | `AdminLogin.jsx` | Separate admin login page |

#### 3. **Updated Routing**
**File:** `src/App.js`
- Removed old unprotected admin routes
- Added `/admin/login` public route
- Implemented role-based protection for all admin routes
- Clear separation between admin (`/admin/*`) and user (`/*`) routes

---

## 🚀 Setup Instructions

### Step 1: Update Existing Users (if needed)

Add role to existing users via MongoDB:
```javascript
db.users.updateMany({}, { $set: { role: "user", isActive: true } })
```

### Step 2: Create First Admin Account

Option A - Via Node.js script:
```javascript
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const mongoose = require('mongoose');

async function createAdmin() {
  await mongoose.connect(process.env.MONGO_URI);
  
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash('admin@123', salt);
  
  const admin = new User({
    name: 'Admin User',
    email: 'admin@example.com',
    password: hashedPassword,
    role: 'admin',
    isActive: true
  });
  
  await admin.save();
  console.log('Admin created successfully');
  mongoose.connection.close();
}

createAdmin();
```

Option B - Direct MongoDB:
```javascript
db.users.insertOne({
  name: "Admin User",
  email: "admin@example.com",
  password: "$2a$10$...", // bcrypt hash
  role: "admin",
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date()
})
```

### Step 3: Test Admin Login

1. Start backend: `node index.js`
2. Start frontend: `npm start`
3. Navigate to `http://localhost:3000/admin/login`
4. Enter admin credentials
5. Should redirect to `/admin/dashboard`

---

## 🔒 Security Features

### Token-Based Authentication
- JWT tokens stored in localStorage
- Validated on every admin request
- 7-day expiration

### Role-Based Access Control
- Admin role required for admin panel
- User role cannot access admin routes
- Proper error handling for unauthorized access

### Admin Route Protection
- Frontend: `AdminProtectedRoute` component
- Backend: `isAdmin` middleware
- Double validation prevents unauthorized access

### User Safety
- Cannot delete last admin account
- User status can be toggled without deletion
- All actions logged for audit trail

---

## 📊 API Endpoints Reference

### Authentication
```
POST /api/admin/login
Body: { email, password }
Response: { success, token, user }
```

### Users Management
```
GET /api/admin/users?page=1&limit=10&search=query
GET /api/admin/users/:id
DELETE /api/admin/users/:id
PATCH /api/admin/users/:id/status
```

### Allergens Management
```
GET /api/admin/allergens
POST /api/admin/allergens
Body: { name, description, severity, category }
PUT /api/admin/allergens/:id
DELETE /api/admin/allergens/:id
```

### Stats & Logs
```
GET /api/admin/stats
GET /api/admin/logs?page=1&limit=20
```

---

## 📁 Folder Structure

```
back-end/
├── controllers/
│   ├── adminController.js (NEW)
│   ├── allergyController.js
│   └── ...
├── middleware/
│   ├── adminAuth.js (NEW)
│   ├── auth.js
│   └── ...
├── models/
│   └── User.js (UPDATED with role)
├── routes/
│   ├── admin.js (NEW)
│   ├── auth.js
│   └── ...
└── index.js (UPDATED)

front-side/src/
├── components/
│   ├── AdminLayout.jsx (NEW)
│   ├── AdminLayout.css (NEW)
│   ├── AdminProtectedRoute.jsx (NEW)
│   ├── ProtectedRoute.jsx
│   └── Navbar.jsx
├── pages/
│   ├── AdminLogin.jsx (NEW)
│   ├── AdminLogin.css (NEW)
│   ├── AdminDashboard.jsx (NEW)
│   ├── AdminDashboard.css (NEW)
│   ├── ManageUsers.jsx (NEW)
│   ├── ManageUsers.css (NEW)
│   ├── ManageAllergens.jsx (NEW)
│   ├── ManageAllergens.css (NEW)
│   ├── FoodDataset.jsx (NEW)
│   ├── FoodDataset.css (NEW)
│   ├── AnalysisLogs.jsx (NEW)
│   ├── AnalysisLogs.css (NEW)
│   ├── Dashboard.jsx
│   └── ...
└── App.js (UPDATED)
```

---

## 🔄 User Flow

### Admin Login Flow
```
1. Admin visits /admin/login
2. Enters credentials
3. POST /api/admin/login
4. Token & user data stored in localStorage
5. Redirect to /admin/dashboard
6. AdminProtectedRoute validates role
```

### User Login Flow (Unchanged)
```
1. User visits /
2. Enters credentials
3. POST /api/auth/login
4. Token stored in localStorage
5. Redirect to /dashboard
6. ProtectedRoute validates token
```

---

## 🎯 Key Features

### Admin Dashboard
- ✅ Total users count
- ✅ Active users count
- ✅ Admin count
- ✅ Total allergens
- ✅ Recent users list
- ✅ Quick action cards

### User Management
- ✅ View all users with pagination
- ✅ Search users by name/email
- ✅ View user profile details
- ✅ Deactivate/activate users
- ✅ Delete users

### Allergen Management
- ✅ View all allergens
- ✅ Add new allergens
- ✅ Edit allergen details
- ✅ Delete allergens
- ✅ Set severity levels
- ✅ Categorize allergens

### System Monitoring
- ✅ View system statistics
- ✅ Activity logs
- ✅ User analysis history
- ✅ Prediction tracking

---

## 🐛 Troubleshooting

### Admin Login Not Working
1. Verify admin account exists and role is "admin"
2. Check email/password are correct
3. Ensure backend is running on port 5000
4. Check browser console for errors

### Routes Not Protected
1. Verify AdminProtectedRoute is used in App.js
2. Check localStorage has token and user data
3. Verify user.role === "admin"
4. Clear localStorage and login again

### API Returning 403 Forbidden
1. Check `Authorization: Bearer <token>` header is sent
2. Verify token is valid and not expired
3. Confirm user role is "admin"
4. Check backend middleware is applied to routes

---

## 📝 Environment Variables

Add to `.env` if not already present:
```
MONGO_URI=mongodb+srv://...
JWT_SECRET=your_secret_key
PORT=5000
NODE_ENV=development
```

---

## ✅ Checklist

- [x] User model updated with role field
- [x] Admin middleware created
- [x] Admin controller with CRUD operations
- [x] Admin routes implemented
- [x] Backend routes registered in index.js
- [x] Admin login page created
- [x] Admin dashboard created
- [x] User management page created
- [x] Allergen management page created
- [x] Food dataset page created
- [x] Analysis logs page created
- [x] Admin layout component created
- [x] AdminProtectedRoute component created
- [x] App.js routing updated
- [x] Admin completely separated from user dashboard
- [x] All routes properly protected
- [x] No hardcoded admin credentials

---

## 🚀 Next Steps

1. **Backup Database**: Before deploying, backup your MongoDB
2. **Test Thoroughly**: Test all admin features in development
3. **Create Admin Accounts**: Use the provided script to create admins
4. **Deploy**: Deploy to production with updated code
5. **Monitor**: Check logs and user activity regularly

---

## 📞 Support

For issues or questions about the admin module:
1. Check the troubleshooting section above
2. Review the API endpoints documentation
3. Check browser console and backend logs
4. Verify all files are properly created

---

**Created**: 2024
**Version**: 1.0
**Status**: Complete
