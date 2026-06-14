const mongoose = require("mongoose");

const articleSchema = new mongoose.Schema({
  title: String,
  condition: String,
  content: String,
  status: String
});

module.exports = mongoose.model("Article", articleSchema);
