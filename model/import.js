const mongoose = require("mongoose");

const SaveMapSchema = new mongoose.Schema({
  typeId:  Number,
  dataType:  Number,
  attrId:  String,
  label:  String,
  colName:  String,
  attrName:  String,
  displayIndex:  Number,
  impName:  String,
  impId : Number
});

const SavedMap = mongoose.model("SavedMap", SaveMapSchema);


module.exports = { SavedMap };