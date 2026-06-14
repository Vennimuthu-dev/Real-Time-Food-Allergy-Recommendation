import pandas as pd
import re
import sys

# ===== 1. LOAD DATASET =====
csv_path = r"C:\Users\SATHISH\Desktop\food ingredient\back-end\ocr\cuisines.csv"

# Load CSV with strict latin1 encoding (confirmed encoding)
df = pd.read_csv(csv_path, encoding='latin1', low_memory=False)

# Standardize column names
df.columns = df.columns.str.strip().str.lower()

# Remove incorrect allergen dependency columns
df.drop(columns=['matched_allergens', 'safe_alternatives'], inplace=True, errors='ignore')

# Clean ingredient column
df['ingredients'] = df['ingredients'].astype(str).str.lower()

# Debug data (mandatory)
print("Dataset Loaded", file=sys.stderr)
print("Columns:", df.columns.tolist(), file=sys.stderr)
print("Sample:", file=sys.stderr)
print(df[['ingredients']].head(3), file=sys.stderr)

# ===== 2. DEFINE ALLERGEN LIST WITH PRISA++ STYLE WEIGHTS =====
# weight: severity score (0-10)
# prevalence: % of population sensitive (0-1)
# exposure: frequency factor (0-1)
allergens = {
    "milk": {"weight": 8, "prevalence": 0.65, "exposure": 0.8},
    "egg": {"weight": 7, "prevalence": 0.3, "exposure": 0.6},
    "wheat": {"weight": 9, "prevalence": 0.45, "exposure": 0.9},
    "soy": {"weight": 6, "prevalence": 0.25, "exposure": 0.5},
    "peanut": {"weight": 10, "prevalence": 0.2, "exposure": 0.7},
    "tree nut": {"weight": 9, "prevalence": 0.15, "exposure": 0.6},
    "fish": {"weight": 7, "prevalence": 0.1, "exposure": 0.4},
    "shellfish": {"weight": 9, "prevalence": 0.12, "exposure": 0.4},
    "sesame": {"weight": 7, "prevalence": 0.05, "exposure": 0.3},
    "mustard": {"weight": 6, "prevalence": 0.03, "exposure": 0.2}
}

# ===== 3. FUNCTION TO CALCULATE PRISA++ STYLE SCORE =====
def calculate_prisa_score(ingredients):
    score = 0
    matched_allergens = []
    ingredients_lower = ingredients.lower()

    for allergen, factors in allergens.items():
        # match exact allergen word or close match (peanut/peanuts)
        if re.search(rf"\b{allergen}\w*\b", ingredients_lower):
            risk = factors["weight"] * factors["prevalence"] * factors["exposure"]
            score += risk
            matched_allergens.append(allergen)
    return score, matched_allergens

# ===== 4. FUNCTION TO SUGGEST SAFE ALTERNATIVES =====
def find_safe_alternatives(row):
    if row["allergen_score"] == 0:
        return "Already safe"
    safe_foods = df[
        (df["course"] == row["course"]) &
        (~df["ingredients"].str.lower().str.contains("|".join(row["matched_allergens"])))
    ]["name"].tolist()
    return ", ".join(safe_foods[:5]) if safe_foods else "No alternative found"

# ===== 5. APPLY SCORING AND ALTERNATIVE SUGGESTIONS =====
df["allergen_score"] = 0.0
df["matched_allergens"] = [[] for _ in range(len(df))]

for i, row in df.iterrows():
    score, matches = calculate_prisa_score(str(row["ingredients"]))
    df.at[i, "allergen_score"] = round(score, 2)
    df.at[i, "matched_allergens"] = matches

df["safe_alternatives"] = df.apply(find_safe_alternatives, axis=1)

# ===== 6. SAVE TO NEW CSV =====
df.to_csv("indian_food_with_prisa_scores.csv", index=False)

print("✅ PRISA++ scoring complete! File saved as 'indian_food_with_prisa_scores.csv'")
