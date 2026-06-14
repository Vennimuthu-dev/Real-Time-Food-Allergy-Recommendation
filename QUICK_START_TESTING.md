# Quick Start Testing Guide

## 1-Minute Setup

```bash
# Terminal 1: Start backend
cd back-end
npm start

# Terminal 2: Start frontend
cd front-side
npm start

# Terminal 3: Watch stderr for debug logs
cd back-end
python ocr/predict.py  # (optional, just for seeing debug output)
```

## Test Case 1: Egg Allergy + Omelet (SHOULD FAIL)

**Setup:**
1. Login with Google OAuth
2. Complete health profile with allergy: **egg**

**Action:**
- Upload image of omelet (or type: omelet)

**Expected Result:**
```
❌ Safety Status: Unsafe - Avoid Recommended
🔴 Risk Level: High (score: 95)
⚠️ Critical Match: egg

Matched Allergens:
  • egg - matches user allergy 'egg'

Match Reason: 'egg' matches user allergy 'egg' (both in [egg] family)
```

**Verify:**
- ✅ Score is 95 (not original dataset score)
- ✅ Classification is "High" (not "Safe")
- ✅ canEat is false (not true)
- ✅ RED critical allergen box appears
- ✅ Stderr shows: "[DEBUG] Allergen match found: True"

---

## Test Case 2: Dairy Allergy + Ghee (SHOULD FAIL)

**Setup:**
- Health profile with allergy: **dairy**

**Action:**
- Upload image of kheer/pudding with ghee

**Expected Result:**
```
❌ Safety Status: Unsafe - Avoid Recommended
🔴 Risk Level: High (score: 95)
⚠️ Critical Match: dairy

Matched Allergens:
  • dairy - matches detected ingredient 'ghee'

Match Reason: 'ghee' is in dairy family (both in [ghee, milk, dairy, cream, ...] family)
```

**Verify:**
- ✅ "ghee" matches user's "dairy" allergy (FAMILY MATCHING)
- ✅ Score is 95 (overridden from original)
- ✅ RED critical box appears
- ✅ Stderr shows family matching logic

---

## Test Case 3: Case Insensitive (SHOULD WORK)

**Setup:**
- Health profile with allergy: **DAIRY** (uppercase)

**Action:**
- Upload image with ghee or milk

**Expected Result:**
- Same as Test Case 2
- Shows match found despite case difference

**Verify:**
- ✅ Matching works case-insensitively
- ✅ normalize_allergen() is working

---

## Test Case 4: Plural Forms (SHOULD WORK)

**Setup:**
- Health profile with allergy: **egg**

**Action:**
- Upload image of scrambled eggs (plural)

**Expected Result:**
- Match found: "eggs" matches user allergy "egg"

**Verify:**
- ✅ Plural-singular matching works
- ✅ normalization handles plurals

---

## Test Case 5: No Match (SHOULD PASS)

**Setup:**
- Health profile with allergy: **egg**

**Action:**
- Upload image of rice/roti (no eggs)

**Expected Result:**
```
✓ Safety Status: Safe to Eat
🟢 Risk Level: Safe (score: 0)

Matched Allergens: (empty)
```

**Verify:**
- ✅ No RED critical box appears
- ✅ No match found as expected
- ✅ Stderr shows: "[DEBUG] No allergen match found"

---

## Test Case 6: Multiple Allergen Matches (SHOULD SHOW ALL)

**Setup:**
- Health profile with allergies: **egg, dairy**

**Action:**
- Upload image of custard/pudding (has both eggs and milk)

**Expected Result:**
```
⚠️ Critical Matches: egg, dairy

Matched Allergens:
  • egg
  • dairy
```

**Verify:**
- ✅ Both matched allergens appear in list
- ✅ Both have match reasons shown
- ✅ Score is 95 (single override, not doubled)

---

## Test Case 7: Conditions Priority (ALLERGIES > CONDITIONS)

**Setup:**
- Health profile with allergy: **egg** AND condition: **diabetes**

**Action:**
- Upload image of low-sugar egg dish

**Expected Result:**
- If allergen matches: Still shows ❌ Unsafe (allergy > condition)
- Match reason explains: allergy takes priority

**Verify:**
- ✅ Allergen match overrides condition flag
- ✅ canEat = false despite low sugar content

---

## Browser Console Testing

