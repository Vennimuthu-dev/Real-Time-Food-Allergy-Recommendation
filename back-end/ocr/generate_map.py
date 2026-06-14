import pandas as pd
import json
import sys

# Load the CSV file with strict latin1 encoding
csv_file = "Food Ingredients and Recipe Dataset with Image Name Mapping.csv"

df = pd.read_csv(csv_file, encoding='latin1', low_memory=False)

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

# Debug data (mandatory)
print("Dataset Loaded", file=sys.stderr)
print("Columns:", df.columns.tolist(), file=sys.stderr)
print("Sample:", file=sys.stderr)
print(df[['name', 'ingredients']].head(3), file=sys.stderr)

# Clean and build mapping
ingredient_map = {}

for index, row in df.iterrows():
    title = row['name'].strip().lower()  # standardized to 'name'
    ingredients = row['ingredients']      # standardized to 'ingredients'

    # Ingredients come as stringified list: convert safely
    try:
        clean_ingredients = json.loads(ingredients.lower())
        ingredient_map[title] = [ing.strip() for ing in clean_ingredients]
    except:
        continue

# Save to JSON
with open("data/ingredients_map.json", "w") as f:
    json.dump(ingredient_map, f, indent=2)

print("✅ ingredients_map.json created!")
