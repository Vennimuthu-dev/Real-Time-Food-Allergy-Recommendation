# Admin Panel Quick Start Guide

## 🎯 Getting Started

### Prerequisites
- Node.js and npm installed
- MongoDB connection string in `.env`
- Backend and frontend running

### Step 1: Create Admin Account

Run this in your backend directory:

```bash
node -e "
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
require('dotenv').config();

const User = require('./models/User');

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    
    const salt = await bcrypt.genSalt(10);
    const password = await bcrypt.hash('AdminPassword123!', salt);
    
    const admin = new User({
      name: 'System Administrator',
      email: 'admin@foodallergyapp.com',
      password: password,
      role: 'admin',
      isActive: true
    });
    
    await admin.save();
    console.log('✅ Admin created successfully!');
    console.log('Email: admin@foodallergyapp.com');
    console.log('Password: AdminPassword123!');
    
    mongoose.connection.close();
  } catch (err) {
    console.error('❌ Error:', err.message);
  }
})();
"
```

### Step 2: Access Admin Panel

1. **Open Browser**: Navigate to `http://localhost:3000/admin/login`
2. **Enter Credentials**:
   - Email: `admin@foodallergyapp.com`
   - Password: `AdminPassword123!`
3. **Click Login**

### Step 3: Explore Dashboard

You'll see the admin dashboard with:
- 📊 System statistics
- 👥 User management
- ⚠️ Allergen management
- 🍎 Food dataset
- 📋 Activity logs

---

## 📖 Feature Guides

### 1. User Management

#### View All Users
- Click "Manage Users" from sidebar
- See paginated list of all users
- Search by name or email

#### User Actions
| Action | Icon | Description |
|--------|------|-------------|
| View Profile | 👁️ | See detailed user information |
| Deactivate | ⏸️ | Temporarily disable account |
| Delete | 🗑️ | Permanently remove user |

#### Search
- Type name or email in search box
- Results update automatically
- Pagination updates per search

---

### 2. Allergen Management

#### Add New Allergen
1. Click "Manage Allergens"
2. Click "+ Add New Allergen"
3. Fill in form:
   - **Name**: Allergen name (required)
   - **Description**: Details about it
   - **Severity**: Mild / Moderate / Severe
   - **Category**: Common / Uncommon / Rare
4. Click "Add Allergen"

#### Edit Allergen
1. Find allergen card
2. Click "✏️ Edit"
3. Modify fields
4. Click "Update Allergen"

#### Delete Allergen
1. Find allergen card
2. Click "🗑️ Delete"
3. Confirm deletion

---

### 3. Food Dataset Management

#### Upload CSV
1. Click "Food Dataset"
2. Drag or click to upload CSV file
3. File requirements:
   - Format: `.csv`
   - Columns: `name, ingredients, prisa_score`
   - Max: 50MB

#### Manage PRISA Scores
- Update allergen risk scores
- Edit ingredient mappings
- View dataset statistics

#### Backup Data
- Export current dataset
- Create backup before changes
- Restore from backup if needed

---

### 4. Analysis Logs

#### View Logs
- Click "Analysis Logs"
- See recent user activities
- View last active timestamps
- Track system usage

#### Log Information
- User name and email
- Activity type
- Last activity time
- User status

---

### 5. Admin Dashboard

#### Statistics Cards
- **Total Users**: Count of all users
- **Active Users**: Count of active users
- **Admins**: Number of admins
- **Allergens in DB**: Allergen count

#### Recent Users
- Last 5 registered users
- Join date
- Quick profile access

#### Quick Actions
Fast access to main features:
- Manage Users
- Manage Allergens
- Food Dataset
- View Logs

---

## 🔐 Security Best Practices

### 1. Account Security
✅ **Do:**
- Change default password immediately
- Use strong, unique passwords
- Keep credentials confidential
- Regular logout when done

❌ **Don't:**
- Share admin credentials
- Use same password everywhere
- Leave session open unattended
- Store password in browser

### 2. Data Safety
✅ **Do:**
- Create backups before bulk changes
- Keep backup copies secure
- Verify data before deletion
- Review changes before saving

