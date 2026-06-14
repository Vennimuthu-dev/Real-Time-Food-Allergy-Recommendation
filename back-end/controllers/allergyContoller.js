const Allergy = require("../models/Allergy");

exports.getAll = async (req,res)=>{
 const data = await Allergy.find();
 res.json(data);
};

exports.create = async (req,res)=>{
 const item = new Allergy(req.body);
 await item.save();
 res.json(item);
};

exports.remove = async (req,res)=>{
 await Allergy.findByIdAndDelete(req.params.id);
 res.json({msg:"Deleted"});
};
