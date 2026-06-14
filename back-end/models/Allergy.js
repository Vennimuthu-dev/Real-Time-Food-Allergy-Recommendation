const mongoose = require("mongoose");

const allergySchema = new mongoose.Schema({
  name: { type: String, required: true },
  symptoms: [String],
  avoidFoods: [String],
  alternatives: [String],
  severity: String
});

module.exports = mongoose.model("Allergy", allergySchema);
