const mongoose = require("mongoose");
const bcrypt = require('bcryptjs');
const Schema = mongoose.Schema;
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const Question = require("./question");
const UserSchema = new Schema({

  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ["student", "teacher"], default: "student" },
  department: { type: String, default: "" },
  branch: { type: String, default: "" },
  reputation: { type: Number, default: 0 },
  profile_image: { type: String, default: "default.jpg" },
  savedQuestions: [
    {
      type: mongoose.Schema.ObjectId,
      ref: "Question",
    },
  ],
  savedAnswers: [
    {
      type: mongoose.Schema.ObjectId,
      ref: "Answer",
    },
  ],
  createdAt: { type: Date, default: Date.now },
});
//UserSchema Methods
UserSchema.methods.generateJwtFromUser = function () {
  const payload = {
    id: this._id,
    name: this.name,
    role: this.role
  };

  const token = jwt.sign(payload, process.env.JWT_SECRET_KEY, {
    expiresIn: process.env.JWT_EXPIRE?.trim() || "1h",
    notBefore: "0s"
  });
  return token;
};
UserSchema.methods.getResetPasswordTokenFromUser = function () {
  const randomHexString = crypto.randomBytes(15).toString("hex");
  const { RESET_PASSWORD_EXPIRE } = process.env;
  const resetPasswordToken = crypto
    .createHash("SHA256")
    .update(randomHexString)
    .digest("hex");

  this.resetPasswordToken = resetPasswordToken;
  this.resetPasswordExpire = Date.now() + parseInt(RESET_PASSWORD_EXPIRE);

  return resetPasswordToken;
}

UserSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);

  next();
});
UserSchema.post("deleteOne", { document: true, query: false }, async function () {
  await Question.deleteMany({ user: this._id });
});

UserSchema.post("findOneAndDelete", async function (doc) {
  if (doc) {
    await Question.deleteMany({ user: doc._id });
  }
});


module.exports = mongoose.model("User", UserSchema);