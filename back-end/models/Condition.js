const mongoose = require("mongoose");

const conditionSchema = new mongoose.Schema({
  name: String,
  avoidFoods: [String],
  recommendedFoods: [String],
  riskNutrients: [String],
  safeNutrients: [String]
});

module.exports = mongoose.model("Condition", conditionSchema);
