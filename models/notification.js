const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const NotificationSchema = new Schema({
    user: {
        type: mongoose.Schema.ObjectId,
        ref: "User",
        required: true,
    },
    type: {
        type: String,
        enum: ["answer", "like", "best_answer", "mention"],
        required: true,
    },
    message: {
        type: String,
        required: true,
    },
    question: {
        type: mongoose.Schema.ObjectId,
        ref: "Question",
    },
    answer: {
        type: mongoose.Schema.ObjectId,
        ref: "Answer",
    },
    fromUser: {
        type: mongoose.Schema.ObjectId,
        ref: "User",
    },
    read: {
        type: Boolean,
        default: false,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

module.exports = mongoose.model("Notification", NotificationSchema);

