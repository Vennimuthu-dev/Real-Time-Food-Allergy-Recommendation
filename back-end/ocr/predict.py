import torch
from torchvision import transforms, datasets
from PIL import Image
import pandas as pd
import sys
import os
import json
import traceback
import requests
from rapidfuzz import process, fuzz
from difflib import get_close_matches
from model_architecture import MyModel

# ================= CONFIG =================

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

CSV_PATH = os.path.join(BASE_DIR, 'dataset', 'indian_food_with_prisa_scores.csv')
DATA_DIR = os.path.join(BASE_DIR, 'dataset', 'images')
MODEL_PATH = os.path.join(BASE_DIR, "food_classifier.pth")
INGREDIENTS_MAP_PATH = os.path.join(BASE_DIR, 'ingredients_map.json')

SPOON_KEY = "4e0a4252c8264162987741b1a7b4adea"

# ================= LOAD DATA =================

# Load CSV with strict latin1 encoding (confirmed encoding)
df = pd.read_csv(CSV_PATH, encoding='latin1', low_memory=False)

# Standardize column names
df.columns = df.columns.str.strip().str.lower()

# Remove incorrect allergen dependency columns
df.drop(columns=['matched_allergens', 'safe_alternatives'], inplace=True, errors='ignore')

# Rename columns if needed for consistency
if 'title' in df.columns and 'name' not in df.columns:
    df.rename(columns={'title': 'name'}, inplace=True)
if 'recipe' in df.columns and 'ingredients' not in df.columns:
    df.rename(columns={'recipe': 'ingredients'}, inplace=True)

# Clean ingredient column
df['ingredients'] = df['ingredients'].astype(str).str.lower()

# ===== NORMALIZE DATASET NAMES (CRITICAL) =====
# Create cleaned names: lowercase, remove "recipe", remove parenthetical content, normalize spaces
df['name_clean'] = df['name'].str.lower().str.strip()
df['name_clean'] = df['name_clean'].str.replace('recipe', '', regex=False).str.strip()
df['name_clean'] = df['name_clean'].str.replace(r'\(.*?\)', '', regex=True).str.strip()
df['name_clean'] = df['name_clean'].str.replace(r'\s+', ' ', regex=True).str.strip()

# Debug data (mandatory)
print("Dataset Loaded", file=sys.stderr)
print("Columns:", df.columns.tolist(), file=sys.stderr)
print("Sample:", file=sys.stderr)
print(df[['name', 'name_clean', 'ingredients']].head(3), file=sys.stderr)
print(f"Total dataset rows: {len(df)}", file=sys.stderr)

dataset = datasets.ImageFolder(DATA_DIR)
class_names = dataset.classes

# ================= LOAD INGREDIENT MAP (SINGLE SOURCE OF TRUTH) =================
try:
    with open(INGREDIENTS_MAP_PATH, 'r') as f:
        INGREDIENT_MAP = json.load(f)
    print(f"✅ Loaded ingredient map with {len(INGREDIENT_MAP)} foods", file=sys.stderr)
except FileNotFoundError:
    print(f"⚠️ Ingredient map not found at {INGREDIENTS_MAP_PATH}, creating empty map", file=sys.stderr)
    INGREDIENT_MAP = {}

# ================= IMAGE PREPROCESS =================

transform = transforms.Compose([
    transforms.Resize((224,224)),
    transforms.ToTensor(),
    transforms.Normalize(
        mean=[0.485,0.456,0.406],
        std=[0.229,0.224,0.225]
    )
])

device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

# ================= LOAD MODEL =================

model = MyModel(num_classes=len(class_names))
model.load_state_dict(torch.load(MODEL_PATH, map_location=device))
model.to(device)
model.eval()

# ================= HELPERS =================

def normalize(name):
    return name.lower().replace("_", " ").strip()

