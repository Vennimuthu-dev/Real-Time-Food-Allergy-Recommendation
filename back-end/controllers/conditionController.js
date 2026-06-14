const Condition = require("../models/Condition");

exports.getAll = async (req,res)=>{
 const data = await Condition.find();
 res.json(data);
};

exports.create = async (req,res)=>{
 const item = new Condition(req.body);
 await item.save();
 res.json(item);
};
