const mongoose = require("mongoose");

const userSchema = mongoose.Schema({
  firstName: { type: String, required: true, trim: true },
  lastName: { type: String, required: true, trim: true },
  email: {type: String, required: true, unique: true, lowercase: true, trim: true},
  password: { type: String, required: true },
  role: {type: String, enum: ["user", "librarian", "admin"], default: "user" },
  verificationCode: { type: String, default: null},
  verificationCodeExpires: { type: Date, default: null},
  isVerified: { type: Boolean, default: false },
  status: { type: String, enum: ["active", "suspended"], default: "active" },
}, { timestamps: true });


const userModel = mongoose.model("User", userSchema)


module.exports = userModel;