const Article = require("../models/Article");

exports.getAll = async (req,res)=>{
 const data = await Article.find();
 res.json(data);
};

exports.create = async (req,res)=>{
 const item = new Article(req.body);
 await item.save();
 res.json(item);
};
