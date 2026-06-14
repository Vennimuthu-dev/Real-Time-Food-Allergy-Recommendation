# prisa.py
def prisa_score(ingredients, user_profile):
    total_score = 0
    result = []

    for item in ingredients:
        item_lower = item.lower().strip()
        matching = next((a for a in user_profile if a['allergen'].lower() in item_lower), None)

        if matching:
            δ = 1  # Allergen present
            α = matching['severity']  # System-defined (1–3)
            β = matching['severity']  # User-defined sensitivity (same here)
            partial_score = δ * α * β
            total_score += partial_score
            result.append({'ingredient': item, 'risk': partial_score})
        else:
            result.append({'ingredient': item, 'risk': 0})

    classification = (
        "High Risk" if total_score >= 6
        else "Caution" if total_score >= 2
        else "Safe"
    )

    return {
        "score": total_score,
        "classification": classification,
        "details": result
    }
