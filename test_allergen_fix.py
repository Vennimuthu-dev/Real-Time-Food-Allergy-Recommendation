#!/usr/bin/env python3
"""
Test Script for Allergen Hard-Block Fix
Tests the food allergy recommendation system's ability to block foods
based on user allergies, using the CSV's matched_allergens column.

Run: python test_allergen_fix.py
"""

import json
import subprocess
import sys
import os

# Test cases: (food_name, user_allergies, expected_canEat, test_name)
TEST_CASES = [
    # Test 1: Single allergen match (HARD BLOCK)
    (
        "minced meat and egg croquettes",
        ["egg"],
        False,
        "❌ Single Allergen Match (egg) - Should Block"
    ),
    
    # Test 2: Multiple allergen match (HARD BLOCK)
    (
        "malvani fish curry",
        ["milk", "fish"],
        False,
        "❌ Multiple Allergen Match - Should Block"
    ),
    
    # Test 3: No allergen match, safe food (ALLOW)
    (
        "goan chana ros",
        ["egg", "peanut"],
        True,
        "✅ No Match, Safe Food - Should Allow"
    ),
    
    # Test 4: No allergen match, user allergies empty (ALLOW based on PRISA)
    (
        "goan chana ros",
        [],
        True,
        "✅ Empty Allergies - Should Allow"
    ),
    
    # Test 5: Allergy not found in food (ALLOW based on PRISA)
    (
        "goan chana ros",
        ["peanut"],
        True,
        "✅ No Match in Food - Should Allow"
    ),
]

def run_test(food_name, user_allergies, expected_canEat, test_name):
    """
    Run a single test against the predict.py script.
    
    Args:
        food_name: Name of food to test
        user_allergies: List of user allergies
        expected_canEat: Expected value of risk.canEat
        test_name: Test description
    
    Returns:
        tuple: (passed: bool, result_data: dict, error: str)
    """
    
    payload = {
        "foodName": food_name,
        "imagePath": "",
        "userProfile": {
            "allergies": user_allergies
        }
    }
    
    try:
        # Run predict.py with the payload
        process = subprocess.Popen(
            [sys.executable, "back-end/ocr/predict.py"],
            stdin=subprocess.PIPE,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            cwd=os.path.dirname(os.path.abspath(__file__))
        )
        
        stdout, stderr = process.communicate(
            input=json.dumps(payload).encode('utf-8'),
            timeout=30
        )
        
        if process.returncode != 0:
            return False, {}, f"Process failed: {stderr.decode('utf-8')}"
        
        # Parse result
        result = json.loads(stdout.decode('utf-8'))
        
        # Check if result matches expectations
        actual_canEat = result.get("risk", {}).get("canEat")
        
        if actual_canEat == expected_canEat:
            return True, result, None
        else:
            return False, result, f"Expected canEat={expected_canEat}, got {actual_canEat}"
    
    except subprocess.TimeoutExpired:
        return False, {}, "Test timed out"
    except json.JSONDecodeError as e:
        return False, {}, f"Invalid JSON response: {str(e)}"
    except Exception as e:
        return False, {}, f"Error: {str(e)}"

def main():
    """Run all tests and report results."""
    
    print("\n" + "="*80)
    print("🧪 ALLERGEN HARD-BLOCK FIX - TEST SUITE")
    print("="*80 + "\n")
    
    passed_count = 0
    failed_count = 0
    
    for food_name, allergies, expected_canEat, test_name in TEST_CASES:
        print(f"\n📝 Running: {test_name}")
        print(f"   Food: '{food_name}'")
        print(f"   User Allergies: {allergies}")
        print(f"   Expected canEat: {expected_canEat}")
        
        passed, result, error = run_test(food_name, allergies, expected_canEat, test_name)
        
        if passed:
            print(f"   ✅ PASSED")
            print(f"      - Food: {result.get('food')}")
            print(f"      - Safety Status: {result.get('safetyStatus')}")
            print(f"      - Risk Classification: {result.get('risk', {}).get('classification')}")
            print(f"      - Risk Score: {result.get('risk', {}).get('score')}")
            if result.get('matchedAllergens'):
                print(f"      - Matched Allergens: {result.get('matchedAllergens')}")
            if result.get('warningMessage'):
                print(f"      - Warning: {result.get('warningMessage')}")
            passed_count += 1
        else:
            print(f"   ❌ FAILED")
            print(f"      Error: {error}")
            if result:
                print(f"      Response: {json.dumps(result, indent=2)}")
            failed_count += 1
    
    # Summary
    print("\n" + "="*80)
    print(f"📊 TEST RESULTS")
    print("="*80)
    print(f"✅ Passed: {passed_count}/{len(TEST_CASES)}")
    print(f"❌ Failed: {failed_count}/{len(TEST_CASES)}")
    
    if failed_count == 0:
        print("\n🎉 ALL TESTS PASSED! The fix is working correctly.")
        return 0
    else:
        print(f"\n⚠️  {failed_count} test(s) failed. Please check the errors above.")
        return 1

if __name__ == "__main__":
    sys.exit(main())
