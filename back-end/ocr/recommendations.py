# recommendations.py
"""
Food alternatives for allergen replacements.
Only includes food allergens.
"""

def get_safe_alternatives(allergen):
    """
    Get safe food alternatives for a specific allergen.
    
    Args:
        allergen: Allergen to replace (e.g., "dairy products", "eggs")
    
    Returns:
        list: Safe alternative foods
    """
    # Mapping of allergens to safe alternatives
    alternatives = {
        "dairy products": [
            "almond milk", "oat milk", "soy milk", "coconut milk",
            "cashew cream", "rice milk", "nutritional yeast"
        ],
        "eggs": [
            "tofu scramble", "flax eggs", "chia seed pudding",
            "applesauce", "mashed banana"
        ],
        "gluten": [
            "rice", "quinoa", "corn", "potatoes",
            "rice noodles", "corn pasta", "gluten-free bread"
        ],
        "peanuts": [
            "sunflower seed butter", "tahini", "almond butter",
            "cashew butter", "sunflower seeds"
        ],
        "tree nuts": [
            "seeds (sunflower, pumpkin)", "legumes",
            "tofu", "tempeh", "soy products"
        ],
        "shellfish": [
            "mushrooms", "legumes", "tempeh",
            "tofu", "chickpeas", "lentils"
        ],
        "soy": [
            "legumes", "chickpeas", "lentils",
            "beans", "peas", "seeds"
        ],
    }
    
    allergen_lower = allergen.lower().strip()
    return alternatives.get(allergen_lower, [])

def recommend_food(user_profile):
    """
    Generate food recommendations based on user allergies.
    
    Args:
        user_profile: Dict with allergies list
    
    Returns:
        list: Recommended foods
    """
    if not user_profile or not user_profile.get("allergies"):
        return []
    
    recommendations = []
    seen = set()
    
    for allergen in user_profile.get("allergies", []):
        alternatives = get_safe_alternatives(allergen)
        for alt in alternatives:
            if alt not in seen:
                recommendations.append(alt)
                seen.add(alt)
    
    return list(set(recommendations))

