#!/usr/bin/env python3
"""
Test examples for the fixed allergen matching system.

This file demonstrates how the fixed backend properly handles allergen matching.
"""

# ============================================================
# EXAMPLE 1: User with egg allergy eats omelet
# ============================================================

example1 = {
    "description": "User with egg allergy detects omelet",
    "user_profile": {
        "allergies": ["egg"],
        "conditions": []
    },
    "detected_food": "omelet",
    "expected_result": {
        "canEat": False,
        "classification": "High",
        "riskFactors": ["Allergy: egg"],
        "frontend_display": "✗ Avoid Recommended (RED)"
    }
}

# ============================================================
# EXAMPLE 2: User with no allergies eats safe food
# ============================================================

example2 = {
    "description": "User with no allergies eats rice",
    "user_profile": {
        "allergies": [],
        "conditions": []
    },
    "detected_food": "rice",
    "expected_result": {
        "canEat": True,
        "classification": "Safe",
        "riskFactors": [],
        "frontend_display": "✓ Safe to Eat (GREEN)"
    }
}

# ============================================================
# EXAMPLE 3: Multiple allergens with partial match
# ============================================================

example3 = {
    "description": "User allergic to milk and gluten eats bread with milk",
    "user_profile": {
        "allergies": ["milk", "gluten"],
        "conditions": []
    },
    "detected_food": "wheat bread",
    "expected_result": {
        "canEat": False,
        "classification": "High",
        "riskFactors": [
            "Allergy: milk",
            "Allergy: gluten"
        ],
        "frontend_display": "✗ Avoid Recommended (RED)"
    }
}

# ============================================================
# HOW THE FIXED SYSTEM WORKS
# ============================================================

"""
BACKEND FLOW (predict.py):

1. Frontend sends: {
     foodName: "omelet",
     userProfile: {
       allergies: ["egg"],
       conditions: []
     }
   }

2. Backend calls can_user_eat(allergens="egg", profile)
   
   NEW FIXED LOGIC:
   - normalize_allergen("egg") → "egg"
   - normalize_allergen("Egg") → "egg"
   - normalize_allergen("Eggs") → "eggs"
   - Compare: "egg" == "egg" ✓ MATCH FOUND
   
3. Returns: (allowed=False, factors=["Allergy: egg"])

4. risk_level(score, has_allergen_match=True)
   - Returns "High" classification (not based on score)

5. Backend response:
   {
     "risk": {
       "canEat": false,
       "classification": "High",
       "riskFactors": ["Allergy: egg"]
     }
   }

6. Frontend displays:
   - Safety Status: "✗ Avoid Recommended" (RED)
   - Risk Level: "High" (RED)
   - Risk Factors: "Allergy: egg"


KEY IMPROVEMENTS:
==================

1. NORMALIZATION:
   ✓ normalize_allergen() converts to lowercase, trims, standardizes
   ✓ Handles singular/plural: "egg", "eggs" → "egg"
   ✓ Handles spacing: "tree nut", "tree_nut" → same

2. PROPER MATCHING:
   ✓ Exact match: allergen == user_allergy
   ✓ Substring match: "nut" in "peanut" (catches broad allergens)
   ✓ Case-insensitive: "EGG" matches "egg"

3. RISK CLASSIFICATION:
   ✓ If user has allergen match → ALWAYS "High" risk
   ✓ Not affected by PRISA score when match exists
   ✓ Frontend shows "Avoid Recommended" in RED

4. DEBUG LOGGING:
   ✓ All matched items logged to stderr
   ✓ Helps troubleshoot issues during development
"""


# ============================================================
# TESTING CHECKLIST
# ============================================================

test_cases = [
    {
        "id": "T1",
        "description": "Exact allergen match",
        "allergen": "egg",
        "user_allergy": "egg",
        "should_match": True
    },
    {
        "id": "T2",
        "description": "Substring match (allergen in allergy)",
        "allergen": "egg",
        "user_allergy": "eggs",
        "should_match": True
    },
    {
        "id": "T3",
        "description": "Substring match (allergy in allergen)",
        "allergen": "peanut",
        "user_allergy": "nut",
        "should_match": True
    },
    {
        "id": "T4",
        "description": "Case insensitive match",
        "allergen": "EGG",
        "user_allergy": "egg",
        "should_match": True
    },
    {
        "id": "T5",
        "description": "No match case",
        "allergen": "milk",
        "user_allergy": "gluten",
        "should_match": False
    }
]
