const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const Question = require("./question");


const AnswerSchema = new Schema({
  content: {
    type: String,
    required: [true, "Please provide the answer content"],
    minlength: [5, "Answer must be at least 5 characters"],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  user: {
    type: mongoose.Schema.ObjectId,
    ref: "User",
    required: true,
  },
  question: {
    type: mongoose.Schema.ObjectId,
    ref: "Question",
    required: true,
  },
  likes: [
    {
      type: mongoose.Schema.ObjectId,
      ref: "User",
    },
  ],
  attachments: [
    {
      type: String,
    },
  ],
});
AnswerSchema.pre("save", async function (next) {
  if (!this.isNew) return next();

  try {
    const question = await Question.findById(this.question);
    question.answers.push(this._id);
    question.answerCount = (question.answerCount || 0) + 1;
    await question.save();
    next();
  } catch (err) {
    return next(err);
  }
});


module.exports = mongoose.model("Answer", AnswerSchema);