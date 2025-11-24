const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const slugify = require("slugify");

const QuestionSchema = new Schema({
  title: {
    type: String,
    required: [true, "Please provide a title"],
    minlength: [10, "Title must be at least 10 characters"],
    unique: true
  },
  content: {
    type: String,
    required: [true, "Please provide the content"]
  },
  slug: String, // URL için başlıktan türetilen kısım (örn: "how-to-use-nodejs")
  createdAt: {
    type: Date,
    default: Date.now
  },
  user: {
    type: mongoose.Schema.ObjectId,
    ref: "User",
    required: true
  },
  likes: [
    {
      type: mongoose.Schema.ObjectId,
      ref: "User"
    }
  ],
  answers: [
    {
      type: mongoose.Schema.ObjectId,
      ref: "Answer"
    }
  ],
  likeCount: {
    type: Number,
    default: 0
  },
  answerCount: {
    type: Number,
    default: 0
  },
  tags: [
    {
      type: String,
    },
  ],
  attachments: [
    {
      type: String,
    },
  ],
  solved: {
    type: Boolean,
    default: false,
  },
  solvedAt: {
    type: Date,
  },
  bestAnswer: {
    type: mongoose.Schema.ObjectId,
    ref: "Answer",
  },

});

QuestionSchema.pre("save", function (next) {
  if (!this.isModified("title")) return next();

  this.slug = slugify(this.title, {
    lower: true,
    replacement: "_",
    strict: true,
    locale: "en"
  });

  next();
});


module.exports = mongoose.model("Question", QuestionSchema);