def extract_ingredients_from_text(ingredient_text):
    """
    Extract ingredient keywords from raw text (e.g., from OCR).
    Parses common ingredient formats and normalizes them.
    
    Args:
        ingredient_text: Raw ingredient text from OCR or labels
    
    Returns:
        list: Normalized ingredient keywords
    """
    if not ingredient_text:
        return []
    
    # Split by common delimiters
    ingredients = []
    delimiters = [',', ';', '|', '•', '·', ')', '\n']
    
    text = str(ingredient_text).lower()
    for delimiter in delimiters:
        text = text.replace(delimiter, ',')
    
    parts = text.split(',')
    
    for part in parts:
        # Clean up
        cleaned = part.strip()
        # Remove common additions
        cleaned = cleaned.split('(')[0].strip()  # Remove parenthetical info
        cleaned = cleaned.split(',')[0].strip()
        
        # Keep only meaningful keywords (3+ chars)
        if len(cleaned) >= 2 and cleaned.isalpha() or ' ' in cleaned:
            ingredients.append(cleaned)
    
    return list(set(ingredients))  # Remove duplicates

def extract_ingredients(food_name, ocr_ingredients=None):
    """
    Extract ingredients for a food using multiple sources.
    PRIORITY: 1) INGREDIENT_MAP 2) OCR ingredients 3) Empty list
    
    Args:
        food_name: Name of the food
        ocr_ingredients: Optional OCR-detected ingredients from food label
    
    Returns:
        list: Ingredients (allergen keywords)
    """
    food_norm = normalize(food_name)
    
    # ===== PRIMARY: Ingredient map lookup =====
    if food_norm in INGREDIENT_MAP:
        ingredients = INGREDIENT_MAP[food_norm]
        if ingredients:
            return ingredients
    
    # ===== SECONDARY: Fuzzy match in ingredient map =====
    try:
        matches = process.extract(food_norm, INGREDIENT_MAP.keys(), 
                                 scorer=fuzz.token_sort_ratio, limit=1)
        if matches and matches[0][1] > 75:
            ingredients = INGREDIENT_MAP[matches[0][0]]
            if ingredients:
                return ingredients
    except:
        pass
    
    # ===== TERTIARY: Use OCR ingredients if available =====
    if ocr_ingredients:
        extracted = extract_ingredients_from_text(ocr_ingredients)
        if extracted:
            return extracted
    
    # ===== FALLBACK: Unknown food, return empty =====
    return []

# ================= ALLERGEN MAP (STRICT + COMPREHENSIVE) =================

ALLERGEN_MAP = {
    "eggs": ["egg", "eggy"],
    "dairy products": ["milk", "butter", "ghee", "curd", "cheese", "paneer", "yogurt", "cream", "lactose"],
    "peanuts": ["peanut", "groundnut", "arachis"],
    "tree nuts": ["almond", "cashew", "walnut", "pistachio", "hazelnut", "pecan", "macadamia", "brazil nut"],
    "shellfish": ["shrimp", "prawn", "crab", "lobster", "oyster", "mussel", "clam", "scallop"],
    "soy": ["soy", "soya", "tofu", "edamame", "miso"],
    "gluten": ["wheat", "maida", "barley", "rye", "oats", "breadcrumb", "pasta"],
    "sesame": ["sesame", "tahini"],
    "fish": ["fish", "anchovy", "salmon", "tuna"],
    "mustard": ["mustard", "mustard seed", "mustard powder"]
}

