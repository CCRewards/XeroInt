const mongoose = require("mongoose");

const mappingSchema = new mongoose.Schema({
  typeId: { type: Number, required: true },
  dataType: { type: Number, required: true },
  attrId: { type: String, required: true },
  label: { type: String, required: true },
  colName: { type: String, required: true },
  attrName: { type: String, required: true },
  displayIndex: { type: Number, required: true }
});

const Mapping = mongoose.model("Mapping", mappingSchema);


module.exports = { Mapping };
