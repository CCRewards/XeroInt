const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, required: true, unique: true },
}, { timestamps: true });

// 🔹 Session Schema
const sessionSchema = new mongoose.Schema({
  tokenSet: { type: Object, required: true, unique: true },
  sessionId: { type: String, required: true, unique: true },
  userId: { type: String, required: true, unique: true },
  createdAt: { type: Date, default: Date.now },
  expiresAt: { type: Date }
});


const EntitySchema = new mongoose.Schema({
  id: Number,
  method:String,
  name: String,
  type:Number
});


// 🔹 Export both
const User = mongoose.model('User', userSchema);
const Session = mongoose.model('Session', sessionSchema);
const Entity = mongoose.model('Entity', EntitySchema);

module.exports = {
  User,
  Session,
  Entity
};