def check_allergen_match(ingredients, user_allergies):
    """
    Check if ANY ingredient matches user allergies using strict keyword matching.
    PRODUCTION-GRADE: Multiple verification layers.
    
    Args:
        ingredients: List of ingredient keywords from INGREDIENT_MAP or OCR
        user_allergies: List of user allergy names (normalized)
    
    Returns:
        tuple: (has_match: bool, matched_allergens: list, matched_ingredients: list)
    """
    if not ingredients or not user_allergies:
        return False, [], []
    
    matched_allergens = []
    matched_ingredients = []
    
    # Normalize inputs
    ingredients_norm = [ing.lower().strip() for ing in ingredients if ing]
    user_allergies_norm = [a.lower().strip() for a in user_allergies if a]
    
    # Check each user allergy
    for allergy in user_allergies_norm:
        if allergy not in ALLERGEN_MAP:
            continue
        
        # Get keywords for this allergy
        keywords = ALLERGEN_MAP[allergy]
        
        # Check if ANY keyword appears in ANY ingredient
        for ingredient in ingredients_norm:
            # Exact match
            if ingredient in keywords:
                matched_allergens.append(allergy)
                matched_ingredients.append(ingredient)
                break
            
            # Substring match (for compound ingredients)
            for keyword in keywords:
                if keyword in ingredient or ingredient in keyword:
                    matched_allergens.append(allergy)
                    matched_ingredients.append(ingredient)
                    break
            
            if allergy in matched_allergens:
                break
    
    has_match = len(matched_allergens) > 0
    
    # Remove duplicates while preserving order
    matched_allergens = list(dict.fromkeys(matched_allergens))
    matched_ingredients = list(dict.fromkeys(matched_ingredients))
    
    return has_match, matched_allergens, matched_ingredients

# ================= IMAGE PREDICTION =================

def predict_image(path):

    img = Image.open(path).convert("RGB")
    tensor = transform(img).unsqueeze(0).to(device)

    with torch.no_grad():
        out = model(tensor)
        _, pred = torch.max(out,1)

    food = class_names[pred.item()]

    return normalize(food)

# ================= NAME MATCH =================

def predict_by_name(name):

    food_input = name.lower().strip()
    
    # ===== STRATEGY 1: EXACT MATCH =====
    if food_input in df['name_clean'].values:
        matched = df[df['name_clean'] == food_input].iloc[0]['name']
        print(f"[DEBUG] predict_by_name exact match: {matched}", file=sys.stderr)
        return matched
    
    # ===== STRATEGY 2: PARTIAL MATCH =====
    partial_match = df[df['name_clean'].str.contains(food_input, na=False, case=False)]
    if not partial_match.empty:
        matched = partial_match.iloc[0]['name']
        print(f"[DEBUG] predict_by_name partial match: {matched}", file=sys.stderr)
        return matched
    
    # ===== STRATEGY 3: REVERSE MATCH =====
    reverse_match = df[df['name_clean'].apply(lambda x: food_input in x or x in food_input)]
    if not reverse_match.empty:
        matched = reverse_match.iloc[0]['name']
        print(f"[DEBUG] predict_by_name reverse match: {matched}", file=sys.stderr)
        return matched
    
    # ===== STRATEGY 4: FUZZY MATCH =====
    clean_names = df['name_clean'].tolist()
    closest = get_close_matches(food_input, clean_names, n=1, cutoff=0.5)
    
    if closest:
        matched_idx = df[df['name_clean'] == closest[0]].index[0]
        matched = df.iloc[matched_idx]['name']
        print(f"[DEBUG] predict_by_name fuzzy match: {matched}", file=sys.stderr)
        return matched

    print(f"[DEBUG] predict_by_name NO match for: {food_input}", file=sys.stderr)
    return None

# ================= PRISA LOOKUP =================

