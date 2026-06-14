# AllerSafe AI - Upload Feature Troubleshooting Guide

## Quick Diagnosis Steps

### Step 1: Verify Backend is Running
1. Open your backend terminal (where you ran `npm start`)
2. Look for this message:
   ```
   MongoDB connected
   Server running on http://localhost:5000
   ```
3. If you don't see it, restart the backend:
   ```bash
   cd c:\food ingredient\back-end
   npm start
   ```

### Step 2: Test API Directly (Postman or curl)
Before testing through the UI, test the API directly:

**Using curl (Windows PowerShell):**
```powershell
# Get your admin token first (from localStorage after logging in)
$token = "your_token_here"

# Test the stats endpoint (no auth needed)
Invoke-WebRequest -Uri "http://localhost:5000/api/dataset/stats"

# Test upload with test CSV
$form = @{}
$form['file'] = Get-Item -Path "c:\food ingredient\test_data.csv"

Invoke-WebRequest -Uri "http://localhost:5000/api/dataset/upload" `
  -Method POST `
  -Headers @{'Authorization' = "Bearer $token"} `
  -Form $form
```

### Step 3: Browser Console Errors
1. **Open F12 (Developer Tools)**
2. **Go to Console tab**
3. **Click Upload button**
4. **Look for red errors** - Copy the full error message

Common errors:
- `401 Unauthorized` → Token is invalid or expired
- `403 Forbidden` → User is not admin role
- `400 Bad Request` → File format issue
- `CORS error` → Backend CORS config issue

### Step 4: Network Request Details
1. **F12 → Network tab**
2. **Upload file**
3. **Click on the POST request** to `/api/dataset/upload`
4. **Check these sections:**
   - **Status:** Should be 200 for success
   - **Request Headers:** Check if `Authorization: Bearer {token}` is present
   - **Response:** Shows the actual backend response

### Step 5: Backend Terminal Logs
When you upload, watch your backend terminal for these logs:

**Success sequence:**
```
📤 Upload request received
📄 File info: test_data.csv (1024 bytes)
🔄 Parsing CSV...
✅ CSV parsed: 10 rows
🔄 Transforming records...
✅ Records transformed: 10
💾 Writing to database...
✅ Database write complete: { ... }
✅ Response sent successfully
```

**If something fails**, you'll see:
```
❌ No file in request
or
❌ CSV file is empty
or
❌ Upload error: [Error message]
Stack: [Stack trace]
```

---

## Common Issues & Fixes

### Issue 1: "No token" error
**Error message:** `401: No token, authorization denied`

**Cause:** Not logged in as admin

**Fix:**
1. Navigate to `http://localhost:3000/admin/login`
2. Login with your admin credentials
3. After successful login, try upload again

### Issue 2: "Admin access required"
**Error message:** `403: Admin access required`

**Cause:** Your user account is not set to admin role

**Fix:**
1. Check MongoDB directly:
   ```js
   // In MongoDB shell or Compass
   db.users.findOne({ email: "your_email@example.com" })
   // Should show: role: "admin"
   ```
2. If role is "user", update it:
   ```js
   db.users.updateOne(
     { email: "your_email@example.com" },
     { $set: { role: "admin" } }
   )
   ```

### Issue 3: "No file uploaded"
**Error message:** `400: No file uploaded`

**Cause:** File not attached to request

**Fix:**
1. Make sure you selected a CSV file before clicking upload
2. Check file size is under 50MB
3. Verify file is a valid `.csv` format

### Issue 4: CSV parsing error
**Error message:** Shows in backend terminal as parsing error

**Cause:** CSV format is incorrect

**Fix:**
1. Verify CSV headers exactly match:
   ```
   name,image_url,description,cuisine,course,diet,prep_time,ingredients,instructions,allergen_score,matched_allergens,safe_alternatives
   ```
2. Use the provided `test_data.csv` file to test
3. Check for special characters or encoding issues (use UTF-8)

### Issue 5: CORS error
**Error message:** `Access to XMLHttpRequest blocked by CORS policy`

**Cause:** Backend CORS not configured properly

**Fix:**
1. Check backend `index.js` has:
   ```js
   app.use(cors());
   ```
2. Restart backend after checking

### Issue 6: MongoDB connection error
**Backend shows:** `MongoDB connection error`

**Cause:** MongoDB not running or connection string wrong

**Fix:**
1. Verify MongoDB is running on your system
2. Check `.env` file has correct `MONGO_URI`
3. If using MongoDB Compass, ensure it's connected

---

## Testing Checklist

- [ ] Backend starts without errors
- [ ] Can access http://localhost:5000/api/dataset/stats
- [ ] Logged in as admin user
- [ ] F12 Console shows no errors
- [ ] Selected test_data.csv file
- [ ] Upload button shows "Uploading..." state
- [ ] Backend terminal shows upload logs
- [ ] Success message appears on screen
- [ ] Can click "Manage PRISA Scores" button
- [ ] Foods table populates with data
- [ ] Can edit allergen scores

---

## Enable Debug Logs

To see even more detailed logs, add this to the top of `controllers/datasetController.js`:

```js
// Enable this for maximum verbosity
const DEBUG = process.env.DEBUG === 'true';

if (DEBUG) console.log = console.error = console.info;
```

Then run:
```bash
DEBUG=true npm start
```

---

## Contact Error Info to Include

If you need help, include:
1. Full error message from F12 Console
2. Backend terminal logs (copy the sequence)
3. Network tab Response for the failed request
4. Your admin user's role (check in MongoDB)
5. CSV file format (headers and first few rows)