Open DevTools (F12) → Console tab:

```javascript
// Check stored user data
console.log(JSON.parse(localStorage.getItem('user')))
// Should show: {name, email, role, allergies: [...]}

// Check profile completion flag
console.log(localStorage.getItem('profileCompleted'))
// Should show: "true"

// Check latest response
// Look for network tab → scan request → Response
// Should show: matchedAllergens array, safetyStatus string
```

---

## Backend Debug Logging

Check terminal running backend:

```
[DEBUG] === ALLERGEN CHECK ===
[DEBUG] Detected allergens: egg, butter
[DEBUG] User allergies: ['egg']
[DEBUG] Checking: egg (family: [egg, eggs])
[DEBUG] Checking: butter (family: [butter, ghee, ...])
[DEBUG] Allergen match found: True
[DEBUG] Matched allergens: ['egg']
[DEBUG] =========================
```

---

## Troubleshooting

### Issue: Match not found when should match

**Check:**
1. Normalize both strings manually:
   ```python
   allergen = "ghee".lower().strip().replace('_', ' ')
   user_allergy = "dairy".lower().strip().replace('_', ' ')
   ```

2. Check ALLERGEN_MAPPING:
   ```python
   # Search predict.py for ALLERGEN_MAPPING
   # Verify "ghee" is in dairy family
   # Verify "dairy" is a key in mapping
   ```

3. Check stderr logs - they show exactly what's being compared

### Issue: Score is not 95

**Check:**
1. Verify `get_final_score()` is being called
2. Verify `has_allergen_match` is True
3. Check if allergen match was actually found (stderr log)
4. Verify function returns correct value

### Issue: Frontend not showing matched allergens

**Check:**
1. Check response structure has `matchedAllergens` field
2. Check `Prediction.jsx` has code to display it
3. Open DevTools → Network → scan request → Response
4. Verify response includes new fields

### Issue: Backward compatibility

**Check:**
1. Test with user who has NO allergies
2. Should still work (empty matchedAllergens array)
3. Should use dataset score (not overridden)
4. Should be "Safe" if low score

---

## Performance Testing

**Expected Performance:**
- Allergen matching: <1ms
- Total response time: <2 seconds (dataset lookup + Python processing)
- No noticeable slowdown vs before

**If Slow:**
- Check if dataset CSV is large
- Check if fuzzy matching is enabled elsewhere
- Monitor Python subprocess CPU usage

---

## Deployment Validation

Before going to production:

```bash
# 1. Backend is running
curl http://localhost:5000/api/scan \
  -X POST \
  -F "image=@test_image.jpg" \
  -H "Content-Type: multipart/form-data"

# Response should include:
# - detectedAllergens
# - matchedAllergens  (NEW)
# - matchReason       (NEW)
# - safetyStatus      (NEW)
# - risk.score = 95 if match found

# 2. Frontend loads correctly
# Open http://localhost:3000
# Login → HealthProfile → Prediction page

# 3. All 7 test cases pass
# See above test cases

# 4. No errors in console
# DevTools → Console should be clean
# DevTools → Network all requests 200 OK
```

---

## Rollback Plan

If needed to revert:

### Quick Rollback:
```bash
# Revert predict.py from git
git checkout back-end/ocr/predict.py

# Revert Prediction.jsx
git checkout front-side/src/pages/Prediction.jsx

# Clear localStorage in browser
# Hard refresh (Ctrl+Shift+R)

# Restart backend
```

### Full Rollback:
```bash
# See previous commit with working code
git log --oneline | head -10

# Checkout previous version
git checkout <commit-hash> -- back-end/ocr/predict.py
git checkout <commit-hash> -- front-side/src/pages/Prediction.jsx

# Restart servers
```

---

## Quick Commands

```bash
# Watch backend logs with timestamp
npm start 2>&1 | sed 's/^/[BACKEND] /'

# Kill server on port 5000 (Windows)
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Kill server on port 3000 (Windows)
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Clear Node cache
rm -r node_modules/
npm install

# Python test
python ocr/predict.py --test
```

---

## Support

If any tests fail:

1. Check stderr logs for [DEBUG] output
2. Verify ALLERGEN_MAPPING in predict.py
3. Verify response structure in backend
4. Verify Prediction.jsx can parse response
5. Check localStorage for user allergies
6. Clear browser cache and try again