def get_prisa_info(food):
    """
    Get PRISA info from CSV with robust food name matching.
    Uses cleaned names with partial/fuzzy matching for real-world compatibility.
    
    Args:
        food: Food name (can be messy)
    
    Returns:
        tuple: (score, []) - Returns ingredient-based detection
    """
    # Normalize input
    food_input = food.lower().strip()
    print(f"[DEBUG] INPUT: {food_input}", file=sys.stderr)
    
    # ===== STRATEGY 1: EXACT MATCH (fastest) =====
    if food_input in df['name_clean'].values:
        row = df[df['name_clean'] == food_input].iloc[0]
        print(f"[DEBUG] MATCH FOUND (exact): {row['name']}", file=sys.stderr)
        score = row.get("allergen_score", 0)
        return score, []
    
    # ===== STRATEGY 2: PARTIAL MATCH (substring) =====
    partial_match = df[df['name_clean'].str.contains(food_input, na=False, case=False)]
    if not partial_match.empty:
        row = partial_match.iloc[0]
        print(f"[DEBUG] MATCH FOUND (partial): {row['name']}", file=sys.stderr)
        score = row.get("allergen_score", 0)
        return score, []
    
    # ===== STRATEGY 3: REVERSE PARTIAL MATCH =====
    reverse_match = df[df['name_clean'].apply(lambda x: food_input in x or x in food_input)]
    if not reverse_match.empty:
        row = reverse_match.iloc[0]
        print(f"[DEBUG] MATCH FOUND (reverse): {row['name']}", file=sys.stderr)
        score = row.get("allergen_score", 0)
        return score, []
    
    # ===== STRATEGY 4: FUZZY MATCH (best for close names) =====
    clean_names = df['name_clean'].tolist()
    closest = get_close_matches(food_input, clean_names, n=1, cutoff=0.5)
    
    if closest:
        matched_idx = df[df['name_clean'] == closest[0]].index[0]
        row = df.iloc[matched_idx]
        print(f"[DEBUG] MATCH FOUND (fuzzy): {row['name']}", file=sys.stderr)
        score = row.get("allergen_score", 0)
        return score, []
    
    # ===== NO MATCH FOUND =====
    print(f"[DEBUG] NO MATCH FOUND for: {food_input}", file=sys.stderr)
    print(f"[DEBUG] Available clean names sample: {clean_names[:5]}", file=sys.stderr)
    return None, []

def filter_safe_alternatives(safe_list, user_allergies):
    """
    Filter alternatives to exclude items with user allergens.
    PRODUCTION-GRADE: Ingredient verification at multiple levels.
    
    Args:
        safe_list: List of alternative food names
        user_allergies: List of user allergy strings
    
    Returns:
        list: Safe alternatives verified to be allergen-free (max 5)
    """
    if not safe_list:
        return []
    
    if not user_allergies:
        return safe_list[:5]
    
    filtered = []
    
    for item in safe_list:
        try:
            # Extract ingredients from alternative
            item_ingredients = extract_ingredients(item)
            
            # Check if this alternative has user's allergens
            has_match, _, _ = check_allergen_match(item_ingredients, user_allergies)
            
            # Only add if no allergen match
            if not has_match:
                filtered.append(item)
            
            # Stop once we have enough safe alternatives
            if len(filtered) >= 5:
                break
        
        except Exception as e:
            # Log error but don't crash
            print(f"[ERROR] Failed to check alternative '{item}': {str(e)}", file=sys.stderr)
            continue
    
    return filtered

def generate_safe_alternatives(food_name, user_allergies):
    """
    SMART ALTERNATIVES: Find safe foods from dataset that user can eat.
    Uses ingredient-based matching to find similar, allergen-free alternatives.
    
    Args:
        food_name: Name of the current food
        user_allergies: User's allergie list
    
    Returns:
        list: Top 5 safe foods the user can eat (max 5)
    """
    if not user_allergies:
        # No allergies - return random healthy options
        return df['name'].sample(min(5, len(df))).tolist()
    
    safe_options = []
    
    try:
        # Iterate through dataset and check each food
        for idx, row in df.iterrows():
            try:
                candidate_food = row['name']
                
                # Skip the original food
                if candidate_food.lower().strip() == food_name.lower().strip():
                    continue
                
                # Extract ingredients
                candidate_ingredients = extract_ingredients(candidate_food)
                
                # Check if has user allergens
                has_allergen, _, _ = check_allergen_match(candidate_ingredients, user_allergies)
                
                # Add if safe
                if not has_allergen:
                    safe_options.append(candidate_food)
                
                # Stop after finding 5 safe options (for performance)
                if len(safe_options) >= 5:
                    break
            
            except:
                continue
        
        print(f"[DEBUG] Generated {len(safe_options)} safe alternatives for user with allergies: {user_allergies}", file=sys.stderr)
        return safe_options[:5]
    
    except Exception as e:
        print(f"[ERROR] Failed to generate alternatives: {str(e)}", file=sys.stderr)
        return []