❌ **Don't:**
- Delete user data without confirmation
- Make changes without understanding impact
- Upload without verifying file
- Delete last admin account

### 3. Session Management
✅ **Do:**
- Logout when finished
- Use secure connections (HTTPS)
- Clear browser cache periodically
- Keep token updates current

❌ **Don't:**
- Keep browser tab open with admin panel
- Share login link
- Use public WiFi without VPN
- Save password in browser

---

## 🛠️ Common Tasks

### Task: Deactivate Inactive User
1. Go to Manage Users
2. Search for user
3. Click ⏸️ button
4. User account disabled

### Task: Add Allergen
1. Go to Manage Allergens
2. Click "+ Add New Allergen"
3. Fill details
4. Set severity (high for severe allergies)
5. Click "Add Allergen"

### Task: Search Users
1. Go to Manage Users
2. Type in search box
3. Results filter automatically
4. Click view to see profile

### Task: Backup Dataset
1. Go to Food Dataset
2. Click "💿 Create Backup"
3. Save file safely
4. Keep for emergency restore

---

## 📊 Understanding Dashboard Stats

### Total Users
All registered user accounts in system

### Active Users
Users with `isActive: true`
- Created via registration
- Not deactivated

### Admins
Accounts with `role: admin`
- Have full admin panel access
- Can manage all system data

### Allergens in DB
Total allergen records
- Used for risk prediction
- Updated by admin panel

---

## 🆘 Troubleshooting

### Can't Login to Admin Panel
**Problem**: Invalid credentials error
**Solution**:
1. Verify email and password
2. Check Caps Lock
3. Ensure admin account exists
4. Reset password if forgotten

### Search Not Working
**Problem**: No results appear
**Solution**:
1. Clear search box
2. Check spelling
3. Try different search term
4. Refresh page

### Upload Failed
**Problem**: CSV upload error
**Solution**:
1. Check file format (.csv)
2. Verify file size < 50MB
3. Check column names match
4. Ensure proper encoding

### User Action Failed
**Problem**: Delete/deactivate didn't work
**Solution**:
1. Refresh page
2. Check user still exists
3. Try again
4. Check browser console for errors

---

## 📋 Weekly Admin Checklist

- [ ] Review user activity logs
- [ ] Check for inactive users
- [ ] Verify allergen database accuracy
- [ ] Create backup of data
- [ ] Review and update allergen information
- [ ] Archive old logs if needed
- [ ] Monitor system performance
- [ ] Update admin password (monthly)

---

## 📞 Need Help?

### Check These Resources
1. **Setup Guide**: `ADMIN_MODULE_SETUP.md`
2. **API Reference**: See routes in backend
3. **Component Code**: Check React components
4. **Error Messages**: Browser console (F12)

### Debug Steps
1. Open browser DevTools (F12)
2. Check Console tab for errors
3. Check Network tab for failed requests
4. Verify backend is running
5. Check token in localStorage

---

## ⚡ Pro Tips

### Keyboard Shortcuts
- `F12`: Open DevTools
- `Ctrl+K`: Search (future feature)
- `Esc`: Close modals
- `Tab`: Navigate between inputs

### Efficiency
- Use search to find users quickly
- Edit allergens in batch when possible
- Use pagination to view many users
- Keep browser tab open for quick access

### Navigation
- Sidebar is always visible
- Click home icon to return dashboard
- Toggle sidebar to maximize space
- Logout to return to user login

---

## ✅ What You Can Do

✅ View all users and their profiles
✅ Search users by name/email
✅ Deactivate user accounts
✅ Delete user accounts
✅ Add new allergens
✅ Update allergen information
✅ Delete allergens
✅ Upload food dataset
✅ View system statistics
✅ Monitor user activity

---

## ❌ What Admins Cannot Do (By Design)

❌ Create new admin accounts (future feature)
❌ Modify user health profiles directly
❌ Change user passwords
❌ Manually predict food risk
❌ Directly access user personal data

---

**Created**: 2024
**Version**: 1.0

For more detailed technical documentation, see `ADMIN_MODULE_SETUP.md`
