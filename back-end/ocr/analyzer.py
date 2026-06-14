def prisa_score(ingredients, user_profile):
    score = 0
    matches = []

    for allergy in user_profile:
        allergen = allergy["allergen"].lower()
        severity = allergy["severity"]

        if allergen in [i.lower() for i in ingredients]:
            score += severity * 2
            matches.append(allergen)

    if score == 0:
        classification = "Safe"
    elif score <= 3:
        classification = "Caution"
    else:
        classification = "High Risk"

    return {
        "score": score,
        "classification": classification,
        "matched_allergens": matches
    }