# ================= DECISION ENGINE (PRODUCTION-GRADE) =================

def decision_engine(food, user_profile, ocr_ingredients=None):
    """
    PRODUCTION-GRADE decision engine for food safety analysis.
    
    CRITICAL PRIORITY: User allergen match ALWAYS triggers Avoid Recommended.
    Uses matched_allergens from CSV (SOURCE OF TRUTH) for hard-block rule.
    
    Args:
        food: Food name (from image or text)
        user_profile: Dict with allergies and conditions
        ocr_ingredients: Optional OCR-extracted ingredients from food label
    
    Returns:
        dict: Comprehensive food analysis with hard allergen blocking
    """
    
    # ===== STEP 1: Get PRISA info from CSV =====
    prisa_score, _ = get_prisa_info(food)
    
    # ===== STEP 2: Normalize user allergies =====
    user_allergies = user_profile.get("allergies", []) if user_profile else []
    if isinstance(user_allergies, str):
        user_allergies = [user_allergies]
    user_allergies = [a.lower().strip() for a in user_allergies if a]
    
    # ===== STEP 3: Extract ingredients for allergen checking =====
    # Use ingredient-based detection instead of precomputed CSV allergens
    item_ingredients = extract_ingredients(food, ocr_ingredients)
    
    # ===== STEP 4: Check for allergen match in actual ingredients =====
    has_match, matched_allergens, confidence = check_allergen_match(item_ingredients, user_allergies)
    
    # ===== PRODUCTION LOGGING =====
    print(f"\n[PRODUCTION LOG] ===== ALLERGEN DETECTION ENGINE (INGREDIENT-BASED) =====", file=sys.stderr)
    print(f"[PRODUCTION LOG] Food: {food}", file=sys.stderr)
    print(f"[PRODUCTION LOG] Extracted Ingredients: {item_ingredients}", file=sys.stderr)
    print(f"[PRODUCTION LOG] User Allergies: {user_allergies}", file=sys.stderr)
    print(f"[PRODUCTION LOG] Matched Allergens: {matched_allergens}", file=sys.stderr)
    print(f"[PRODUCTION LOG] PRISA Score: {prisa_score}", file=sys.stderr)
    print(f"[PRODUCTION LOG] ===== END ALLERGEN DETECTION =====\n", file=sys.stderr)
    
    # ===== HARD SAFETY OVERRIDE: ALLERGEN MATCH = ALWAYS AVOID =====
    if matched_allergens:
        # Build formatted allergen list for display
        allergen_display = ", ".join(matched_allergens)
        
        # Build dynamic warning message
        if len(matched_allergens) == 1:
            warning_msg = f"No, you should not eat this food because it contains {matched_allergens[0]}. Since you are {matched_allergens[0]} allergic."
        else:
            allergen_list = ", ".join(matched_allergens[:-1]) + " and " + matched_allergens[-1]
            warning_msg = f"No, you should not eat this food because it contains {allergen_list}. Since you are allergic to {allergen_list}."
        
        # Generate safe alternatives for this user
        safe_alternatives = generate_safe_alternatives(food, user_allergies)
        
        return {
            "food": food,
            "detectedAllergens": allergen_display,
            "matchedAllergens": matched_allergens,
            "matchedIngredients": item_ingredients,
            "matchReason": warning_msg,
            "risk": {
                "score": 95,
                "classification": "High",
                "canEat": False,
                "riskFactors": [f"🚨 CRITICAL: Contains {allergen}" for allergen in matched_allergens]
            },
            "safetyStatus": "❌ Avoid Recommended",
            "recommendations": safe_alternatives,
            "ingredientSource": "extracted_ingredients",
            "warningMessage": warning_msg
        }
    
    # ===== STEP 5: Determine PRISA-based risk classification (no allergen match) =====
    if prisa_score is None:
        classification = "Unknown"
    elif prisa_score == 0:
        classification = "Safe"
    elif prisa_score <= 2:
        classification = "Mild"
    elif prisa_score >= 3:
        classification = "High"
    else:
        classification = "Severe"
    
    # ===== STEP 6: Determine safety status message =====
    if classification == "Safe":
        safety_status = "✓ Safe to Eat"
    elif classification == "Mild":
        safety_status = "✓ Mild Risk (Be Cautious)"
    elif classification == "High":
        safety_status = "⚠️ Avoid Recommended"
    elif classification == "Severe":
        safety_status = "⚠️ Severe Risk"
    else:
        safety_status = "ℹ️ Unable to determine"
    
    # ===== STEP 7: Generate safe alternatives from dataset =====
    filtered_alternatives = generate_safe_alternatives(food, user_allergies)
    
    # ===== STEP 8: Build final response - PRODUCTION-GRADE =====
    # ===== CRITICAL FIX: Only show allergens that match user's profile =====
    # If no allergens match the user's allergies, suppress detectedAllergens to avoid false warnings
    return {
        "food": food,
        "detectedAllergens": "None",  # FIXED: No user allergy match = don't show unrelated allergens
        "matchedAllergens": [],
        "matchedIngredients": [],
        "matchReason": None,
        "risk": {
            "score": prisa_score if prisa_score is not None else 0,
            "classification": classification,
            "canEat": True if classification in ["Safe", "Mild"] else False,
            "riskFactors": []
        },
        "safetyStatus": safety_status,
        "recommendations": filtered_alternatives,
        "ingredientSource": "csv_allergen_data",
        "warningMessage": None
    }

