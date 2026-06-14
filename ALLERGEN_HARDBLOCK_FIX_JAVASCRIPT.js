/**
 * ALLERGEN HARD-BLOCK FIX - JavaScript/Node.js Implementation
 * 
 * This is a JavaScript equivalent of the Python fix.
 * Use this if you need to implement the same logic in Node.js or frontend.
 */

// ============================================================
// Helper: Parse stringified array from CSV (e.g., "['egg', 'milk']")
// ============================================================
function parseMatchedAllergensFromCSV(allergenStr) {
  try {
    if (!allergenStr) return [];
    
    let cleaned = String(allergenStr).trim();
    
    // Handle brackets
    if (cleaned.startsWith('[') && cleaned.endsWith(']')) {
      cleaned = cleaned.slice(1, -1); // Remove brackets
    }
    
    // Split by comma and clean
    const allergens = cleaned
      .split(',')
      .map(a => a.trim().replace(/^['"]|['"]$/g, '')) // Remove quotes
      .filter(a => a.length > 0);
    
    return allergens;
  } catch (error) {
    console.warn(`[WARNING] Failed to parse matched_allergens: ${error.message}`);
    return [];
  }
}

// ============================================================
// Main: Allergen Hard-Block Decision Engine
// ============================================================
function decideAllergenSafety(foodItem, userProfile) {
  /**
   * Determine if food is safe based on allergen hard-block rule.
   * 
   * @param {Object} foodItem - Food data from CSV
   *        - name: string
   *        - matched_allergens: string (stringified array from CSV)
   *        - allergen_score: number
   *        - safe_alternatives: string (comma-separated)
   * 
   * @param {Object} userProfile - User data
   *        - allergies: string[] (e.g., ['egg', 'lactose'])
   * 
   * @returns {Object} Decision result with safety status
   */
  
  // Step 1: Parse CSV allergens
  const csvAllergens = parseMatchedAllergensFromCSV(foodItem.matched_allergens)
    .map(a => a.toLowerCase().trim());
  
  // Step 2: Get user allergies (normalized)
  const userAllergies = (userProfile.allergies || [])
    .map(a => String(a).toLowerCase().trim())
    .filter(a => a.length > 0);
  
  console.log(`[DEBUG] Food: ${foodItem.name}`);
  console.log(`[DEBUG] CSV Allergens: ${csvAllergens.join(', ')}`);
  console.log(`[DEBUG] User Allergies: ${userAllergies.join(', ')}`);
  
  // Step 3: CRITICAL - Find intersection (hard-block rule)
  const matchedAllergens = csvAllergens.filter(allergen => 
    userAllergies.includes(allergen)
  );
  
  console.log(`[DEBUG] Hard-Block Match: ${matchedAllergens.join(', ')}`);
  
  // Step 4: HARD OVERRIDE - If any match, ALWAYS avoid
  if (matchedAllergens.length > 0) {
    // Build dynamic warning message
    let warningMessage;
    if (matchedAllergens.length === 1) {
      const allergen = matchedAllergens[0];
      warningMessage = `No, you should not eat this food because it contains ${allergen}. Since you are ${allergen} allergic.`;
    } else {
      const allergenList = matchedAllergens.slice(0, -1).join(', ') + 
                          ` and ${matchedAllergens[matchedAllergens.length - 1]}`;
      warningMessage = `No, you should not eat this food because it contains ${allergenList}. Since you are allergic to ${allergenList}.`;
    }
    
    return {
      food: foodItem.name,
      isSafe: false,
      canEat: false,
      decision: "AVOID_RECOMMENDED",
      risk: {
        score: 95,
        classification: "High",
        level: "CRITICAL"
      },
      reason: warningMessage,
      matchedAllergens: matchedAllergens,
      detectedAllergens: csvAllergens.join(', '),
      recommendations: [],
      source: "allergen_csv_hardblock"
    };
  }
  
  // Step 5: No match - Fall back to PRISA score
  const prisaScore = foodItem.allergen_score || 0;
  
  let classification, canEat;
  
  if (prisaScore === 0) {
    classification = "Safe";
    canEat = true;
  } else if (prisaScore <= 40) {
    classification = "Mild";
    canEat = true;
  } else if (prisaScore <= 80) {
    classification = "Moderate";
    canEat = false;
  } else {
    classification = "Severe";
    canEat = false;
  }
  
  // Parse safe alternatives
  const alternatives = (foodItem.safe_alternatives || '')
    .split(',')
    .map(s => s.trim())
    .filter(s => s.length > 0)
    .slice(0, 5); // Max 5 recommendations
  
  return {
    food: foodItem.name,
    isSafe: canEat,
    canEat: canEat,
    decision: canEat ? "SAFE_TO_EAT" : "AVOID_DUE_TO_PRISA",
    risk: {
      score: prisaScore,
      classification: classification,
      level: classification === "Safe" ? "LOW" : "MEDIUM"
    },
    reason: null,
    matchedAllergens: [],
    detectedAllergens: csvAllergens.join(', ') || "None",
    recommendations: alternatives,
    source: "prisa_score"
  };
}

// ============================================================
// Example Usage
// ============================================================

// Example 1: User with egg allergy, food contains egg (HARD BLOCK)
const example1 = {
  food: {
    name: "Minced Meat And Egg Croquettes Recipe",
    matched_allergens: "['egg', 'wheat']",
    allergen_score: 4.91,
    safe_alternatives: ""
  },
  user: {
    allergies: ["egg", "peanut"]
  }
};

console.log("\n=== EXAMPLE 1: Egg Allergy + Food with Eggs ===");
const result1 = decideAllergenSafety(example1.food, example1.user);
console.log(`Result:`, JSON.stringify(result1, null, 2));
console.log(`Expected: canEat=false, decision=AVOID_RECOMMENDED`);
console.log(`Actual: canEat=${result1.canEat}, decision=${result1.decision}`);

// Example 2: User with milk allergy, safe food (NO MATCH)
const example2 = {
  food: {
    name: "Goan Chana Ros Recipe",
    matched_allergens: "[]",
    allergen_score: 0.00,
    safe_alternatives: "Rice, Bread"
  },
  user: {
    allergies: ["milk"]
  }
};

console.log("\n=== EXAMPLE 2: Milk Allergy + Safe Food (No Match) ===");
const result2 = decideAllergenSafety(example2.food, example2.user);
console.log(`Result:`, JSON.stringify(result2, null, 2));
console.log(`Expected: canEat=true, decision=SAFE_TO_EAT`);
console.log(`Actual: canEat=${result2.canEat}, decision=${result2.decision}`);

// Example 3: Multiple allergen match
const example3 = {
  food: {
    name: "Malvani Fish Curry Recipe",
    matched_allergens: "['milk', 'fish', 'mustard']",
    allergen_score: 4.48,
    safe_alternatives: ""
  },
  user: {
    allergies: ["milk", "fish", "mustard"]
  }
};

console.log("\n=== EXAMPLE 3: Multiple Allergen Match ===");
const result3 = decideAllergenSafety(example3.food, example3.user);
console.log(`Result:`, JSON.stringify(result3, null, 2));
console.log(`Expected: canEat=false, matchedAllergens includes all 3`);
console.log(`Actual: canEat=${result3.canEat}, matchedAllergens=${result3.matchedAllergens}`);

// ============================================================
// Export for use in modules
// ============================================================

module.exports = {
  decideAllergenSafety,
  parseMatchedAllergensFromCSV
};