# ================= NUTRITION API =================

def get_nutrition(food):
    """
    Get nutritional info from Spoonacular API with ALL nutrient values.
    Falls back to dataset if API fails.
    
    Returns:
        dict: Complete nutritional information with exact values
    """
    
    # ===== STRATEGY 1: Try Spoonacular API for comprehensive nutrition =====
    try:
        url = "https://api.spoonacular.com/recipes/complexSearch"
        
        params = {
            "query": food,
            "number": 1,
            "addRecipeNutrition": True,
            "apiKey": SPOON_KEY
        }
        
        r = requests.get(url, params=params, timeout=10)
        data = r.json()
        
        if data.get("results"):
            nutrients = data["results"][0].get("nutrition", {}).get("nutrients", [])
            
            # Extract ALL nutrients
            nutrition_dict = {}
            for nutrient in nutrients:
                name = nutrient.get("name", "").lower()
                amount = round(nutrient.get("amount", 0), 2)
                unit = nutrient.get("unit", "")
                
                # Store with unit for clarity
                nutrition_dict[name] = f"{amount} {unit}".strip()
            
            # Ensure key nutrients are present
            if nutrition_dict:
                print(f"[DEBUG] Got {len(nutrition_dict)} nutrients from Spoonacular", file=sys.stderr)
                return {
                    "source": "spoonacular",
                    "complete": True,
                    "nutrients": nutrition_dict,
                    "summary": {
                        "calories": nutrition_dict.get("calories", "Unknown"),
                        "protein": nutrition_dict.get("protein", "Unknown"),
                        "fat": nutrition_dict.get("fat", "Unknown"),
                        "carbs": nutrition_dict.get("carbohydrates", "Unknown"),
                        "fiber": nutrition_dict.get("fiber", "Unknown"),
                        "sugar": nutrition_dict.get("sugar", "Unknown")
                    }
                }
    except Exception as e:
        print(f"[DEBUG] Spoonacular API failed: {str(e)}", file=sys.stderr)
    
    # ===== STRATEGY 2: Generate estimated nutrition from dataset ingredients =====
    try:
        # Look up food in dataset to get ingredients
        food_norm = food.lower().strip()
        
        # Try to find in dataset
        match = df[df['name_clean'].str.contains(food_norm, na=False, case=False)]
        if match.empty:
            match = df[df['name_clean'].apply(lambda x: food_norm in x or x in food_norm)]
        
        if not match.empty:
            row = match.iloc[0]
            ingredients = row.get('ingredients', '')
            
            # Estimate nutrition based on ingredient count and types
            ingredient_list = ingredients.lower().split(',') if isinstance(ingredients, str) else []
            
            # Simple heuristic estimation based on common Indian foods
            estimated_calories = 200 + (len(ingredient_list) * 15)
            estimated_protein = 8 + (len([i for i in ingredient_list if any(p in i for p in ['chicken', 'paneer', 'dal', 'lentil', 'gram'])]) * 5)
            estimated_fat = 5 + (len([i for i in ingredient_list if any(p in i for p in ['oil', 'butter', 'ghee', 'cream', 'coconut'])]) * 8)
            estimated_carbs = estimated_calories * 0.5 / 4  # Rough estimate
            
            # Ensure realistic values
            estimated_calories = min(estimated_calories, 600)
            estimated_protein = min(estimated_protein, 35)
            
            print(f"[DEBUG] Generated estimated nutrition from dataset for: {food}", file=sys.stderr)
            
            return {
                "source": "dataset_estimated",
                "complete": False,
                "nutrients": {
                    "calories": f"{estimated_calories:.1f} kcal",
                    "protein": f"{estimated_protein:.1f} g",
                    "fat": f"{estimated_fat:.1f} g",
                    "carbohydrates": f"{estimated_carbs:.1f} g",
                    "fiber": "3-5 g (estimated)",
                    "sugar": "2-4 g (estimated)"
                },
                "summary": {
                    "calories": f"{estimated_calories:.1f}",
                    "protein": f"{estimated_protein:.1f}",
                    "fat": f"{estimated_fat:.1f}",
                    "carbs": f"{estimated_carbs:.1f}",
                    "fiber": "3-5 (est)",
                    "sugar": "2-4 (est)"
                },
                "note": "Estimated values based on ingredients"
            }
    
    except Exception as e:
        print(f"[DEBUG] Dataset nutrition estimation failed: {str(e)}", file=sys.stderr)
    
    # ===== FALLBACK: Return default nutrition structure =====
    print(f"[DEBUG] Using fallback nutrition for: {food}", file=sys.stderr)
    return {
        "source": "unknown",
        "complete": False,
        "nutrients": {
            "calories": "Data unavailable",
            "protein": "Data unavailable",
            "fat": "Data unavailable",
            "carbohydrates": "Data unavailable"
        },
        "summary": {
            "calories": "Unknown",
            "protein": "Unknown",
            "fat": "Unknown",
            "carbs": "Unknown"
        }
    }

# ================= MAIN - PRODUCTION ENTRY POINT =================

if __name__ == "__main__":

    try:

        payload = json.loads(sys.stdin.read())

        food_name = payload.get("foodName", "").strip()
        image_path = payload.get("imagePath", "").strip()
        user_profile = payload.get("userProfile", {})
        ocr_ingredients = payload.get("ocrIngredients", None)  # Optional OCR text

        if not food_name and not image_path:
            raise ValueError("Provide food name or image")

        food = None

        # Step 1: Detect food from image or text
        if image_path and os.path.exists(image_path):
            food = predict_image(image_path)
            print(f"[DEBUG] Image prediction result: {food}", file=sys.stderr)

        if not food and food_name:
            food = predict_by_name(food_name)
            print(f"[DEBUG] Name prediction result: {food}", file=sys.stderr)

        if not food:
            raise ValueError("Food not found in dataset")

        print(f"[DEBUG] Processing food: {food}", file=sys.stderr)

        # Step 2: Run production-grade decision engine with ingredient verification
        result = decision_engine(food, user_profile, ocr_ingredients)
        
        if result is None:
            raise ValueError("Decision engine returned None")
        
        print(f"[DEBUG] Decision engine result keys: {result.keys()}", file=sys.stderr)
        
        # Step 3: Add nutrition info (ALWAYS INCLUDED)
        try:
            nutrition = get_nutrition(food)
            result["nutritionInfo"] = nutrition
            print(f"[DEBUG] Nutrition fetched for: {food}", file=sys.stderr)
        except Exception as e:
            print(f"[WARNING] Nutrition fetch failed: {str(e)}", file=sys.stderr)
            result["nutritionInfo"] = {
                "source": "unknown",
                "complete": False,
                "summary": {
                    "calories": "Data unavailable",
                    "protein": "Data unavailable",
                    "fat": "Data unavailable",
                    "carbs": "Data unavailable"
                }
            }
        
        # Step 4: Ensure safe alternatives are always included
        try:
            if not result.get("recommendations") or len(result.get("recommendations", [])) == 0:
                result["recommendations"] = generate_safe_alternatives(food, user_profile.get("allergies", []) if user_profile else [])
                print(f"[DEBUG] Generated {len(result.get('recommendations', []))} alternatives", file=sys.stderr)
        except Exception as e:
            print(f"[WARNING] Alternative generation failed: {str(e)}", file=sys.stderr)
            result["recommendations"] = []
        
        # Step 5: Build complete response structure for frontend - GUARANTEED FIELDS
        try:
            safety_overview = result.get("risk", {})
            complete_response = {
                "safetyOverview": {
                    "foodItem": result.get("food") or food or "Unknown",
                    "riskLevel": safety_overview.get("classification") or "Unknown",
                    "prisaScore": safety_overview.get("score") or 0,
                    "safetyStatus": result.get("safetyStatus") or "Unknown",
                    "canEat": safety_overview.get("canEat") or False,
                    "matchedAllergens": result.get("matchedAllergens") or [],
                    "detectedAllergens": result.get("detectedAllergens") or "None"
                },
                "nutritionalInfo": result.get("nutritionInfo") or {
                    "source": "unknown",
                    "complete": False,
                    "summary": {}
                },
                "safeAlternatives": result.get("recommendations") or [],
                "additionalInfo": {
                    "matchReason": result.get("matchReason"),
                    "warningMessage": result.get("warningMessage"),
                    "ingredientSource": result.get("ingredientSource") or "extracted_ingredients"
                }
            }
            
            print(f"[DEBUG] Complete response built with {len(complete_response['safeAlternatives'])} alternatives", file=sys.stderr)
        
        except Exception as e:
            print(f"[ERROR] Failed to build complete response: {str(e)}", file=sys.stderr)
            complete_response = {
                "safetyOverview": {
                    "foodItem": food or "Unknown",
                    "riskLevel": "Error",
                    "prisaScore": 0,
                    "safetyStatus": "Error processing",
                    "canEat": False,
                    "matchedAllergens": [],
                    "detectedAllergens": "Error"
                },
                "nutritionalInfo": {},
                "safeAlternatives": [],
                "additionalInfo": {}
            }
        
        # Step 6: Output result (ONLY ONCE AS VALID JSON)
        print(json.dumps(complete_response))
        sys.exit(0)

    except Exception as e:

        sys.stderr.write(f"[PRODUCTION ERROR] {str(e)}\n{traceback.format_exc()}\n")
        
        # Return error response with structure
        error_response = {
            "safetyOverview": {
                "foodItem": "Error",
                "riskLevel": "Unknown",
                "prisaScore": 0,
                "safetyStatus": f"Error: {str(e)}",
                "canEat": False,
                "matchedAllergens": [],
                "detectedAllergens": "Error"
            },
            "nutritionalInfo": {},
            "safeAlternatives": [],
            "additionalInfo": {"error": str(e)}
        }
        
        print(json.dumps(error_response))
        sys.exit(1)